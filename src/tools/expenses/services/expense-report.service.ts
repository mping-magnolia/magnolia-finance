import { v4 as uuidv4 } from 'uuid';
import { getDatabase } from '../../../shared/utils/database.service';
import {
  ExpenseReport,
  ExpenseReportStatus,
  CreateExpenseReportRequest,
  UpdateExpenseReportRequest,
  ExpenseReportSummary
} from '../interfaces';
import { ServiceResult } from '../../../shared/interfaces';

export class ExpenseReportService {
  private db = getDatabase();

  async createExpenseReport(request: CreateExpenseReportRequest): Promise<ServiceResult<ExpenseReport>> {
    try {
      const id = uuidv4();
      const now = new Date().toISOString();

      const stmt = this.db.prepare(`
        INSERT INTO expense_reports (id, employee_id, report_name, report_date, status, total_amount, currency_code, reimbursement_method, notes, created_at, updated_at)
        VALUES (?, ?, ?, ?, 'draft', 0, ?, ?, ?, ?, ?)
      `);

      stmt.run(
        id,
        request.employeeId,
        request.reportName,
        request.reportDate.toISOString(),
        request.currencyCode || 'USD',
        request.reimbursementMethod || null,
        request.notes || null,
        now,
        now
      );

      const report = this.getExpenseReportById(id);
      return { success: true, data: report! };
    } catch (error) {
      return { success: false, error: (error as Error).message, code: 'EXPENSE_REPORT_CREATE_ERROR' };
    }
  }

  getExpenseReportById(id: string): ExpenseReport | null {
    const stmt = this.db.prepare('SELECT * FROM expense_reports WHERE id = ?');
    const row = stmt.get(id) as Record<string, unknown> | undefined;

    if (!row) return null;

    return this.mapRowToExpenseReport(row);
  }

  getExpenseReportsByEmployee(employeeId: string, filters?: { status?: ExpenseReportStatus; startDate?: Date; endDate?: Date }): ExpenseReport[] {
    let query = 'SELECT * FROM expense_reports WHERE employee_id = ?';
    const params: unknown[] = [employeeId];

    if (filters?.status) {
      query += ' AND status = ?';
      params.push(filters.status);
    }
    if (filters?.startDate) {
      query += ' AND report_date >= ?';
      params.push(filters.startDate.toISOString());
    }
    if (filters?.endDate) {
      query += ' AND report_date <= ?';
      params.push(filters.endDate.toISOString());
    }

    query += ' ORDER BY report_date DESC, created_at DESC';

    const stmt = this.db.prepare(query);
    const rows = stmt.all(...params) as Record<string, unknown>[];

    return rows.map(row => this.mapRowToExpenseReport(row));
  }

  async updateExpenseReport(id: string, request: UpdateExpenseReportRequest): Promise<ServiceResult<ExpenseReport>> {
    try {
      const existing = this.getExpenseReportById(id);
      if (!existing) {
        return { success: false, error: 'Expense report not found', code: 'EXPENSE_REPORT_NOT_FOUND' };
      }

      if (!['draft', 'rejected'].includes(existing.status)) {
        return { success: false, error: 'Cannot modify report in current status', code: 'INVALID_STATUS' };
      }

      const updates: string[] = [];
      const values: unknown[] = [];

      if (request.reportName !== undefined) {
        updates.push('report_name = ?');
        values.push(request.reportName);
      }
      if (request.reimbursementMethod !== undefined) {
        updates.push('reimbursement_method = ?');
        values.push(request.reimbursementMethod);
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
        UPDATE expense_reports SET ${updates.join(', ')} WHERE id = ?
      `);

      stmt.run(...values);

      const report = this.getExpenseReportById(id);
      return { success: true, data: report! };
    } catch (error) {
      return { success: false, error: (error as Error).message, code: 'EXPENSE_REPORT_UPDATE_ERROR' };
    }
  }

  async submitForApproval(id: string): Promise<ServiceResult<ExpenseReport>> {
    try {
      const report = this.getExpenseReportById(id);
      if (!report) {
        return { success: false, error: 'Expense report not found', code: 'EXPENSE_REPORT_NOT_FOUND' };
      }

      if (report.status !== 'draft') {
        return { success: false, error: 'Only draft reports can be submitted', code: 'INVALID_STATUS' };
      }

      const totalAmount = this.calculateReportTotal(id);

      const stmt = this.db.prepare(`
        UPDATE expense_reports SET status = ?, total_amount = ?, submitted_at = ?, updated_at = ? WHERE id = ?
      `);

      stmt.run('pending_approval', totalAmount, new Date().toISOString(), new Date().toISOString(), id);

      const updated = this.getExpenseReportById(id);
      return { success: true, data: updated! };
    } catch (error) {
      return { success: false, error: (error as Error).message, code: 'SUBMIT_ERROR' };
    }
  }

  async approveReport(id: string, approverId: string): Promise<ServiceResult<ExpenseReport>> {
    try {
      const report = this.getExpenseReportById(id);
      if (!report) {
        return { success: false, error: 'Expense report not found', code: 'EXPENSE_REPORT_NOT_FOUND' };
      }

      if (report.status !== 'pending_approval') {
        return { success: false, error: 'Report must be pending approval', code: 'INVALID_STATUS' };
      }

      const stmt = this.db.prepare(`
        UPDATE expense_reports SET status = ?, approved_by = ?, approved_at = ?, updated_at = ? WHERE id = ?
      `);

      stmt.run('approved', approverId, new Date().toISOString(), new Date().toISOString(), id);

      const updated = this.getExpenseReportById(id);
      return { success: true, data: updated! };
    } catch (error) {
      return { success: false, error: (error as Error).message, code: 'APPROVE_ERROR' };
    }
  }

  async rejectReport(id: string, reason: string): Promise<ServiceResult<ExpenseReport>> {
    try {
      const report = this.getExpenseReportById(id);
      if (!report) {
        return { success: false, error: 'Expense report not found', code: 'EXPENSE_REPORT_NOT_FOUND' };
      }

      if (report.status !== 'pending_approval') {
        return { success: false, error: 'Report must be pending approval', code: 'INVALID_STATUS' };
      }

      const notes = `${report.notes || ''}\n\nRejection reason: ${reason}`.trim();

      const stmt = this.db.prepare(`
        UPDATE expense_reports SET status = ?, notes = ?, updated_at = ? WHERE id = ?
      `);

      stmt.run('rejected', notes, new Date().toISOString(), id);

      const updated = this.getExpenseReportById(id);
      return { success: true, data: updated! };
    } catch (error) {
      return { success: false, error: (error as Error).message, code: 'REJECT_ERROR' };
    }
  }

  async markAsReimbursed(id: string): Promise<ServiceResult<ExpenseReport>> {
    try {
      const report = this.getExpenseReportById(id);
      if (!report) {
        return { success: false, error: 'Expense report not found', code: 'EXPENSE_REPORT_NOT_FOUND' };
      }

      if (report.status !== 'approved') {
        return { success: false, error: 'Report must be approved before reimbursement', code: 'INVALID_STATUS' };
      }

      const stmt = this.db.prepare(`
        UPDATE expense_reports SET status = ?, reimbursed_at = ?, updated_at = ? WHERE id = ?
      `);

      stmt.run('reimbursed', new Date().toISOString(), new Date().toISOString(), id);

      const updated = this.getExpenseReportById(id);
      return { success: true, data: updated! };
    } catch (error) {
      return { success: false, error: (error as Error).message, code: 'REIMBURSE_ERROR' };
    }
  }

  async deleteExpenseReport(id: string): Promise<ServiceResult<void>> {
    try {
      const report = this.getExpenseReportById(id);
      if (!report) {
        return { success: false, error: 'Expense report not found', code: 'EXPENSE_REPORT_NOT_FOUND' };
      }

      if (!['draft', 'rejected'].includes(report.status)) {
        return { success: false, error: 'Can only delete draft or rejected reports', code: 'INVALID_STATUS' };
      }

      const stmt = this.db.prepare('DELETE FROM expense_reports WHERE id = ?');
      stmt.run(id);

      return { success: true };
    } catch (error) {
      return { success: false, error: (error as Error).message, code: 'EXPENSE_REPORT_DELETE_ERROR' };
    }
  }

  getExpenseReportSummary(employeeId: string, startDate?: Date, endDate?: Date): ExpenseReportSummary {
    let query = 'SELECT * FROM expense_reports WHERE employee_id = ?';
    const params: unknown[] = [employeeId];

    if (startDate) {
      query += ' AND report_date >= ?';
      params.push(startDate.toISOString());
    }
    if (endDate) {
      query += ' AND report_date <= ?';
      params.push(endDate.toISOString());
    }

    const stmt = this.db.prepare(query);
    const rows = stmt.all(...params) as Record<string, unknown>[];

    const reports = rows.map(row => this.mapRowToExpenseReport(row));

    const byStatus: Record<ExpenseReportStatus, number> = {
      draft: 0,
      pending_approval: 0,
      approved: 0,
      rejected: 0,
      reimbursed: 0,
      closed: 0
    };

    let totalAmount = 0;
    let pendingApproval = 0;
    let approved = 0;
    let reimbursed = 0;

    for (const report of reports) {
      byStatus[report.status]++;
      totalAmount += report.totalAmount;

      if (report.status === 'pending_approval') pendingApproval++;
      if (report.status === 'approved') approved++;
      if (report.status === 'reimbursed') reimbursed++;
    }

    return {
      totalReports: reports.length,
      totalAmount,
      pendingApproval,
      approved,
      reimbursed,
      byStatus
    };
  }

  private calculateReportTotal(reportId: string): number {
    const stmt = this.db.prepare('SELECT COALESCE(SUM(base_currency_amount), 0) as total FROM expense_items WHERE expense_report_id = ?');
    const result = stmt.get(reportId) as { total: number };
    return result?.total || 0;
  }

  private mapRowToExpenseReport(row: Record<string, unknown>): ExpenseReport {
    return {
      id: row.id as string,
      employeeId: row.employee_id as string,
      reportName: row.report_name as string,
      reportDate: new Date(row.report_date as string),
      status: row.status as ExpenseReportStatus,
      totalAmount: row.total_amount as number,
      currencyCode: row.currency_code as string,
      reimbursementMethod: row.reimbursement_method as 'payroll' | 'direct_deposit' | 'check' | 'expense_card' | null,
      submittedAt: row.submitted_at ? new Date(row.submitted_at as string) : null,
      approvedBy: row.approved_by as string | null,
      approvedAt: row.approved_at ? new Date(row.approved_at as string) : null,
      reimbursedAt: row.reimbursed_at ? new Date(row.reimbursed_at as string) : null,
      notes: row.notes as string | null,
      createdAt: new Date(row.created_at as string),
      updatedAt: new Date(row.updated_at as string)
    };
  }
}

export const expenseReportService = new ExpenseReportService();
