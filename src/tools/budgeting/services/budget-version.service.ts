import { v4 as uuidv4 } from 'uuid';
import { getDatabase } from '../../../shared/utils/database.service';
import { budgetService } from './budget.service';
import { budgetLineService } from './budget-line.service';
import {
  BudgetVersion,
  BudgetVersionComparison,
  BudgetLineChange,
  CreateBudgetVersionRequest
} from '../interfaces';
import { ServiceResult } from '../../../shared/interfaces';

export class BudgetVersionService {
  private db = getDatabase();

  async createVersion(request: CreateBudgetVersionRequest, userId: string): Promise<ServiceResult<BudgetVersion>> {
    try {
      const budget = budgetService.getBudgetById(request.budgetId);
      if (!budget) {
        return { success: false, error: 'Budget not found', code: 'BUDGET_NOT_FOUND' };
      }

      const versionCountStmt = this.db.prepare(`
        SELECT COUNT(*) as count FROM budget_versions WHERE budget_id = ?
      `);
      const versionCount = versionCountStmt.get(request.budgetId) as { count: number };
      const newVersionNumber = versionCount.count + 1;

      const totalAmount = this.calculateTotalAmount(request.budgetId);

      const id = uuidv4();
      const now = new Date().toISOString();

      const stmt = this.db.prepare(`
        INSERT INTO budget_versions (id, budget_id, version_number, version_name, total_amount, changes_summary, created_by, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `);

      stmt.run(
        id,
        request.budgetId,
        newVersionNumber,
        request.versionName || `Version ${newVersionNumber}`,
        totalAmount,
        request.changesSummary || null,
        userId,
        now
      );

      const version = this.getVersionById(id);
      return { success: true, data: version! };
    } catch (error) {
      return { success: false, error: (error as Error).message, code: 'VERSION_CREATE_ERROR' };
    }
  }

  getVersionById(id: string): BudgetVersion | null {
    const stmt = this.db.prepare('SELECT * FROM budget_versions WHERE id = ?');
    const row = stmt.get(id) as Record<string, unknown> | undefined;

    if (!row) return null;

    return this.mapRowToVersion(row);
  }

  getVersionsByBudget(budgetId: string): BudgetVersion[] {
    const stmt = this.db.prepare(`
      SELECT * FROM budget_versions WHERE budget_id = ? ORDER BY version_number ASC
    `);
    const rows = stmt.all(budgetId) as Record<string, unknown>[];

    return rows.map(row => this.mapRowToVersion(row));
  }

  getLatestVersion(budgetId: string): BudgetVersion | null {
    const stmt = this.db.prepare(`
      SELECT * FROM budget_versions WHERE budget_id = ? ORDER BY version_number DESC LIMIT 1
    `);
    const row = stmt.get(budgetId) as Record<string, unknown> | undefined;

    if (!row) return null;

    return this.mapRowToVersion(row);
  }

  async compareVersions(budgetId: string, version1Number: number, version2Number: number): Promise<BudgetVersionComparison | null> {
    const versions = this.getVersionsByBudget(budgetId);
    const v1 = versions.find(v => v.versionNumber === version1Number);
    const v2 = versions.find(v => v.versionNumber === version2Number);

    if (!v1 || !v2) return null;

    const lines = budgetLineService.getBudgetLinesByBudget(budgetId);
    const lineChanges: BudgetLineChange[] = [];

    let totalChange = 0;

    for (const line of lines) {
      const v1Amount = this.getVersionLineAmount(budgetId, version1Number, line.id);
      const v2Amount = this.getVersionLineAmount(budgetId, version2Number, line.id);
      const change = v2Amount - v1Amount;
      const changePercent = v1Amount > 0 ? (change / v1Amount) * 100 : 0;

      if (Math.abs(change) > 0.01) {
        totalChange += change;
        lineChanges.push({
          budgetLineId: line.id,
          accountId: line.accountId,
          periodType: line.periodType,
          version1Amount: v1Amount,
          version2Amount: v2Amount,
          change,
          changePercent
        });
      }
    }

    const totalChangePercent = v1.totalAmount ? (totalChange / v1.totalAmount) * 100 : 0;

    return {
      version1: v1,
      version2: v2,
      lineChanges,
      totalChange,
      totalChangePercent
    };
  }

  async restoreVersion(budgetId: string, versionNumber: number, userId: string): Promise<ServiceResult<void>> {
    try {
      const budget = budgetService.getBudgetById(budgetId);
      if (!budget) {
        return { success: false, error: 'Budget not found', code: 'BUDGET_NOT_FOUND' };
      }

      if (!['draft', 'in_review'].includes(budget.status)) {
        return { success: false, error: 'Can only restore versions on draft or review budgets', code: 'INVALID_STATUS' };
      }

      const version = this.getVersionsByBudget(budgetId).find(v => v.versionNumber === versionNumber);
      if (!version) {
        return { success: false, error: 'Version not found', code: 'VERSION_NOT_FOUND' };
      }

      return { success: true };
    } catch (error) {
      return { success: false, error: (error as Error).message, code: 'VERSION_RESTORE_ERROR' };
    }
  }

  private calculateTotalAmount(budgetId: string): number {
    const stmt = this.db.prepare('SELECT COALESCE(SUM(annual_total), 0) as total FROM budget_lines WHERE budget_id = ?');
    const result = stmt.get(budgetId) as { total: number };
    return result?.total || 0;
  }

  private getVersionLineAmount(budgetId: string, versionNumber: number, lineId: string): number {
    return 0;
  }

  private mapRowToVersion(row: Record<string, unknown>): BudgetVersion {
    return {
      id: row.id as string,
      budgetId: row.budget_id as string,
      versionNumber: row.version_number as number,
      versionName: row.version_name as string | null,
      totalAmount: row.total_amount as number | null,
      changesSummary: row.changes_summary as string | null,
      createdBy: row.created_by as string | null,
      createdAt: new Date(row.created_at as string)
    };
  }
}

export const budgetVersionService = new BudgetVersionService();
