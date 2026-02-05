import { v4 as uuidv4 } from 'uuid';
import { getDatabase } from '../../../shared/utils/database.service';
import {
  Invoice,
  InvoiceStatus,
  CreateInvoiceRequest,
  UpdateInvoiceRequest,
  InvoiceSummary
} from '../interfaces';
import { ServiceResult } from '../../../shared/interfaces';

export class InvoiceService {
  private db = getDatabase();

  async createInvoice(request: CreateInvoiceRequest): Promise<ServiceResult<Invoice>> {
    try {
      const id = uuidv4();
      const invoiceNumber = await this.generateInvoiceNumber();
      const now = new Date().toISOString();

      const stmt = this.db.prepare(`
        INSERT INTO invoices (id, invoice_number, customer_id, invoice_date, due_date, status, subtotal, tax_amount, discount_amount, shipping_amount, total_amount, amount_paid, amount_due, currency_code, exchange_rate, payment_terms, notes, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, 'draft', 0, 0, 0, 0, 0, 0, 0, ?, 1, ?, ?, ?, ?)
      `);

      stmt.run(
        id,
        invoiceNumber,
        request.customerId,
        request.invoiceDate.toISOString(),
        request.dueDate.toISOString(),
        request.currencyCode || 'USD',
        request.paymentTerms || 'net_30',
        request.notes || null,
        now,
        now
      );

      const invoice = this.getInvoiceById(id);
      return { success: true, data: invoice! };
    } catch (error) {
      return { success: false, error: (error as Error).message, code: 'INVOICE_CREATE_ERROR' };
    }
  }

  getInvoiceById(id: string): Invoice | null {
    const stmt = this.db.prepare('SELECT * FROM invoices WHERE id = ?');
    const row = stmt.get(id) as Record<string, unknown> | undefined;

    if (!row) return null;

    return this.mapRowToInvoice(row);
  }

  getInvoicesByCustomer(customerId: string, filters?: { status?: InvoiceStatus; startDate?: Date; endDate?: Date }): Invoice[] {
    let query = 'SELECT * FROM invoices WHERE customer_id = ?';
    const params: unknown[] = [customerId];

    if (filters?.status) {
      query += ' AND status = ?';
      params.push(filters.status);
    }
    if (filters?.startDate) {
      query += ' AND invoice_date >= ?';
      params.push(filters.startDate.toISOString());
    }
    if (filters?.endDate) {
      query += ' AND invoice_date <= ?';
      params.push(filters.endDate.toISOString());
    }

    query += ' ORDER BY invoice_date DESC, created_at DESC';

    const stmt = this.db.prepare(query);
    const rows = stmt.all(...params) as Record<string, unknown>[];

    return rows.map(row => this.mapRowToInvoice(row));
  }

  async updateInvoice(id: string, request: UpdateInvoiceRequest): Promise<ServiceResult<Invoice>> {
    try {
      const existing = this.getInvoiceById(id);
      if (!existing) {
        return { success: false, error: 'Invoice not found', code: 'INVOICE_NOT_FOUND' };
      }

      if (!['draft', 'sent'].includes(existing.status)) {
        return { success: false, error: 'Cannot modify invoice in current status', code: 'INVALID_STATUS' };
      }

      const updates: string[] = [];
      const values: unknown[] = [];

      if (request.dueDate !== undefined) {
        updates.push('due_date = ?');
        values.push(request.dueDate.toISOString());
      }
      if (request.paymentTerms !== undefined) {
        updates.push('payment_terms = ?');
        values.push(request.paymentTerms);
      }
      if (request.notes !== undefined) {
        updates.push('notes = ?');
        values.push(request.notes);
      }

      if (updates.length === 0) {
        return { success: true, data: existing };
      }

      updates.push('updated_at = ?');
      values.push(new Date().toISOString());
      values.push(id);

      const stmt = this.db.prepare(`
        UPDATE invoices SET ${updates.join(', ')} WHERE id = ?
      `);

      stmt.run(...values);

      const invoice = this.getInvoiceById(id);
      return { success: true, data: invoice! };
    } catch (error) {
      return { success: false, error: (error as Error).message, code: 'INVOICE_UPDATE_ERROR' };
    }
  }

  async sendInvoice(id: string): Promise<ServiceResult<Invoice>> {
    try {
      const invoice = this.getInvoiceById(id);
      if (!invoice) {
        return { success: false, error: 'Invoice not found', code: 'INVOICE_NOT_FOUND' };
      }

      if (invoice.status !== 'approved') {
        return { success: false, error: 'Invoice must be approved before sending', code: 'INVALID_STATUS' };
      }

      const stmt = this.db.prepare(`
        UPDATE invoices SET status = ?, sent_at = ?, updated_at = ? WHERE id = ?
      `);

      stmt.run('sent', new Date().toISOString(), new Date().toISOString(), id);

      const updated = this.getInvoiceById(id);
      return { success: true, data: updated! };
    } catch (error) {
      return { success: false, error: (error as Error).message, code: 'INVOICE_SEND_ERROR' };
    }
  }

  async markAsPaid(id: string, amount: number): Promise<ServiceResult<Invoice>> {
    try {
      const invoice = this.getInvoiceById(id);
      if (!invoice) {
        return { success: false, error: 'Invoice not found', code: 'INVOICE_NOT_FOUND' };
      }

      const newAmountPaid = invoice.amountPaid + amount;
      const newAmountDue = invoice.totalAmount - newAmountPaid;
      const newStatus: InvoiceStatus = newAmountDue <= 0 ? 'paid' : (newAmountPaid > 0 ? 'partial' : invoice.status);

      const stmt = this.db.prepare(`
        UPDATE invoices SET status = ?, amount_paid = ?, amount_due = ?, updated_at = ? WHERE id = ?
      `);

      stmt.run(newStatus, newAmountPaid, newAmountDue, new Date().toISOString(), id);

      const updated = this.getInvoiceById(id);
      return { success: true, data: updated! };
    } catch (error) {
      return { success: false, error: (error as Error).message, code: 'INVOICE_PAY_ERROR' };
    }
  }

  async cancelInvoice(id: string): Promise<ServiceResult<Invoice>> {
    try {
      const invoice = this.getInvoiceById(id);
      if (!invoice) {
        return { success: false, error: 'Invoice not found', code: 'INVOICE_NOT_FOUND' };
      }

      if (invoice.status === 'paid') {
        return { success: false, error: 'Cannot cancel paid invoice', code: 'INVALID_STATUS' };
      }

      const stmt = this.db.prepare(`
        UPDATE invoices SET status = ?, updated_at = ? WHERE id = ?
      `);

      stmt.run('cancelled', new Date().toISOString(), id);

      const updated = this.getInvoiceById(id);
      return { success: true, data: updated! };
    } catch (error) {
      return { success: false, error: (error as Error).message, code: 'INVOICE_CANCEL_ERROR' };
    }
  }

  getInvoiceSummary(customerId?: string): InvoiceSummary {
    let query = 'SELECT * FROM invoices';
    const params: unknown[] = [];

    if (customerId) {
      query += ' WHERE customer_id = ?';
      params.push(customerId);
    }

    const stmt = this.db.prepare(query);
    const rows = stmt.all(...params) as Record<string, unknown>[];

    const invoices = rows.map(row => this.mapRowToInvoice(row));

    const byStatus: Record<InvoiceStatus, number> = {
      draft: 0, pending_approval: 0, approved: 0, sent: 0, viewed: 0, partial: 0, paid: 0, overdue: 0, cancelled: 0, refunded: 0
    };

    let totalAmount = 0;
    let totalPaid = 0;
    let totalDue = 0;
    let overdueCount = 0;
    let overdueAmount = 0;
    const now = new Date();

    for (const invoice of invoices) {
      byStatus[invoice.status]++;
      totalAmount += invoice.totalAmount;
      totalPaid += invoice.amountPaid;
      totalDue += invoice.amountDue;

      if (invoice.status === 'overdue' || (invoice.status !== 'paid' && invoice.dueDate < now)) {
        overdueCount++;
        overdueAmount += invoice.amountDue;
      }
    }

    return {
      totalInvoices: invoices.length,
      totalAmount,
      totalPaid,
      totalDue,
      byStatus,
      overdueCount,
      overdueAmount
    };
  }

  private async generateInvoiceNumber(): Promise<string> {
    const year = new Date().getFullYear();
    const month = String(new Date().getMonth() + 1).padStart(2, '0');

    const maxStmt = this.db.prepare(`
      SELECT MAX(CAST(SUBSTR(invoice_number, 9) AS INTEGER)) as max_num
      FROM invoices
      WHERE invoice_number LIKE ?
    `);

    const maxRow = maxStmt.get(`INV-${year}${month}-%`) as { max_num: number | null } | undefined;
    const nextNum = (maxRow?.max_num || 0) + 1;

    return `INV-${year}${month}-${String(nextNum).padStart(4, '0')}`;
  }

  private mapRowToInvoice(row: Record<string, unknown>): Invoice {
    return {
      id: row.id as string,
      invoiceNumber: row.invoice_number as string,
      customerId: row.customer_id as string,
      invoiceDate: new Date(row.invoice_date as string),
      dueDate: new Date(row.due_date as string),
      status: row.status as InvoiceStatus,
      subtotal: row.subtotal as number,
      taxAmount: row.tax_amount as number,
      discountAmount: row.discount_amount as number,
      shippingAmount: row.shipping_amount as number,
      totalAmount: row.total_amount as number,
      amountPaid: row.amount_paid as number,
      amountDue: row.amount_due as number,
      currencyCode: row.currency_code as string,
      exchangeRate: row.exchange_rate as number,
      paymentTerms: row.payment_terms as 'due_on_receipt' | 'net_15' | 'net_30' | 'net_45' | 'net_60' | 'net_90' | 'custom',
      salesRepId: row.sales_rep_id as string | null,
      approvedBy: row.approved_by as string | null,
      approvedAt: row.approved_at ? new Date(row.approved_at as string) : null,
      sentAt: row.sent_at ? new Date(row.sent_at as string) : null,
      notes: row.notes as string | null,
      termsAndConditions: row.terms_and_conditions as string | null,
      createdAt: new Date(row.created_at as string),
      updatedAt: new Date(row.updated_at as string)
    };
  }
}

export const invoiceService = new InvoiceService();
