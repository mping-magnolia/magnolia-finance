import { v4 as uuidv4 } from 'uuid';
import { getDatabase } from '../../../shared/utils/database.service';
import { budgetService } from './budget.service';
import {
  BudgetLine,
  CreateBudgetLineRequest,
  UpdateBudgetLineRequest,
  MonthlyAmounts
} from '../interfaces';
import { ServiceResult } from '../../../shared/interfaces';

export class BudgetLineService {
  private db = getDatabase();

  async createBudgetLine(request: CreateBudgetLineRequest): Promise<ServiceResult<BudgetLine>> {
    try {
      const budget = budgetService.getBudgetById(request.budgetId);
      if (!budget) {
        return { success: false, error: 'Budget not found', code: 'BUDGET_NOT_FOUND' };
      }

      if (!['draft', 'in_review'].includes(budget.status)) {
        return { success: false, error: 'Can only add lines to draft or review budgets', code: 'INVALID_STATUS' };
      }

      const id = uuidv4();
      const now = new Date().toISOString();

      const amounts = request.amounts;
      const january = amounts.january || 0;
      const february = amounts.february || 0;
      const march = amounts.march || 0;
      const april = amounts.april || 0;
      const may = amounts.may || 0;
      const june = amounts.june || 0;
      const july = amounts.july || 0;
      const august = amounts.august || 0;
      const september = amounts.september || 0;
      const october = amounts.october || 0;
      const november = amounts.november || 0;
      const december = amounts.december || 0;

      const annualTotal = january + february + march + april + may + june + july + august + september + october + november + december;
      const q1Total = january + february + march;
      const q2Total = april + may + june;
      const q3Total = july + august + september;
      const q4Total = october + november + december;

      const stmt = this.db.prepare(`
        INSERT INTO budget_lines (id, budget_id, account_id, department_id, cost_center_id, project_id, period_type, january_amount, february_amount, march_amount, april_amount, may_amount, june_amount, july_amount, august_amount, september_amount, october_amount, november_amount, december_amount, annual_total, q1_total, q2_total, q3_total, q4_total, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `);

      stmt.run(
        id,
        request.budgetId,
        request.accountId || null,
        request.departmentId || null,
        request.costCenterId || null,
        request.projectId || null,
        request.periodType,
        january, february, march, april, may, june, july, august, september, october, november, december,
        annualTotal, q1Total, q2Total, q3Total, q4Total,
        now,
        now
      );

      const line = this.getBudgetLineById(id);
      return { success: true, data: line! };
    } catch (error) {
      return { success: false, error: (error as Error).message, code: 'BUDGET_LINE_CREATE_ERROR' };
    }
  }

  getBudgetLineById(id: string): BudgetLine | null {
    const stmt = this.db.prepare('SELECT * FROM budget_lines WHERE id = ?');
    const row = stmt.get(id) as Record<string, unknown> | undefined;

    if (!row) return null;

    return this.mapRowToBudgetLine(row);
  }

  getBudgetLinesByBudget(budgetId: string, filters?: { accountId?: string; departmentId?: string }): BudgetLine[] {
    let query = 'SELECT * FROM budget_lines WHERE budget_id = ?';
    const params: unknown[] = [budgetId];

    if (filters?.accountId) {
      query += ' AND account_id = ?';
      params.push(filters.accountId);
    }
    if (filters?.departmentId) {
      query += ' AND department_id = ?';
      params.push(filters.departmentId);
    }

    query += ' ORDER BY created_at ASC';

    const stmt = this.db.prepare(query);
    const rows = stmt.all(...params) as Record<string, unknown>[];

    return rows.map(row => this.mapRowToBudgetLine(row));
  }

  async updateBudgetLine(id: string, request: UpdateBudgetLineRequest): Promise<ServiceResult<BudgetLine>> {
    try {
      const existing = this.getBudgetLineById(id);
      if (!existing) {
        return { success: false, error: 'Budget line not found', code: 'BUDGET_LINE_NOT_FOUND' };
      }

      const budget = budgetService.getBudgetById(existing.budgetId);
      if (budget && !['draft', 'in_review'].includes(budget.status)) {
        return { success: false, error: 'Cannot modify lines on active or closed budgets', code: 'INVALID_STATUS' };
      }

      const updates: string[] = [];
      const values: unknown[] = [];

      if (request.accountId !== undefined) {
        updates.push('account_id = ?');
        values.push(request.accountId);
      }
      if (request.departmentId !== undefined) {
        updates.push('department_id = ?');
        values.push(request.departmentId);
      }
      if (request.costCenterId !== undefined) {
        updates.push('cost_center_id = ?');
        values.push(request.costCenterId);
      }
      if (request.projectId !== undefined) {
        updates.push('project_id = ?');
        values.push(request.projectId);
      }

      if (request.amounts) {
        const amounts = request.amounts;
        const january = amounts.january ?? existing.januaryAmount;
        const february = amounts.february ?? existing.februaryAmount;
        const march = amounts.march ?? existing.marchAmount;
        const april = amounts.april ?? existing.aprilAmount;
        const may = amounts.may ?? existing.mayAmount;
        const june = amounts.june ?? existing.juneAmount;
        const july = amounts.july ?? existing.julyAmount;
        const august = amounts.august ?? existing.augustAmount;
        const september = amounts.september ?? existing.septemberAmount;
        const october = amounts.october ?? existing.octoberAmount;
        const november = amounts.november ?? existing.novemberAmount;
        const december = amounts.december ?? existing.decemberAmount;

        const annualTotal = january + february + march + april + may + june + july + august + september + october + november + december;
        const q1Total = january + february + march;
        const q2Total = april + may + june;
        const q3Total = july + august + september;
        const q4Total = october + november + december;

        updates.push('january_amount = ?');
        values.push(january);
        updates.push('february_amount = ?');
        values.push(february);
        updates.push('march_amount = ?');
        values.push(march);
        updates.push('april_amount = ?');
        values.push(april);
        updates.push('may_amount = ?');
        values.push(may);
        updates.push('june_amount = ?');
        values.push(june);
        updates.push('july_amount = ?');
        values.push(july);
        updates.push('august_amount = ?');
        values.push(august);
        updates.push('september_amount = ?');
        values.push(september);
        updates.push('october_amount = ?');
        values.push(october);
        updates.push('november_amount = ?');
        values.push(november);
        updates.push('december_amount = ?');
        values.push(december);
        updates.push('annual_total = ?');
        values.push(annualTotal);
        updates.push('q1_total = ?');
        values.push(q1Total);
        updates.push('q2_total = ?');
        values.push(q2Total);
        updates.push('q3_total = ?');
        values.push(q3Total);
        updates.push('q4_total = ?');
        values.push(q4Total);
      }

      if (updates.length === 0) {
        return { success: true, data: existing };
      }

      updates.push('updated_at = ?');
      values.push(new Date().toISOString());
      values.push(id);

      const stmt = this.db.prepare(`
        UPDATE budget_lines SET ${updates.join(', ')} WHERE id = ?
      `);

      stmt.run(...values);

      const line = this.getBudgetLineById(id);
      return { success: true, data: line! };
    } catch (error) {
      return { success: false, error: (error as Error).message, code: 'BUDGET_LINE_UPDATE_ERROR' };
    }
  }

  async deleteBudgetLine(id: string): Promise<ServiceResult<void>> {
    try {
      const line = this.getBudgetLineById(id);
      if (!line) {
        return { success: false, error: 'Budget line not found', code: 'BUDGET_LINE_NOT_FOUND' };
      }

      const budget = budgetService.getBudgetById(line.budgetId);
      if (budget && !['draft', 'in_review'].includes(budget.status)) {
        return { success: false, error: 'Cannot delete lines from active or closed budgets', code: 'INVALID_STATUS' };
      }

      const stmt = this.db.prepare('DELETE FROM budget_lines WHERE id = ?');
      stmt.run(id);

      return { success: true };
    } catch (error) {
      return { success: false, error: (error as Error).message, code: 'BUDGET_LINE_DELETE_ERROR' };
    }
  }

  getMonthlyAmounts(budgetLineId: string, fiscalYear: number): MonthlyAmounts[] {
    const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    const line = this.getBudgetLineById(budgetLineId);
    if (!line) return [];

    const actualsStmt = this.db.prepare(`
      SELECT fiscal_period, SUM(amount) as actual_amount
      FROM budget_actuals
      WHERE budget_line_id = ? AND fiscal_year = ?
      GROUP BY fiscal_period
    `);

    const actuals = actualsStmt.all(budgetLineId, fiscalYear) as { fiscal_period: number; actual_amount: number }[];
    const actualsMap = new Map(actuals.map(a => [a.fiscal_period, a.actual_amount]));

    const amounts = [
      { month: 1, budgeted: line.januaryAmount, actual: actualsMap.get(1) || 0 },
      { month: 2, budgeted: line.februaryAmount, actual: actualsMap.get(2) || 0 },
      { month: 3, budgeted: line.marchAmount, actual: actualsMap.get(3) || 0 },
      { month: 4, budgeted: line.aprilAmount, actual: actualsMap.get(4) || 0 },
      { month: 5, budgeted: line.mayAmount, actual: actualsMap.get(5) || 0 },
      { month: 6, budgeted: line.juneAmount, actual: actualsMap.get(6) || 0 },
      { month: 7, budgeted: line.julyAmount, actual: actualsMap.get(7) || 0 },
      { month: 8, budgeted: line.augustAmount, actual: actualsMap.get(8) || 0 },
      { month: 9, budgeted: line.septemberAmount, actual: actualsMap.get(9) || 0 },
      { month: 10, budgeted: line.octoberAmount, actual: actualsMap.get(10) || 0 },
      { month: 11, budgeted: line.novemberAmount, actual: actualsMap.get(11) || 0 },
      { month: 12, budgeted: line.decemberAmount, actual: actualsMap.get(12) || 0 }
    ];

    return amounts.map(a => {
      const variance = a.budgeted - a.actual;
      const variancePercent = a.budgeted > 0 ? (variance / a.budgeted) * 100 : 0;
      return {
        month: a.month,
        monthName: monthNames[a.month - 1],
        budgeted: a.budgeted,
        actual: a.actual,
        variance,
        variancePercent
      };
    });
  }

  private mapRowToBudgetLine(row: Record<string, unknown>): BudgetLine {
    return {
      id: row.id as string,
      budgetId: row.budget_id as string,
      accountId: row.account_id as string | null,
      departmentId: row.department_id as string | null,
      costCenterId: row.cost_center_id as string | null,
      projectId: row.project_id as string | null,
      periodType: row.period_type as 'monthly' | 'quarterly' | 'annually',
      januaryAmount: row.january_amount as number,
      februaryAmount: row.february_amount as number,
      marchAmount: row.march_amount as number,
      aprilAmount: row.april_amount as number,
      mayAmount: row.may_amount as number,
      juneAmount: row.june_amount as number,
      julyAmount: row.july_amount as number,
      augustAmount: row.august_amount as number,
      septemberAmount: row.september_amount as number,
      octoberAmount: row.october_amount as number,
      novemberAmount: row.november_amount as number,
      decemberAmount: row.december_amount as number,
      annualTotal: row.annual_total as number,
      q1Total: row.q1_total as number,
      q2Total: row.q2_total as number,
      q3Total: row.q3_total as number,
      q4Total: row.q4_total as number,
      createdAt: new Date(row.created_at as string),
      updatedAt: new Date(row.updated_at as string)
    };
  }
}

export const budgetLineService = new BudgetLineService();
