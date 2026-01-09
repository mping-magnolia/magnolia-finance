/**
 * Accounting Module
 * 
 * Core double-entry accounting functionality for Magnolia Finance.
 * Provides comprehensive tools for small business financial management.
 * 
 * @module tools/accounting
 */

// Original accounting modules
export * from './chart-of-accounts.js';
export * from './double-entry-engine.js';
export * from './general-ledger.js';
export * from './financial-statements.js';

// Re-export money utilities from shared
export { 
  Money, 
  sumMoney, 
  averageMoney 
} from '../shared/money.js';

// Enhanced double-entry ledger
export {
  AccountType,
  AccountCategory,
  Ledger,
  createStandardChartOfAccounts,
  type Account,
  type LedgerEntry,
  type JournalEntry,
  type TransactionSummary,
} from './ledger.js';

// Invoice management
export {
  InvoiceManager,
  calculateInvoiceTotals,
  generateInvoiceNumber,
  calculateDueDate,
  isInvoiceOverdue,
  formatInvoiceAsText,
  formatInvoiceAsHtml,
  type Invoice,
  type InvoiceLineItem,
  type InvoiceRecipient,
  type InvoiceTotals,
} from './invoice.js';

// Expense tracking
export {
  ExpenseCategory,
  TaxDeductibility,
  PaymentMethod,
  ExpenseTracker,
  getExpenseCategoryConfig,
  EXPENSE_CATEGORY_CONFIGS,
  type Expense,
  type ExpenseCategoryConfig,
  type ExpenseSummary,
} from './expense.js';

// Budget management
export {
  BudgetPeriod,
  BudgetManager,
  type Budget,
  type BudgetCategory,
  type BudgetLineItem,
  type VarianceReport,
} from './budget.js';

// Tax calculator
export {
  FilingStatus,
  TaxCalculator,
  type TaxEstimate,
  type BusinessDeductions,
  type QBIDeduction,
} from './tax-calculator.js';

// Cash flow forecasting
export {
  CashFlowType,
  RecurrencePattern,
  CashFlowForecaster,
  type ScheduledCashFlow,
  type DailyCashPosition,
  type CashFlowForecast,
  type RunwayAnalysis,
} from './cash-flow-forecast.js';

// Mileage tracking
export {
  TripPurpose,
  MileageTracker,
  type MileageEntry,
  type MileageSummary,
  type AnnualMileageReport,
} from './mileage-tracker.js';

// Bank reconciliation
export {
  ReconciliationStatus,
  BankReconciliation,
  type BankTransaction,
  type LedgerRecord,
  type ReconciliationResult,
} from './bank-reconciliation.js';
