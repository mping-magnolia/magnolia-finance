import { v4 as uuidv4 } from 'uuid';
import { getDatabase } from '../../../shared/utils/database.service';
import { employeeService } from './employee.service';
import {
  PayrollRun,
  PayrollRunStatus,
  CreatePayrollRunRequest,
  PayrollEntry,
  PayrollSummary
} from '../interfaces';
import { ServiceResult } from '../../../shared/interfaces';

export class PayrollService {
  private db = getDatabase();

  async createPayrollRun(request: CreatePayrollRunRequest): Promise<ServiceResult<PayrollRun>> {
    try {
      const id = uuidv4();
      const runNumber = await this.generateRunNumber();
      const now = new Date().toISOString();

      const stmt = this.db.prepare(`
        INSERT INTO payroll_runs (id, run_number, pay_period_start, pay_period_end, pay_date, status, created_at)
        VALUES (?, ?, ?, ?, ?, 'draft', ?)
      `);

      stmt.run(id, runNumber, request.payPeriodStart.toISOString(), request.payPeriodEnd.toISOString(), request.payDate.toISOString(), now);

      const run = this.getPayrollRunById(id);
      return { success: true, data: run! };
    } catch (error) {
      return { success: false, error: (error as Error).message, code: 'PAYROLL_RUN_CREATE_ERROR' };
    }
  }

  getPayrollRunById(id: string): PayrollRun | null {
    const stmt = this.db.prepare('SELECT * FROM payroll_runs WHERE id = ?');
    const row = stmt.get(id) as Record<string, unknown> | undefined;

    if (!row) return null;

    return this.mapRowToPayrollRun(row);
  }

  getPayrollRuns(filters?: { status?: PayrollRunStatus; startDate?: Date; endDate?: Date }): PayrollRun[] {
    let query = 'SELECT * FROM payroll_runs WHERE 1=1';
    const params: unknown[] = [];

    if (filters?.status) {
      query += ' AND status = ?';
      params.push(filters.status);
    }
    if (filters?.startDate) {
      query += ' AND pay_date >= ?';
      params.push(filters.startDate.toISOString());
    }
    if (filters?.endDate) {
      query += ' AND pay_date <= ?';
      params.push(filters.endDate.toISOString());
    }

    query += ' ORDER BY pay_date DESC';

    const stmt = this.db.prepare(query);
    const rows = stmt.all(...params) as Record<string, unknown>[];

    return rows.map(row => this.mapRowToPayrollRun(row));
  }

  async calculatePayroll(runId: string): Promise<ServiceResult<PayrollRun>> {
    try {
      const run = this.getPayrollRunById(runId);
      if (!run) {
        return { success: false, error: 'Payroll run not found', code: 'PAYROLL_RUN_NOT_FOUND' };
      }

      if (run.status !== 'draft') {
        return { success: false, error: 'Payroll run has already been calculated', code: 'INVALID_STATUS' };
      }

      const employees = employeeService.getEmployees({ status: 'active' });
      let totalGross = 0;
      let totalNet = 0;
      let totalTaxes = 0;
      let totalDeductions = 0;

      for (const employee of employees) {
        const entryId = uuidv4();
        const now = new Date().toISOString();

        const regularPay = employee.payType === 'salary' ? (employee.regularPayRate || 0) / 24 : 0;
        const grossPay = regularPay;
        const federalTax = grossPay * 0.22;
        const stateTax = grossPay * 0.05;
        const socialSecurity = grossPay * 0.062;
        const medicare = grossPay * 0.0145;
        const totalTax = federalTax + stateTax + socialSecurity + medicare;
        const netPay = grossPay - totalTax;

        const entryStmt = this.db.prepare(`
          INSERT INTO payroll_entries (id, payroll_run_id, employee_id, regular_pay, gross_pay, federal_tax, state_tax, social_security, medicare, total_taxes, net_pay, ytd_gross_pay, ytd_net_pay, ytd_taxes, created_at)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `);

        entryStmt.run(entryId, runId, employee.id, regularPay, grossPay, federalTax, stateTax, socialSecurity, medicare, totalTax, netPay, grossPay, netPay, totalTax, now);

        totalGross += grossPay;
        totalTaxes += totalTax;
        totalNet += netPay;
      }

      const countStmt = this.db.prepare('SELECT COUNT(*) as count FROM payroll_entries WHERE payroll_run_id = ?');
      const countResult = countStmt.get(runId) as { count: number };

      const updateStmt = this.db.prepare(`
        UPDATE payroll_runs SET status = 'calculated', total_gross_pay = ?, total_net_pay = ?, total_taxes = ?, total_deductions = ?, total_employees = ?, updated_at = ? WHERE id = ?
      `);

      updateStmt.run(totalGross, totalNet, totalTaxes, totalDeductions, countResult.count, new Date().toISOString(), runId);

      const updated = this.getPayrollRunById(runId);
      return { success: true, data: updated! };
    } catch (error) {
      return { success: false, error: (error as Error).message, code: 'PAYROLL_CALCULATE_ERROR' };
    }
  }

  async approvePayroll(runId: string, approverId: string): Promise<ServiceResult<PayrollRun>> {
    try {
      const run = this.getPayrollRunById(runId);
      if (!run) {
        return { success: false, error: 'Payroll run not found', code: 'PAYROLL_RUN_NOT_FOUND' };
      }

      if (run.status !== 'calculated') {
        return { success: false, error: 'Payroll run must be calculated before approval', code: 'INVALID_STATUS' };
      }

      const stmt = this.db.prepare(`
        UPDATE payroll_runs SET status = 'approved', approved_by = ?, approved_at = ?, updated_at = ? WHERE id = ?
      `);

      stmt.run(approverId, new Date().toISOString(), new Date().toISOString(), runId);

      const updated = this.getPayrollRunById(runId);
      return { success: true, data: updated! };
    } catch (error) {
      return { success: false, error: (error as Error).message, code: 'PAYROLL_APPROVE_ERROR' };
    }
  }

  async processPayroll(runId: string, processorId: string): Promise<ServiceResult<PayrollRun>> {
    try {
      const run = this.getPayrollRunById(runId);
      if (!run) {
        return { success: false, error: 'Payroll run not found', code: 'PAYROLL_RUN_NOT_FOUND' };
      }

      if (run.status !== 'approved') {
        return { success: false, error: 'Payroll run must be approved before processing', code: 'INVALID_STATUS' };
      }

      const stmt = this.db.prepare(`
        UPDATE payroll_runs SET status = 'processed', processed_by = ?, processed_at = ?, updated_at = ? WHERE id = ?
      `);

      stmt.run(processorId, new Date().toISOString(), new Date().toISOString(), runId);

      const updated = this.getPayrollRunById(runId);
      return { success: true, data: updated! };
    } catch (error) {
      return { success: false, error: (error as Error).message, code: 'PAYROLL_PROCESS_ERROR' };
    }
  }

  getPayrollEntries(runId: string): PayrollEntry[] {
    const stmt = this.db.prepare('SELECT * FROM payroll_entries WHERE payroll_run_id = ? ORDER BY created_at ASC');
    const rows = stmt.all(runId) as Record<string, unknown>[];

    return rows.map(row => this.mapRowToPayrollEntry(row));
  }

  getPayrollSummary(runId: string): PayrollSummary {
    const run = this.getPayrollRunById(runId);
    if (!run) {
      return { payrollRunId: runId, totalEmployees: 0, totalGrossPay: 0, totalNetPay: 0, totalTaxes: 0, totalDeductions: 0 };
    }

    return {
      payrollRunId: runId,
      totalEmployees: run.totalEmployees,
      totalGrossPay: run.totalGrossPay,
      totalNetPay: run.totalNetPay,
      totalTaxes: run.totalTaxes,
      totalDeductions: run.totalDeductions
    };
  }

  private async generateRunNumber(): Promise<string> {
    const year = new Date().getFullYear();
    const month = String(new Date().getMonth() + 1).padStart(2, '0');

    const maxStmt = this.db.prepare(`SELECT MAX(CAST(SUBSTR(run_number, 8) AS INTEGER)) as max_num FROM payroll_runs WHERE run_number LIKE ?`);
    const maxRow = maxStmt.get(`PR-${year}-%`) as { max_num: number | null } | undefined;
    const nextNum = (maxRow?.max_num || 0) + 1;

    return `PR-${year}-${String(nextNum).padStart(4, '0')}`;
  }

  private mapRowToPayrollRun(row: Record<string, unknown>): PayrollRun {
    return {
      id: row.id as string,
      runNumber: row.run_number as string,
      payPeriodStart: new Date(row.pay_period_start as string),
      payPeriodEnd: new Date(row.pay_period_end as string),
      payDate: new Date(row.pay_date as string),
      status: row.status as PayrollRunStatus,
      totalGrossPay: row.total_gross_pay as number,
      totalNetPay: row.total_net_pay as number,
      totalTaxes: row.total_taxes as number,
      totalDeductions: row.total_deductions as number,
      totalEmployees: row.total_employees as number,
      processedBy: row.processed_by as string | null,
      processedAt: row.processed_at ? new Date(row.processed_at as string) : null,
      approvedBy: row.approved_by as string | null,
      approvedAt: row.approved_at ? new Date(row.approved_at as string) : null,
      createdAt: new Date(row.created_at as string)
    };
  }

  private mapRowToPayrollEntry(row: Record<string, unknown>): PayrollEntry {
    return {
      id: row.id as string,
      payrollRunId: row.payroll_run_id as string,
      employeeId: row.employee_id as string,
      regularHours: row.regular_hours as number,
      overtimeHours: row.overtime_hours as number,
      doubleTimeHours: row.double_time_hours as number,
      regularPay: row.regular_pay as number,
      overtimePay: row.overtime_pay as number,
      doubleTimePay: row.double_time_pay as number,
      grossPay: row.gross_pay as number,
      federalTax: row.federal_tax as number,
      stateTax: row.state_tax as number,
      localTax: row.local_tax as number,
      socialSecurity: row.social_security as number,
      medicare: row.medicare as number,
      medicaid: row.medicaid as number,
      totalTaxes: row.total_taxes as number,
      preTaxDeductions: row.pre_tax_deductions as number,
      postTaxDeductions: row.post_tax_deductions as number,
      netPay: row.net_pay as number,
      ytdGrossPay: row.ytd_gross_pay as number,
      ytdNetPay: row.ytd_net_pay as number,
      ytdTaxes: row.ytd_taxes as number,
      createdAt: new Date(row.created_at as string)
    };
  }
}

export const payrollService = new PayrollService();
