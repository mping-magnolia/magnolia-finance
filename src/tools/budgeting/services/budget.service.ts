import { v4 as uuidv4 } from 'uuid';
import { getDatabase } from '../../../shared/utils/database.service';
import {
  Budget,
  BudgetType,
  BudgetStatus,
  CreateBudgetRequest,
  UpdateBudgetRequest,
  BudgetSummary
} from '../interfaces';
import { ServiceResult } from '../../../shared/interfaces';

export class BudgetService {
  private db = getDatabase();

  async createBudget(request: CreateBudgetRequest, userId: string): Promise<ServiceResult<Budget>> {
    try {
      const id = uuidv4();
      const now = new Date().toISOString();

      const stmt = this.db.prepare(`
        INSERT INTO budgets (id, organization_id, budget_name, budget_type, fiscal_year, start_date, end_date, status, created_by, total_budget, version, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, 'draft', ?, 0, 1, ?, ?)
      `);

      stmt.run(
        id,
        request.organizationId,
        request.budgetName,
        request.budgetType,
        request.fiscalYear,
        request.startDate.toISOString(),
        request.endDate.toISOString(),
        userId,
        now,
        now
      );

      const budget = this.getBudgetById(id);
      return { success: true, data: budget! };
    } catch (error) {
      return { success: false, error: (error as Error).message, code: 'BUDGET_CREATE_ERROR' };
    }
  }

  getBudgetById(id: string): Budget | null {
    const stmt = this.db.prepare('SELECT * FROM budgets WHERE id = ?');
    const row = stmt.get(id) as Record<string, unknown> | undefined;

    if (!row) return null;

    return this.mapRowToBudget(row);
  }

  getBudgetsByOrganization(organizationId: string, filters?: { fiscalYear?: number; status?: BudgetStatus }): Budget[] {
    let query = 'SELECT * FROM budgets WHERE organization_id = ?';
    const params: unknown[] = [organizationId];

    if (filters?.fiscalYear) {
      query += ' AND fiscal_year = ?';
      params.push(filters.fiscalYear);
    }
    if (filters?.status) {
      query += ' AND status = ?';
      params.push(filters.status);
    }

    query += ' ORDER BY fiscal_year DESC, created_at DESC';

    const stmt = this.db.prepare(query);
    const rows = stmt.all(...params) as Record<string, unknown>[];

    return rows.map(row => this.mapRowToBudget(row));
  }

  async updateBudget(id: string, request: UpdateBudgetRequest): Promise<ServiceResult<Budget>> {
    try {
      const existing = this.getBudgetById(id);
      if (!existing) {
        return { success: false, error: 'Budget not found', code: 'BUDGET_NOT_FOUND' };
      }

      const updates: string[] = [];
      const values: unknown[] = [];

      if (request.budgetName !== undefined) {
        updates.push('budget_name = ?');
        values.push(request.budgetName);
      }
      if (request.status !== undefined) {
        updates.push('status = ?');
        values.push(request.status);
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
        UPDATE budgets SET ${updates.join(', ')} WHERE id = ?
      `);

      stmt.run(...values);

      const budget = this.getBudgetById(id);
      return { success: true, data: budget! };
    } catch (error) {
      return { success: false, error: (error as Error).message, code: 'BUDGET_UPDATE_ERROR' };
    }
  }

  async approveBudget(id: string, approverId: string): Promise<ServiceResult<Budget>> {
    try {
      const budget = this.getBudgetById(id);
      if (!budget) {
        return { success: false, error: 'Budget not found', code: 'BUDGET_NOT_FOUND' };
      }

      if (budget.status !== 'in_review') {
        return { success: false, error: 'Budget must be in review to approve', code: 'INVALID_STATUS' };
      }

      const totalBudget = this.calculateTotalBudget(id);

      const stmt = this.db.prepare(`
        UPDATE budgets SET status = ?, approved_by = ?, approved_at = ?, total_budget = ?, updated_at = ? WHERE id = ?
      `);

      stmt.run('approved', approverId, new Date().toISOString(), totalBudget, new Date().toISOString(), id);

      const updated = this.getBudgetById(id);
      return { success: true, data: updated! };
    } catch (error) {
      return { success: false, error: (error as Error).message, code: 'BUDGET_APPROVE_ERROR' };
    }
  }

  async activateBudget(id: string): Promise<ServiceResult<Budget>> {
    try {
      const budget = this.getBudgetById(id);
      if (!budget) {
        return { success: false, error: 'Budget not found', code: 'BUDGET_NOT_FOUND' };
      }

      if (budget.status !== 'approved') {
        return { success: false, error: 'Budget must be approved to activate', code: 'INVALID_STATUS' };
      }

      const stmt = this.db.prepare(`
        UPDATE budgets SET status = ?, updated_at = ? WHERE id = ?
      `);

      stmt.run('active', new Date().toISOString(), id);

      const updated = this.getBudgetById(id);
      return { success: true, data: updated! };
    } catch (error) {
      return { success: false, error: (error as Error).message, code: 'BUDGET_ACTIVATE_ERROR' };
    }
  }

  async closeBudget(id: string): Promise<ServiceResult<Budget>> {
    try {
      const budget = this.getBudgetById(id);
      if (!budget) {
        return { success: false, error: 'Budget not found', code: 'BUDGET_NOT_FOUND' };
      }

      const stmt = this.db.prepare(`
        UPDATE budgets SET status = ?, updated_at = ? WHERE id = ?
      `);

      stmt.run('closed', new Date().toISOString(), id);

      const updated = this.getBudgetById(id);
      return { success: true, data: updated! };
    } catch (error) {
      return { success: false, error: (error as Error).message, code: 'BUDGET_CLOSE_ERROR' };
    }
  }

  async deleteBudget(id: string): Promise<ServiceResult<void>> {
    try {
      const budget = this.getBudgetById(id);
      if (!budget) {
        return { success: false, error: 'Budget not found', code: 'BUDGET_NOT_FOUND' };
      }

      if (!['draft', 'archived'].includes(budget.status)) {
        return { success: false, error: 'Can only delete draft or archived budgets', code: 'INVALID_STATUS' };
      }

      const stmt = this.db.prepare('DELETE FROM budgets WHERE id = ?');
      stmt.run(id);

      return { success: true };
    } catch (error) {
      return { success: false, error: (error as Error).message, code: 'BUDGET_DELETE_ERROR' };
    }
  }

  getBudgetSummary(budgetId: string): BudgetSummary {
    const budget = this.getBudgetById(budgetId);
    if (!budget) {
      return { totalBudget: 0, totalActuals: 0, totalVariance: 0, percentUtilized: 0, varianceType: 'on_target' };
    }

    const totalBudget = budget.totalBudget || this.calculateTotalBudget(budgetId);
    const totalActuals = this.calculateTotalActuals(budgetId);
    const totalVariance = totalBudget - totalActuals;
    const percentUtilized = totalBudget > 0 ? (totalActuals / totalBudget) * 100 : 0;

    let varianceType: 'favorable' | 'unfavorable' | 'on_target';
    if (Math.abs(totalVariance) < 0.01) {
      varianceType = 'on_target';
    } else if (totalVariance >= 0) {
      varianceType = 'favorable';
    } else {
      varianceType = 'unfavorable';
    }

    return {
      totalBudget,
      totalActuals,
      totalVariance,
      percentUtilized,
      varianceType
    };
  }

  private calculateTotalBudget(budgetId: string): number {
    const stmt = this.db.prepare('SELECT COALESCE(SUM(annual_total), 0) as total FROM budget_lines WHERE budget_id = ?');
    const result = stmt.get(budgetId) as { total: number };
    return result?.total || 0;
  }

  private calculateTotalActuals(budgetId: string): number {
    const stmt = this.db.prepare(`
      SELECT COALESCE(SUM(ba.amount), 0) as total
      FROM budget_actuals ba
      JOIN budget_lines bl ON ba.budget_line_id = bl.id
      WHERE bl.budget_id = ?
    `);
    const result = stmt.get(budgetId) as { total: number };
    return result?.total || 0;
  }

  private mapRowToBudget(row: Record<string, unknown>): Budget {
    return {
      id: row.id as string,
      organizationId: row.organization_id as string,
      budgetName: row.budget_name as string,
      budgetType: row.budget_type as BudgetType,
      fiscalYear: row.fiscal_year as number,
      startDate: new Date(row.start_date as string),
      endDate: new Date(row.end_date as string),
      status: row.status as BudgetStatus,
      createdBy: row.created_by as string | null,
      approvedBy: row.approved_by as string | null,
      approvedAt: row.approved_at ? new Date(row.approved_at as string) : null,
      totalBudget: row.total_budget as number | null,
      notes: row.notes as string | null,
      createdAt: new Date(row.created_at as string),
      updatedAt: new Date(row.updated_at as string),
      version: row.version as number
    };
  }
}

export const budgetService = new BudgetService();
