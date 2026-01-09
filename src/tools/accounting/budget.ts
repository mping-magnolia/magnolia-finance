/**
 * Budget Management Module
 * Create, track, and analyze budgets with variance reporting
 */
import { Money } from '../shared/money.js';

/**
 * Budget period types
 */
export enum BudgetPeriod {
  MONTHLY = 'MONTHLY',
  QUARTERLY = 'QUARTERLY',
  ANNUAL = 'ANNUAL',
}

/**
 * Budget category aligned with expense categories
 */
export interface BudgetCategory {
  id: string;
  name: string;
  budgetedAmount: Money;
  actualAmount: Money;
  notes?: string;
}

/**
 * Budget line item
 */
export interface BudgetLineItem {
  id: string;
  categoryId: string;
  description: string;
  budgetedAmount: Money;
  actualAmount: Money;
  variance: Money;
  variancePercentage: number;
}

/**
 * Complete budget
 */
export interface Budget {
  id: string;
  name: string;
  period: BudgetPeriod;
  startDate: Date;
  endDate: Date;
  categories: BudgetCategory[];
  totalBudgeted: Money;
  totalActual: Money;
  totalVariance: Money;
  status: 'draft' | 'active' | 'closed';
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Budget variance analysis
 */
export interface VarianceReport {
  budgetId: string;
  budgetName: string;
  period: { start: Date; end: Date };
  categories: Array<{
    name: string;
    budgeted: Money;
    actual: Money;
    variance: Money;
    variancePercent: number;
    status: 'under' | 'on-track' | 'over';
  }>;
  summary: {
    totalBudgeted: Money;
    totalActual: Money;
    totalVariance: Money;
    overallVariancePercent: number;
    categoriesOverBudget: number;
    categoriesUnderBudget: number;
  };
  generatedAt: Date;
}

/**
 * Budget Manager for creating and tracking budgets
 */
export class BudgetManager {
  private budgets: Map<string, Budget> = new Map();
  private currency: string;

  constructor(currency: string = 'USD') {
    this.currency = currency;
  }

  /**
   * Create a new budget
   */
  createBudget(
    name: string,
    period: BudgetPeriod,
    startDate: Date,
    categories: Array<{ name: string; amount: number }>
  ): Budget {
    const endDate = this.calculateEndDate(startDate, period);
    const now = new Date();

    const budgetCategories: BudgetCategory[] = categories.map((cat, index) => ({
      id: `cat-${Date.now()}-${index}`,
      name: cat.name,
      budgetedAmount: new Money(cat.amount, this.currency),
      actualAmount: Money.zero(this.currency),
    }));

    const totalBudgeted = budgetCategories.reduce(
      (sum, cat) => sum.add(cat.budgetedAmount),
      Money.zero(this.currency)
    );

    const budget: Budget = {
      id: `budget-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      name,
      period,
      startDate,
      endDate,
      categories: budgetCategories,
      totalBudgeted,
      totalActual: Money.zero(this.currency),
      totalVariance: totalBudgeted.negate(),
      status: 'draft',
      createdAt: now,
      updatedAt: now,
    };

    this.budgets.set(budget.id, budget);
    return budget;
  }

  /**
   * Create standard monthly budget template
   */
  createMonthlyBudgetTemplate(name: string, startDate: Date): Budget {
    const standardCategories = [
      { name: 'Software & Subscriptions', amount: 500 },
      { name: 'Cloud Infrastructure', amount: 200 },
      { name: 'Professional Services', amount: 0 },
      { name: 'Marketing & Advertising', amount: 100 },
      { name: 'Office Supplies', amount: 50 },
      { name: 'Travel & Transportation', amount: 100 },
      { name: 'Meals & Entertainment', amount: 50 },
      { name: 'Insurance', amount: 100 },
      { name: 'Licenses & Permits', amount: 0 },
      { name: 'Bank Fees', amount: 25 },
      { name: 'Miscellaneous', amount: 100 },
    ];

    return this.createBudget(name, BudgetPeriod.MONTHLY, startDate, standardCategories);
  }

  /**
   * Record actual spending against a budget category
   */
  recordActual(budgetId: string, categoryName: string, amount: number | Money): void {
    const budget = this.budgets.get(budgetId);
    if (!budget) throw new Error(`Budget ${budgetId} not found`);

    const category = budget.categories.find(c => c.name === categoryName);
    if (!category) throw new Error(`Category ${categoryName} not found in budget`);

    const moneyAmount = amount instanceof Money ? amount : new Money(amount, this.currency);
    category.actualAmount = category.actualAmount.add(moneyAmount);

    this.recalculateTotals(budget);
  }

  /**
   * Get budget by ID
   */
  getBudget(id: string): Budget | undefined {
    return this.budgets.get(id);
  }

  /**
   * Get all budgets
   */
  getAllBudgets(): Budget[] {
    return Array.from(this.budgets.values());
  }

  /**
   * Get active budgets for a date
   */
  getActiveBudgets(asOfDate: Date = new Date()): Budget[] {
    return Array.from(this.budgets.values()).filter(
      b => b.status === 'active' && asOfDate >= b.startDate && asOfDate <= b.endDate
    );
  }

  /**
   * Activate a budget
   */
  activateBudget(budgetId: string): void {
    const budget = this.budgets.get(budgetId);
    if (!budget) throw new Error(`Budget ${budgetId} not found`);
    budget.status = 'active';
    budget.updatedAt = new Date();
  }

  /**
   * Close a budget
   */
  closeBudget(budgetId: string): void {
    const budget = this.budgets.get(budgetId);
    if (!budget) throw new Error(`Budget ${budgetId} not found`);
    budget.status = 'closed';
    budget.updatedAt = new Date();
  }

  /**
   * Generate variance report
   */
  generateVarianceReport(budgetId: string): VarianceReport {
    const budget = this.budgets.get(budgetId);
    if (!budget) throw new Error(`Budget ${budgetId} not found`);

    const categories = budget.categories.map(cat => {
      const variance = cat.budgetedAmount.subtract(cat.actualAmount);
      const variancePercent = cat.budgetedAmount.isZero()
        ? 0
        : (variance.toNumber() / cat.budgetedAmount.toNumber()) * 100;

      let status: 'under' | 'on-track' | 'over';
      if (variancePercent > 10) status = 'under';
      else if (variancePercent < -10) status = 'over';
      else status = 'on-track';

      return {
        name: cat.name,
        budgeted: cat.budgetedAmount,
        actual: cat.actualAmount,
        variance,
        variancePercent,
        status,
      };
    });

    const overallVariancePercent = budget.totalBudgeted.isZero()
      ? 0
      : (budget.totalVariance.toNumber() / budget.totalBudgeted.toNumber()) * 100;

    return {
      budgetId: budget.id,
      budgetName: budget.name,
      period: { start: budget.startDate, end: budget.endDate },
      categories,
      summary: {
        totalBudgeted: budget.totalBudgeted,
        totalActual: budget.totalActual,
        totalVariance: budget.totalVariance,
        overallVariancePercent,
        categoriesOverBudget: categories.filter(c => c.status === 'over').length,
        categoriesUnderBudget: categories.filter(c => c.status === 'under').length,
      },
      generatedAt: new Date(),
    };
  }

  /**
   * Format variance report as text
   */
  formatVarianceReport(report: VarianceReport): string {
    const lines: string[] = [];
    const width = 80;

    lines.push('═'.repeat(width));
    lines.push(`BUDGET VARIANCE REPORT: ${report.budgetName}`.padStart((width + report.budgetName.length + 25) / 2));
    lines.push(`Period: ${this.formatDate(report.period.start)} to ${this.formatDate(report.period.end)}`.padStart((width + 40) / 2));
    lines.push('═'.repeat(width));
    lines.push('');

    // Header
    lines.push('CATEGORY'.padEnd(30) + 'BUDGET'.padStart(12) + 'ACTUAL'.padStart(12) + 'VARIANCE'.padStart(12) + 'STATUS'.padStart(12));
    lines.push('─'.repeat(width));

    // Categories
    for (const cat of report.categories) {
      const statusIcon = cat.status === 'over' ? '🔴' : cat.status === 'under' ? '🟢' : '🟡';
      lines.push(
        cat.name.substring(0, 28).padEnd(30) +
        cat.budgeted.format().padStart(12) +
        cat.actual.format().padStart(12) +
        cat.variance.format().padStart(12) +
        `${statusIcon} ${cat.status}`.padStart(12)
      );
    }

    lines.push('─'.repeat(width));

    // Summary
    lines.push(
      'TOTAL'.padEnd(30) +
      report.summary.totalBudgeted.format().padStart(12) +
      report.summary.totalActual.format().padStart(12) +
      report.summary.totalVariance.format().padStart(12)
    );
    lines.push('');
    lines.push('═'.repeat(width));
    lines.push(`Overall Variance: ${report.summary.overallVariancePercent.toFixed(1)}%`);
    lines.push(`Categories Over Budget: ${report.summary.categoriesOverBudget}`);
    lines.push(`Categories Under Budget: ${report.summary.categoriesUnderBudget}`);
    lines.push('═'.repeat(width));

    return lines.join('\n');
  }

  /**
   * Calculate end date based on period
   */
  private calculateEndDate(startDate: Date, period: BudgetPeriod): Date {
    const endDate = new Date(startDate);

    switch (period) {
      case BudgetPeriod.MONTHLY:
        endDate.setMonth(endDate.getMonth() + 1);
        endDate.setDate(endDate.getDate() - 1);
        break;
      case BudgetPeriod.QUARTERLY:
        endDate.setMonth(endDate.getMonth() + 3);
        endDate.setDate(endDate.getDate() - 1);
        break;
      case BudgetPeriod.ANNUAL:
        endDate.setFullYear(endDate.getFullYear() + 1);
        endDate.setDate(endDate.getDate() - 1);
        break;
    }

    return endDate;
  }

  /**
   * Recalculate budget totals
   */
  private recalculateTotals(budget: Budget): void {
    budget.totalActual = budget.categories.reduce(
      (sum, cat) => sum.add(cat.actualAmount),
      Money.zero(this.currency)
    );
    budget.totalVariance = budget.totalBudgeted.subtract(budget.totalActual);
    budget.updatedAt = new Date();
  }

  private formatDate(date: Date): string {
    return date.toISOString().split('T')[0];
  }
}
