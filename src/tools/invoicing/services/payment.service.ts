import { v4 as uuidv4 } from 'uuid';
import { getDatabase } from '../../../shared/utils/database.service';
import { invoiceService } from './invoice.service';
import { Payment, CreatePaymentRequest, PaymentApplication, ApplyPaymentRequest } from '../interfaces';
import { ServiceResult } from '../../../shared/interfaces';

export class PaymentService {
  private db = getDatabase();

  async createPayment(request: CreatePaymentRequest): Promise<ServiceResult<Payment>> {
    try {
      const id = uuidv4();
      const paymentNumber = await this.generatePaymentNumber();
      const now = new Date().toISOString();

      const stmt = this.db.prepare(`
        INSERT INTO payments (id, payment_number, customer_id, payment_date, payment_amount, currency_code, payment_method, reference_number, bank_account_id, status, notes, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending', ?, ?)
      `);

      stmt.run(
        id,
        paymentNumber,
        request.customerId,
        request.paymentDate.toISOString(),
        request.paymentAmount,
        'USD',
        request.paymentMethod,
        request.referenceNumber || null,
        request.bankAccountId || null,
        request.notes || null,
        now
      );

      const payment = this.getPaymentById(id);
      return { success: true, data: payment! };
    } catch (error) {
      return { success: false, error: (error as Error).message, code: 'PAYMENT_CREATE_ERROR' };
    }
  }

  getPaymentById(id: string): Payment | null {
    const stmt = this.db.prepare('SELECT * FROM payments WHERE id = ?');
    const row = stmt.get(id) as Record<string, unknown> | undefined;

    if (!row) return null;

    return this.mapRowToPayment(row);
  }

  getPaymentsByCustomer(customerId: string): Payment[] {
    const stmt = this.db.prepare('SELECT * FROM payments WHERE customer_id = ? ORDER BY payment_date DESC');
    const rows = stmt.all(customerId) as Record<string, unknown>[];

    return rows.map(row => this.mapRowToPayment(row));
  }

  async applyPayment(request: ApplyPaymentRequest): Promise<ServiceResult<void>> {
    try {
      const payment = this.getPaymentById(request.paymentId);
      if (!payment) {
        return { success: false, error: 'Payment not found', code: 'PAYMENT_NOT_FOUND' };
      }

      let totalApplied = 0;
      const now = new Date().toISOString();

      for (const app of request.applications) {
        const invoice = invoiceService.getInvoiceById(app.invoiceId);
        if (!invoice) {
          return { success: false, error: `Invoice not found: ${app.invoiceId}`, code: 'INVOICE_NOT_FOUND' };
        }

        if (app.amountApplied > invoice.amountDue) {
          return { success: false, error: 'Payment amount exceeds invoice balance', code: 'INVALID_AMOUNT' };
        }

        const appId = uuidv4();
        const appStmt = this.db.prepare(`
          INSERT INTO payment_applications (id, payment_id, invoice_id, amount_applied, applied_at)
          VALUES (?, ?, ?, ?, ?)
        `);

        appStmt.run(appId, request.paymentId, app.invoiceId, app.amountApplied, now);
        totalApplied += app.amountApplied;

        await invoiceService.markAsPaid(app.invoiceId, app.amountApplied);
      }

      if (totalApplied >= payment.paymentAmount) {
        const completeStmt = this.db.prepare(`
          UPDATE payments SET status = 'completed', processed_at = ? WHERE id = ?
        `);
        completeStmt.run(now, request.paymentId);
      } else {
        const partialStmt = this.db.prepare(`
          UPDATE payments SET status = 'processing' WHERE id = ?
        `);
        partialStmt.run(request.paymentId);
      }

      return { success: true };
    } catch (error) {
      return { success: false, error: (error as Error).message, code: 'PAYMENT_APPLY_ERROR' };
    }
  }

  async refundPayment(id: string): Promise<ServiceResult<Payment>> {
    try {
      const payment = this.getPaymentById(id);
      if (!payment) {
        return { success: false, error: 'Payment not found', code: 'PAYMENT_NOT_FOUND' };
      }

      if (payment.status !== 'completed') {
        return { success: false, error: 'Can only refund completed payments', code: 'INVALID_STATUS' };
      }

      const stmt = this.db.prepare(`
        UPDATE payments SET status = 'refunded', updated_at = ? WHERE id = ?
      `);

      stmt.run(new Date().toISOString(), id);

      const updated = this.getPaymentById(id);
      return { success: true, data: updated! };
    } catch (error) {
      return { success: false, error: (error as Error).message, code: 'PAYMENT_REFUND_ERROR' };
    }
  }

  private async generatePaymentNumber(): Promise<string> {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');

    const maxStmt = this.db.prepare(`SELECT MAX(CAST(SUBSTR(payment_number, 11) AS INTEGER)) as max_num FROM payments WHERE payment_number LIKE ?`);
    const maxRow = maxStmt.get(`PAY-${year}${month}${day}-%`) as { max_num: number | null } | undefined;
    const nextNum = (maxRow?.max_num || 0) + 1;

    return `PAY-${year}${month}${day}-${String(nextNum).padStart(4, '0')}`;
  }

  private mapRowToPayment(row: Record<string, unknown>): Payment {
    return {
      id: row.id as string,
      paymentNumber: row.payment_number as string,
      customerId: row.customer_id as string,
      paymentDate: new Date(row.payment_date as string),
      paymentAmount: row.payment_amount as number,
      currencyCode: row.currency_code as string,
      paymentMethod: row.payment_method as 'check' | 'bank_transfer' | 'credit_card' | 'debit_card' | 'cash' | 'wire' | 'ach' | 'other',
      referenceNumber: row.reference_number as string | null,
      bankAccountId: row.bank_account_id as string | null,
      status: row.status as 'pending' | 'processing' | 'completed' | 'failed' | 'reversed' | 'refunded',
      processedAt: row.processed_at ? new Date(row.processed_at as string) : null,
      notes: row.notes as string | null,
      createdAt: new Date(row.created_at as string)
    };
  }
}

export const paymentService = new PaymentService();
