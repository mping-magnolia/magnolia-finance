/**
 * Expense tracking and categorization utilities
 */
import { Money } from '../shared/money.js';

/**
 * Expense categories for business expense tracking
 */
export enum ExpenseCategory {
  // Operating Expenses
  ADVERTISING = 'ADVERTISING',
  BANK_FEES = 'BANK_FEES',
  CONTRACT_LABOR = 'CONTRACT_LABOR',
  EQUIPMENT = 'EQUIPMENT',
  INSURANCE = 'INSURANCE',
  INTEREST = 'INTEREST',
  LEGAL_PROFESSIONAL = 'LEGAL_PROFESSIONAL',
  LICENSES_PERMITS = 'LICENSES_PERMITS',
  MEALS_ENTERTAINMENT = 'MEALS_ENTERTAINMENT',
  OFFICE_SUPPLIES = 'OFFICE_SUPPLIES',
  RENT = 'RENT',
  REPAIRS_MAINTENANCE = 'REPAIRS_MAINTENANCE',
  SOFTWARE_SUBSCRIPTIONS = 'SOFTWARE_SUBSCRIPTIONS',
  TAXES = 'TAXES',
  TELEPHONE = 'TELEPHONE',
  TRAVEL = 'TRAVEL',
  UTILITIES = 'UTILITIES',
  WAGES = 'WAGES',
  
  // Asset Purchases
  COMPUTER_EQUIPMENT = 'COMPUTER_EQUIPMENT',
  FURNITURE = 'FURNITURE',
  VEHICLE = 'VEHICLE',
  
  // Other
  OTHER = 'OTHER',
  UNCATEGORIZED = 'UNCATEGORIZED',
}

/**
 * Tax deductibility status
 */
export enum TaxDeductibility {
  FULLY_DEDUCTIBLE = 'FULLY_DEDUCTIBLE',
  PARTIALLY_DEDUCTIBLE = 'PARTIALLY_DEDUCTIBLE',
  NOT_DEDUCTIBLE = 'NOT_DEDUCTIBLE',
  DEPRECIABLE = 'DEPRECIABLE',
}

/**
 * Payment method for expenses
 */
export enum PaymentMethod {
  CASH = 'CASH',
  CHECK = 'CHECK',
  CREDIT_CARD = 'CREDIT_CARD',
  DEBIT_CARD = 'DEBIT_CARD',
  BANK_TRANSFER = 'BANK_TRANSFER',
  PAYPAL = 'PAYPAL',
  OTHER = 'OTHER',
}

/**
 * Individual expense record
 */
export interface Expense {
  id: string;
  date: Date;
  amount: Money;
  category: ExpenseCategory;
  description: string;
  vendor: string;
  paymentMethod: PaymentMethod;
  receiptPath?: string;
  notes?: string;
  taxDeductibility: TaxDeductibility;
  deductiblePercentage: number;  // 0-100
  tags: string[];
  isReimbursable: boolean;
  isReimbursed: boolean;
  projectId?: string;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Expense category configuration with tax rules
 */
export interface ExpenseCategoryConfig {
  category: ExpenseCategory;
  displayName: string;
  defaultTaxDeductibility: TaxDeductibility;
  defaultDeductiblePercentage: number;
  requiresReceipt: boolean;
  scheduleC_Line?: string;  // IRS Schedule C line number
}

/**
 * Standard expense category configurations
 */
export const EXPENSE_CATEGORY_CONFIGS: ExpenseCategoryConfig[] = [
  { category: ExpenseCategory.ADVERTISING, displayName: 'Advertising & Marketing', defaultTaxDeductibility: TaxDeductibility.FULLY_DEDUCTIBLE, defaultDeductiblePercentage: 100, requiresReceipt: true, scheduleC_Line: '8' },
  { category: ExpenseCategory.BANK_FEES, displayName: 'Bank & Service Fees', defaultTaxDeductibility: TaxDeductibility.FULLY_DEDUCTIBLE, defaultDeductiblePercentage: 100, requiresReceipt: false },
  { category: ExpenseCategory.CONTRACT_LABOR, displayName: 'Contract Labor', defaultTaxDeductibility: TaxDeductibility.FULLY_DEDUCTIBLE, defaultDeductiblePercentage: 100, requiresReceipt: true, scheduleC_Line: '11' },
  { category: ExpenseCategory.EQUIPMENT, displayName: 'Equipment', defaultTaxDeductibility: TaxDeductibility.DEPRECIABLE, defaultDeductiblePercentage: 100, requiresReceipt: true },
  { category: ExpenseCategory.INSURANCE, displayName: 'Insurance', defaultTaxDeductibility: TaxDeductibility.FULLY_DEDUCTIBLE, defaultDeductiblePercentage: 100, requiresReceipt: true, scheduleC_Line: '15' },
  { category: ExpenseCategory.INTEREST, displayName: 'Interest', defaultTaxDeductibility: TaxDeductibility.FULLY_DEDUCTIBLE, defaultDeductiblePercentage: 100, requiresReceipt: false, scheduleC_Line: '16' },
  { category: ExpenseCategory.LEGAL_PROFESSIONAL, displayName: 'Legal & Professional Services', defaultTaxDeductibility: TaxDeductibility.FULLY_DEDUCTIBLE, defaultDeductiblePercentage: 100, requiresReceipt: true, scheduleC_Line: '17' },
  { category: ExpenseCategory.LICENSES_PERMITS, displayName: 'Licenses & Permits', defaultTaxDeductibility: TaxDeductibility.FULLY_DEDUCTIBLE, defaultDeductiblePercentage: 100, requiresReceipt: true },
  { category: ExpenseCategory.MEALS_ENTERTAINMENT, displayName: 'Meals & Entertainment', defaultTaxDeductibility: TaxDeductibility.PARTIALLY_DEDUCTIBLE, defaultDeductiblePercentage: 50, requiresReceipt: true },
  { category: ExpenseCategory.OFFICE_SUPPLIES, displayName: 'Office Supplies', defaultTaxDeductibility: TaxDeductibility.FULLY_DEDUCTIBLE, defaultDeductiblePercentage: 100, requiresReceipt: true, scheduleC_Line: '18' },
  { category: ExpenseCategory.RENT, displayName: 'Rent or Lease', defaultTaxDeductibility: TaxDeductibility.FULLY_DEDUCTIBLE, defaultDeductiblePercentage: 100, requiresReceipt: true, scheduleC_Line: '20' },
  { category: ExpenseCategory.REPAIRS_MAINTENANCE, displayName: 'Repairs & Maintenance', defaultTaxDeductibility: TaxDeductibility.FULLY_DEDUCTIBLE, defaultDeductiblePercentage: 100, requiresReceipt: true, scheduleC_Line: '21' },
  { category: ExpenseCategory.SOFTWARE_SUBSCRIPTIONS, displayName: 'Software & Subscriptions', defaultTaxDeductibility: TaxDeductibility.FULLY_DEDUCTIBLE, defaultDeductiblePercentage: 100, requiresReceipt: true },
  { category: ExpenseCategory.TAXES, displayName: 'Taxes & Licenses', defaultTaxDeductibility: TaxDeductibility.FULLY_DEDUCTIBLE, defaultDeductiblePercentage: 100, requiresReceipt: true, scheduleC_Line: '23' },
  { category: ExpenseCategory.TELEPHONE, displayName: 'Telephone & Internet', defaultTaxDeductibility: TaxDeductibility.FULLY_DEDUCTIBLE, defaultDeductiblePercentage: 100, requiresReceipt: true },
  { category: ExpenseCategory.TRAVEL, displayName: 'Travel', defaultTaxDeductibility: TaxDeductibility.FULLY_DEDUCTIBLE, defaultDeductiblePercentage: 100, requiresReceipt: true, scheduleC_Line: '24a' },
  { category: ExpenseCategory.UTILITIES, displayName: 'Utilities', defaultTaxDeductibility: TaxDeductibility.FULLY_DEDUCTIBLE, defaultDeductiblePercentage: 100, requiresReceipt: true, scheduleC_Line: '25' },
  { category: ExpenseCategory.WAGES, displayName: 'Wages', defaultTaxDeductibility: TaxDeductibility.FULLY_DEDUCTIBLE, defaultDeductiblePercentage: 100, requiresReceipt: true, scheduleC_Line: '26' },
  { category: ExpenseCategory.COMPUTER_EQUIPMENT, displayName: 'Computer Equipment', defaultTaxDeductibility: TaxDeductibility.DEPRECIABLE, defaultDeductiblePercentage: 100, requiresReceipt: true },
  { category: ExpenseCategory.FURNITURE, displayName: 'Furniture', defaultTaxDeductibility: TaxDeductibility.DEPRECIABLE, defaultDeductiblePercentage: 100, requiresReceipt: true },
  { category: ExpenseCategory.VEHICLE, displayName: 'Vehicle', defaultTaxDeductibility: TaxDeductibility.DEPRECIABLE, defaultDeductiblePercentage: 100, requiresReceipt: true },
  { category: ExpenseCategory.OTHER, displayName: 'Other Expenses', defaultTaxDeductibility: TaxDeductibility.FULLY_DEDUCTIBLE, defaultDeductiblePercentage: 100, requiresReceipt: true, scheduleC_Line: '27a' },
  { category: ExpenseCategory.UNCATEGORIZED, displayName: 'Uncategorized', defaultTaxDeductibility: TaxDeductibility.NOT_DEDUCTIBLE, defaultDeductiblePercentage: 0, requiresReceipt: true },
];

/**
 * Get configuration for an expense category
 */
export function getExpenseCategoryConfig(category: ExpenseCategory): ExpenseCategoryConfig | undefined {
  return EXPENSE_CATEGORY_CONFIGS.find(c => c.category === category);
}

/**
 * Expense summary for reporting
 */
export interface ExpenseSummary {
  category: ExpenseCategory;
  displayName: string;
  totalAmount: Money;
  deductibleAmount: Money;
  count: number;
}

/**
 * Expense tracker for managing business expenses
 */
export class ExpenseTracker {
  private expenses: Map<string, Expense> = new Map();
  private currency: string;

  constructor(currency: string = 'USD') {
    this.currency = currency;
  }

  /**
   * Add a new expense
   */
  addExpense(
    date: Date,
    amount: number | Money,
    category: ExpenseCategory,
    description: string,
    vendor: string,
    options: Partial<Omit<Expense, 'id' | 'date' | 'amount' | 'category' | 'description' | 'vendor' | 'createdAt' | 'updatedAt'>> = {}
  ): Expense {
    const config = getExpenseCategoryConfig(category);
    const now = new Date();

    const expense: Expense = {
      id: `exp-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      date,
      amount: amount instanceof Money ? amount : new Money(amount, this.currency),
      category,
      description,
      vendor,
      paymentMethod: options.paymentMethod || PaymentMethod.CREDIT_CARD,
      receiptPath: options.receiptPath,
      notes: options.notes,
      taxDeductibility: options.taxDeductibility || config?.defaultTaxDeductibility || TaxDeductibility.FULLY_DEDUCTIBLE,
      deductiblePercentage: options.deductiblePercentage ?? config?.defaultDeductiblePercentage ?? 100,
      tags: options.tags || [],
      isReimbursable: options.isReimbursable ?? false,
      isReimbursed: options.isReimbursed ?? false,
      projectId: options.projectId,
      createdAt: now,
      updatedAt: now,
    };

    this.expenses.set(expense.id, expense);
    return expense;
  }

  /**
   * Get expense by ID
   */
  getExpense(id: string): Expense | undefined {
    return this.expenses.get(id);
  }

  /**
   * Update an expense
   */
  updateExpense(id: string, updates: Partial<Omit<Expense, 'id' | 'createdAt'>>): Expense {
    const expense = this.expenses.get(id);
    if (!expense) throw new Error(`Expense ${id} not found`);

    const updated = {
      ...expense,
      ...updates,
      updatedAt: new Date(),
    };

    this.expenses.set(id, updated);
    return updated;
  }

  /**
   * Delete an expense
   */
  deleteExpense(id: string): boolean {
    return this.expenses.delete(id);
  }

  /**
   * Get all expenses with optional filters
   */
  getExpenses(filters?: {
    category?: ExpenseCategory;
    fromDate?: Date;
    toDate?: Date;
    vendor?: string;
    tags?: string[];
    minAmount?: number;
    maxAmount?: number;
  }): Expense[] {
    let result = Array.from(this.expenses.values());

    if (filters?.category) {
      result = result.filter(e => e.category === filters.category);
    }
    if (filters?.fromDate) {
      result = result.filter(e => e.date >= filters.fromDate!);
    }
    if (filters?.toDate) {
      result = result.filter(e => e.date <= filters.toDate!);
    }
    if (filters?.vendor) {
      const vendorLower = filters.vendor.toLowerCase();
      result = result.filter(e => e.vendor.toLowerCase().includes(vendorLower));
    }
    if (filters?.tags && filters.tags.length > 0) {
      result = result.filter(e => filters.tags!.some(t => e.tags.includes(t)));
    }
    if (filters?.minAmount !== undefined) {
      result = result.filter(e => e.amount.toNumber() >= filters.minAmount!);
    }
    if (filters?.maxAmount !== undefined) {
      result = result.filter(e => e.amount.toNumber() <= filters.maxAmount!);
    }

    return result.sort((a, b) => b.date.getTime() - a.date.getTime());
  }

  /**
   * Get summary by category for a date range
   */
  getSummaryByCategory(fromDate: Date, toDate: Date): ExpenseSummary[] {
    const expenses = this.getExpenses({ fromDate, toDate });
    const summaryMap = new Map<ExpenseCategory, ExpenseSummary>();

    for (const expense of expenses) {
      let summary = summaryMap.get(expense.category);
      const config = getExpenseCategoryConfig(expense.category);

      if (!summary) {
        summary = {
          category: expense.category,
          displayName: config?.displayName || expense.category,
          totalAmount: Money.zero(this.currency),
          deductibleAmount: Money.zero(this.currency),
          count: 0,
        };
        summaryMap.set(expense.category, summary);
      }

      summary.totalAmount = summary.totalAmount.add(expense.amount);
      summary.deductibleAmount = summary.deductibleAmount.add(
        expense.amount.percentage(expense.deductiblePercentage)
      );
      summary.count++;
    }

    return Array.from(summaryMap.values()).sort((a, b) => 
      b.totalAmount.toNumber() - a.totalAmount.toNumber()
    );
  }

  /**
   * Get total expenses for a date range
   */
  getTotal(fromDate?: Date, toDate?: Date): Money {
    const expenses = this.getExpenses({ fromDate, toDate });
    return expenses.reduce(
      (sum, e) => sum.add(e.amount),
      Money.zero(this.currency)
    );
  }

  /**
   * Get total deductible amount for a date range
   */
  getTotalDeductible(fromDate?: Date, toDate?: Date): Money {
    const expenses = this.getExpenses({ fromDate, toDate });
    return expenses.reduce(
      (sum, e) => sum.add(e.amount.percentage(e.deductiblePercentage)),
      Money.zero(this.currency)
    );
  }

  /**
   * Get expenses missing receipts
   */
  getExpensesMissingReceipts(): Expense[] {
    return Array.from(this.expenses.values()).filter(e => {
      const config = getExpenseCategoryConfig(e.category);
      return config?.requiresReceipt && !e.receiptPath;
    });
  }

  /**
   * Export expenses for tax reporting
   */
  exportForTaxReporting(year: number): {
    byScheduleCLine: Map<string, Money>;
    totalDeductible: Money;
    expenses: Expense[];
  } {
    const startDate = new Date(year, 0, 1);
    const endDate = new Date(year, 11, 31, 23, 59, 59);
    const expenses = this.getExpenses({ fromDate: startDate, toDate: endDate });

    const byScheduleCLine = new Map<string, Money>();

    for (const expense of expenses) {
      const config = getExpenseCategoryConfig(expense.category);
      const line = config?.scheduleC_Line || 'Other';
      const deductible = expense.amount.percentage(expense.deductiblePercentage);

      const current = byScheduleCLine.get(line) || Money.zero(this.currency);
      byScheduleCLine.set(line, current.add(deductible));
    }

    return {
      byScheduleCLine,
      totalDeductible: this.getTotalDeductible(startDate, endDate),
      expenses,
    };
  }
}
