import { v4 as uuidv4 } from 'uuid';
import { getDatabase } from '../../../shared/utils/database.service';
import { expenseReportService } from './expense-report.service';
import {
  ExpenseItem,
  CreateExpenseItemRequest,
  UpdateExpenseItemRequest,
  ReceiptData
} from '../interfaces';
import { PolicyStatus, PaymentMethod } from '../interfaces';
import { ServiceResult } from '../../../shared/interfaces';

export class ExpenseItemService {
  private db = getDatabase();

  async createExpenseItem(request: CreateExpenseItemRequest): Promise<ServiceResult<ExpenseItem>> {
    try {
      const report = expenseReportService.getExpenseReportById(request.expenseReportId);
      if (!report) {
        return { success: false, error: 'Expense report not found', code: 'EXPENSE_REPORT_NOT_FOUND' };
      }

      if (!['draft', 'pending_approval'].includes(report.status)) {
        return { success: false, error: 'Cannot add items to report in current status', code: 'INVALID_STATUS' };
      }

      const id = uuidv4();
      const now = new Date().toISOString();
      const exchangeRate = request.currencyCode !== 'USD' ? this.getExchangeRate(request.currencyCode || 'USD') : 1;
      const baseCurrencyAmount = request.amount * exchangeRate;

      const stmt = this.db.prepare(`
        INSERT INTO expense_items (id, expense_report_id, expense_date, merchant_name, category_id, amount, currency_code, exchange_rate, base_currency_amount, tax_amount, tax_code, description, receipt_url, payment_method, is_personally_incurred, is_reimbursable, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `);

      stmt.run(
        id,
        request.expenseReportId,
        request.expenseDate.toISOString(),
        request.merchantName,
        request.categoryId || null,
        request.amount,
        request.currencyCode || 'USD',
        exchangeRate,
        baseCurrencyAmount,
        request.taxAmount || null,
        request.taxCode || null,
        request.description || null,
        request.receiptUrl || null,
        request.paymentMethod,
        request.isPersonallyIncurred ? 1 : 0,
        request.isReimbursable !== false ? 1 : 0,
        now,
        now
      );

      const item = this.getExpenseItemById(id);
      return { success: true, data: item! };
    } catch (error) {
      return { success: false, error: (error as Error).message, code: 'EXPENSE_ITEM_CREATE_ERROR' };
    }
  }

  getExpenseItemById(id: string): ExpenseItem | null {
    const stmt = this.db.prepare('SELECT * FROM expense_items WHERE id = ?');
    const row = stmt.get(id) as Record<string, unknown> | undefined;

    if (!row) return null;

    return this.mapRowToExpenseItem(row);
  }

  getExpenseItemsByReport(reportId: string): ExpenseItem[] {
    const stmt = this.db.prepare('SELECT * FROM expense_items WHERE expense_report_id = ? ORDER BY expense_date ASC, created_at ASC');
    const rows = stmt.all(reportId) as Record<string, unknown>[];

    return rows.map(row => this.mapRowToExpenseItem(row));
  }

  async updateExpenseItem(id: string, request: UpdateExpenseItemRequest): Promise<ServiceResult<ExpenseItem>> {
    try {
      const existing = this.getExpenseItemById(id);
      if (!existing) {
        return { success: false, error: 'Expense item not found', code: 'EXPENSE_ITEM_NOT_FOUND' };
      }

      const report = expenseReportService.getExpenseReportById(existing.expenseReportId);
      if (report && !['draft', 'pending_approval'].includes(report.status)) {
        return { success: false, error: 'Cannot modify items on report in current status', code: 'INVALID_STATUS' };
      }

      const updates: string[] = [];
      const values: unknown[] = [];

      if (request.expenseDate !== undefined) {
        updates.push('expense_date = ?');
        values.push(request.expenseDate.toISOString());
      }
      if (request.merchantName !== undefined) {
        updates.push('merchant_name = ?');
        values.push(request.merchantName);
      }
      if (request.categoryId !== undefined) {
        updates.push('category_id = ?');
        values.push(request.categoryId);
      }
      if (request.amount !== undefined) {
        updates.push('amount = ?');
        values.push(request.amount);
        updates.push('base_currency_amount = ?');
        values.push(request.amount * existing.exchangeRate);
      }
      if (request.taxAmount !== undefined) {
        updates.push('tax_amount = ?');
        values.push(request.taxAmount);
      }
      if (request.description !== undefined) {
        updates.push('description = ?');
        values.push(request.description);
      }
      if (request.paymentMethod !== undefined) {
        updates.push('payment_method = ?');
        values.push(request.paymentMethod);
      }
      if (request.isReimbursable !== undefined) {
        updates.push('is_reimbursable = ?');
        values.push(request.isReimbursable ? 1 : 0);
      }

      if (updates.length === 0) {
        return { success: true, data: existing };
      }

      updates.push('updated_at = ?');
      values.push(new Date().toISOString());
      values.push(id);

      const stmt = this.db.prepare(`
        UPDATE expense_items SET ${updates.join(', ')} WHERE id = ?
      `);

      stmt.run(...values);

      const item = this.getExpenseItemById(id);
      return { success: true, data: item! };
    } catch (error) {
      return { success: false, error: (error as Error).message, code: 'EXPENSE_ITEM_UPDATE_ERROR' };
    }
  }

  async deleteExpenseItem(id: string): Promise<ServiceResult<void>> {
    try {
      const item = this.getExpenseItemById(id);
      if (!item) {
        return { success: false, error: 'Expense item not found', code: 'EXPENSE_ITEM_NOT_FOUND' };
      }

      const report = expenseReportService.getExpenseReportById(item.expenseReportId);
      if (report && !['draft', 'pending_approval'].includes(report.status)) {
        return { success: false, error: 'Cannot delete items from report in current status', code: 'INVALID_STATUS' };
      }

      const stmt = this.db.prepare('DELETE FROM expense_items WHERE id = ?');
      stmt.run(id);

      return { success: true };
    } catch (error) {
      return { success: false, error: (error as Error).message, code: 'EXPENSE_ITEM_DELETE_ERROR' };
    }
  }

  async processReceiptData(receiptData: ReceiptData, expenseReportId: string): Promise<ServiceResult<ExpenseItem>> {
    const request: CreateExpenseItemRequest = {
      expenseReportId,
      expenseDate: receiptData.transactionDate,
      merchantName: receiptData.merchantName,
      amount: receiptData.totalAmount,
      currencyCode: receiptData.currencyCode,
      taxAmount: receiptData.taxAmount,
      description: `Receipt items: ${receiptData.lineItems.map(i => i.description).join(', ')}`,
      paymentMethod: 'personal_card',
      isPersonallyIncurred: true
    };

    return this.createExpenseItem(request);
  }

  async updatePolicyStatus(itemId: string, status: PolicyStatus, violationNotes?: string): Promise<ServiceResult<ExpenseItem>> {
    try {
      const stmt = this.db.prepare(`
        UPDATE expense_items SET policy_status = ?, policy_violation_notes = ?, updated_at = ? WHERE id = ?
      `);

      stmt.run(status, violationNotes || null, new Date().toISOString(), itemId);

      const item = this.getExpenseItemById(itemId);
      return { success: true, data: item! };
    } catch (error) {
      return { success: false, error: (error as Error).message, code: 'POLICY_STATUS_UPDATE_ERROR' };
    }
  }

  private getExchangeRate(currencyCode: string): number {
    const rates: Record<string, number> = {
      USD: 1,
      EUR: 1.1,
      GBP: 1.27,
      CAD: 0.74,
      JPY: 0.0067,
      AUD: 0.65,
      MXN: 0.058
    };
    return rates[currencyCode] || 1;
  }

  private mapRowToExpenseItem(row: Record<string, unknown>): ExpenseItem {
    return {
      id: row.id as string,
      expenseReportId: row.expense_report_id as string,
      expenseDate: new Date(row.expense_date as string),
      merchantName: row.merchant_name as string,
      categoryId: row.category_id as string | null,
      amount: row.amount as number,
      currencyCode: row.currency_code as string,
      exchangeRate: row.exchange_rate as number,
      baseCurrencyAmount: row.base_currency_amount as number,
      taxAmount: row.tax_amount as number | null,
      taxCode: row.tax_code as string | null,
      description: row.description as string | null,
      receiptUrl: row.receipt_url as string | null,
      ocrConfidence: row.ocr_confidence as number | null,
      ocrExtractedData: row.ocr_extracted_data ? JSON.parse(row.ocr_extracted_data as string) : null,
      paymentMethod: row.payment_method as PaymentMethod,
      isPersonallyIncurred: (row.is_personally_incurred as number) === 1,
      isReimbursable: (row.is_reimbursable as number) === 1,
      policyStatus: row.policy_status as PolicyStatus | null,
      policyViolationNotes: row.policy_violation_notes as string | null,
      createdAt: new Date(row.created_at as string),
      updatedAt: new Date(row.updated_at as string)
    };
  }
}

export const expenseItemService = new ExpenseItemService();
