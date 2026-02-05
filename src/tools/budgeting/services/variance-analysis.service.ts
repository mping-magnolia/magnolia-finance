import { v4 as uuidv4 } from 'uuid';
import { getDatabase } from '../../../shared/utils/database.service';
import { budgetService } from './budget.service';
import { budgetLineService } from './budget-line.service';
import {
  VarianceAnalysis,
  VarianceType,
  VarianceAnalysisRequest,
  VarianceReport,
  AccountVariance,
  DepartmentVariance,
  MonthlyVariance,
  VarianceAlert
} from '../interfaces';
import { ServiceResult } from '../../../shared/interfaces';

export class VarianceAnalysisService {
  private db = getDatabase();

  async calculateVariance(request: VarianceAnalysisRequest): Promise<VarianceAnalysis[]> {
    const budget = budgetService.getBudgetById(request.budgetId);
    if (!budget) {
      return [];
    }

    const lines = budgetLineService.getBudgetLinesByBudget(request.budgetId);

    const results: VarianceAnalysis[] = [];
    const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

    for (const line of lines) {
      if (request.accountId && line.accountId !== request.accountId) continue;
      if (request.departmentId && line.departmentId !== request.departmentId) continue;

      const months = request.fiscalPeriod ? [request.fiscalPeriod] : [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];

      for (const month of months) {
        const budgetedAmount = this.getMonthlyAmount(line, month);
        const actualAmount = this.getActualAmount(line.id, month, request.fiscalYear);
        const varianceAmount = budgetedAmount - actualAmount;
        const variancePercent = budgetedAmount > 0 ? (varianceAmount / budgetedAmount) * 100 : 0;

        let varianceType: VarianceType;
        if (Math.abs(variancePercent) < 1) {
          varianceType = 'on_target';
        } else if (varianceAmount >= 0) {
          varianceType = 'favorable';
        } else {
          varianceType = 'unfavorable';
        }

        results.push({
          id: uuidv4(),
          budgetId: request.budgetId,
          accountId: line.accountId,
          departmentId: line.departmentId,
          fiscalPeriod: month,
          fiscalYear: request.fiscalYear,
          budgetedAmount,
          actualAmount,
          varianceAmount,
          variancePercent,
          varianceType,
          calculatedAt: new Date()
        });
      }
    }

    await this.saveVarianceAnalysis(results);

    return results;
  }

  async generateVarianceReport(budgetId: string, fiscalYear: number): Promise<VarianceReport | null> {
    const budget = budgetService.getBudgetById(budgetId);
    if (!budget) return null;

    const varianceAnalysis = await this.calculateVariance({ budgetId, fiscalYear });

    const totalBudgeted = varianceAnalysis.reduce((sum, v) => sum + v.budgetedAmount, 0);
    const totalActual = varianceAnalysis.reduce((sum, v) => sum + v.actualAmount, 0);
    const totalVariance = totalBudgeted - totalActual;
    const overallVariancePercent = totalBudgeted > 0 ? (totalVariance / totalBudgeted) * 100 : 0;

    const favorableVariance = varianceAnalysis
      .filter(v => v.varianceType === 'favorable')
      .reduce((sum, v) => sum + Math.abs(v.varianceAmount), 0);

    const unfavorableVariance = varianceAnalysis
      .filter(v => v.varianceType === 'unfavorable')
      .reduce((sum, v) => sum + Math.abs(v.varianceAmount), 0);

    const accountMap = new Map<string, VarianceAnalysis[]>();
    const departmentMap = new Map<string, VarianceAnalysis[]>();
    const monthMap = new Map<number, VarianceAnalysis[]>();

    for (const v of varianceAnalysis) {
      if (v.accountId) {
        const existing = accountMap.get(v.accountId) || [];
        existing.push(v);
        accountMap.set(v.accountId, existing);
      }
      if (v.departmentId) {
        const existing = departmentMap.get(v.departmentId) || [];
        existing.push(v);
        departmentMap.set(v.departmentId, existing);
      }
      const existing = monthMap.get(v.fiscalPeriod) || [];
      existing.push(v);
      monthMap.set(v.fiscalPeriod, existing);
    }

    const byAccount: AccountVariance[] = [];
    for (const [accountId, variances] of accountMap) {
      const budgeted = variances.reduce((sum, v) => sum + v.budgetedAmount, 0);
      const actual = variances.reduce((sum, v) => sum + v.actualAmount, 0);
      const variance = budgeted - actual;
      const variancePercent = budgeted > 0 ? (variance / budgeted) * 100 : 0;

      byAccount.push({
        accountId,
        accountName: '',
        accountNumber: '',
        budgetedAmount: budgeted,
        actualAmount: actual,
        varianceAmount: variance,
        variancePercent,
        varianceType: this.getVarianceType(variancePercent)
      });
    }

    const byDepartment: DepartmentVariance[] = [];
    for (const [departmentId, variances] of departmentMap) {
      const budgeted = variances.reduce((sum, v) => sum + v.budgetedAmount, 0);
      const actual = variances.reduce((sum, v) => sum + v.actualAmount, 0);
      const variance = budgeted - actual;
      const variancePercent = budgeted > 0 ? (variance / budgeted) * 100 : 0;

      byDepartment.push({
        departmentId,
        departmentName: '',
        budgetedAmount: budgeted,
        actualAmount: actual,
        varianceAmount: variance,
        variancePercent,
        varianceType: this.getVarianceType(variancePercent)
      });
    }

    const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    const byMonth: MonthlyVariance[] = [];
    for (let month = 1; month <= 12; month++) {
      const variances = monthMap.get(month) || [];
      const budgeted = variances.reduce((sum, v) => sum + v.budgetedAmount, 0);
      const actual = variances.reduce((sum, v) => sum + v.actualAmount, 0);
      const variance = budgeted - actual;
      const variancePercent = budgeted > 0 ? (variance / budgeted) * 100 : 0;

      byMonth.push({
        month,
        monthName: monthNames[month - 1],
        budgetedAmount: budgeted,
        actualAmount: actual,
        varianceAmount: variance,
        variancePercent,
        varianceType: this.getVarianceType(variancePercent)
      });
    }

    return {
      budgetId,
      budgetName: budget.budgetName,
      fiscalYear,
      generatedAt: new Date(),
      summary: {
        totalBudgeted,
        totalActual,
        totalVariance,
        overallVariancePercent,
        favorableVariance,
        unfavorableVariance
      },
      byAccount,
      byDepartment,
      byMonth
    };
  }

  async checkVarianceAlerts(budgetId: string, thresholds: { warning: number; critical: number }): Promise<VarianceAlert[]> {
    const budget = budgetService.getBudgetById(budgetId);
    if (!budget || budget.fiscalYear !== new Date().getFullYear()) return [];

    const lines = budgetLineService.getBudgetLinesByBudget(budgetId);
    const alerts: VarianceAlert[] = [];

    for (const line of lines) {
      const monthlyAmounts = budgetLineService.getMonthlyAmounts(line.id, budget.fiscalYear);

      for (const monthAmount of monthlyAmounts) {
        const variancePercent = monthAmount.variancePercent;

        if (variancePercent <= -thresholds.critical) {
          alerts.push({
            budgetId,
            budgetLineId: line.id,
            accountId: line.accountId,
            thresholdPercent: thresholds.critical,
            currentVariancePercent: variancePercent,
            severity: 'critical',
            message: `Critical variance of ${Math.abs(variancePercent).toFixed(1)}% for ${monthAmount.monthName}`,
            createdAt: new Date()
          });
        } else if (variancePercent <= -thresholds.warning) {
          alerts.push({
            budgetId,
            budgetLineId: line.id,
            accountId: line.accountId,
            thresholdPercent: thresholds.warning,
            currentVariancePercent: variancePercent,
            severity: 'warning',
            message: `Warning: ${Math.abs(variancePercent).toFixed(1)}% variance for ${monthAmount.monthName}`,
            createdAt: new Date()
          });
        }
      }
    }

    for (const alert of alerts) {
      const stmt = this.db.prepare(`
        INSERT INTO variance_alerts (id, budget_id, budget_line_id, account_id, threshold_percent, current_variance_percent, severity, message, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      `);

      stmt.run(
        uuidv4(),
        alert.budgetId,
        alert.budgetLineId,
        alert.accountId || null,
        alert.thresholdPercent,
        alert.currentVariancePercent,
        alert.severity,
        alert.message,
        alert.createdAt.toISOString()
      );
    }

    return alerts;
  }

  getActiveAlerts(budgetId: string): VarianceAlert[] {
    const stmt = this.db.prepare(`
      SELECT * FROM variance_alerts
      WHERE budget_id = ? AND is_acknowledged = 0
      ORDER BY severity DESC, created_at DESC
    `);

    const rows = stmt.all(budgetId) as Record<string, unknown>[];

    return rows.map(row => ({
      budgetId: row.budget_id as string,
      budgetLineId: row.budget_line_id as string,
      accountId: row.account_id as string | null,
      thresholdPercent: row.threshold_percent as number,
      currentVariancePercent: row.current_variance_percent as number,
      severity: row.severity as 'warning' | 'critical',
      message: row.message as string,
      createdAt: new Date(row.created_at as string)
    }));
  }

  async acknowledgeAlert(alertId: string, userId: string): Promise<ServiceResult<void>> {
    try {
      const stmt = this.db.prepare(`
        UPDATE variance_alerts SET is_acknowledged = 1, acknowledged_by = ?, acknowledged_at = ? WHERE id = ?
      `);

      stmt.run(userId, new Date().toISOString(), alertId);

      return { success: true };
    } catch (error) {
      return { success: false, error: (error as Error).message, code: 'ALERT_ACKNOWLEDGE_ERROR' };
    }
  }

  private getMonthlyAmount(line: ReturnType<typeof budgetLineService.getBudgetLineById>, month: number): number {
    if (!line) return 0;
    const amounts = [
      line.januaryAmount, line.februaryAmount, line.marchAmount,
      line.aprilAmount, line.mayAmount, line.juneAmount,
      line.julyAmount, line.augustAmount, line.septemberAmount,
      line.octoberAmount, line.novemberAmount, line.decemberAmount
    ];
    return amounts[month - 1] || 0;
  }

  private getActualAmount(budgetLineId: string, fiscalPeriod: number, fiscalYear: number): number {
    const stmt = this.db.prepare(`
      SELECT COALESCE(SUM(amount), 0) as total
      FROM budget_actuals
      WHERE budget_line_id = ? AND fiscal_period = ? AND fiscal_year = ?
    `);

    const result = stmt.get(budgetLineId, fiscalPeriod, fiscalYear) as { total: number };
    return result?.total || 0;
  }

  private async saveVarianceAnalysis(analysis: VarianceAnalysis[]): Promise<void> {
    for (const variance of analysis) {
      const existingStmt = this.db.prepare(`
        SELECT id FROM budget_variance_analysis
        WHERE budget_id = ? AND account_id <=> ? AND department_id <=> ? AND fiscal_period = ? AND fiscal_year = ?
      `);

      const existing = existingStmt.get(
        variance.budgetId,
        variance.accountId || null,
        variance.departmentId || null,
        variance.fiscalPeriod,
        variance.fiscalYear
      );

      if (existing) {
        const updateStmt = this.db.prepare(`
          UPDATE budget_variance_analysis SET budgeted_amount = ?, actual_amount = ?, variance_amount = ?, variance_percent = ?, variance_type = ?, calculated_at = ? WHERE id = ?
        `);

        updateStmt.run(
          variance.budgetedAmount,
          variance.actualAmount,
          variance.varianceAmount,
          variance.variancePercent,
          variance.varianceType,
          variance.calculatedAt.toISOString(),
          (existing as { id: string }).id
        );
      } else {
        const insertStmt = this.db.prepare(`
          INSERT INTO budget_variance_analysis (id, budget_id, account_id, department_id, fiscal_period, fiscal_year, budgeted_amount, actual_amount, variance_amount, variance_percent, variance_type, calculated_at)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `);

        insertStmt.run(
          variance.id,
          variance.budgetId,
          variance.accountId || null,
          variance.departmentId || null,
          variance.fiscalPeriod,
          variance.fiscalYear,
          variance.budgetedAmount,
          variance.actualAmount,
          variance.varianceAmount,
          variance.variancePercent,
          variance.varianceType,
          variance.calculatedAt.toISOString()
        );
      }
    }
  }

  private getVarianceType(variancePercent: number): VarianceType {
    if (Math.abs(variancePercent) < 1) return 'on_target';
    return variancePercent >= 0 ? 'favorable' : 'unfavorable';
  }
}

export const varianceAnalysisService = new VarianceAnalysisService();
