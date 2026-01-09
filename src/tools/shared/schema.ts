/**
 * Database Schema Definitions
 * 
 * Core schema for the Magnolia Finance accounting system.
 * Uses double-entry bookkeeping with full audit trail.
 * 
 * @module tools/shared/schema
 */

import { DatabaseManager } from './database.js';

/**
 * Account Types following GAAP standards
 */
export enum AccountType {
  ASSET = 'ASSET',
  LIABILITY = 'LIABILITY',
  EQUITY = 'EQUITY',
  REVENUE = 'REVENUE',
  EXPENSE = 'EXPENSE',
}

/**
 * Normal balance for account types (Debit or Credit)
 */
export const NORMAL_BALANCE: Record<AccountType, 'DEBIT' | 'CREDIT'> = {
  [AccountType.ASSET]: 'DEBIT',
  [AccountType.LIABILITY]: 'CREDIT',
  [AccountType.EQUITY]: 'CREDIT',
  [AccountType.REVENUE]: 'CREDIT',
  [AccountType.EXPENSE]: 'DEBIT',
};

/**
 * Schema migrations - each migration should be idempotent
 */
export const MIGRATIONS: Array<{
  version: number;
  name: string;
  sql: string;
}> = [
  {
    version: 1,
    name: 'initial_schema',
    sql: `
      -- Chart of Accounts
      CREATE TABLE IF NOT EXISTS accounts (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        code TEXT NOT NULL UNIQUE,
        name TEXT NOT NULL,
        type TEXT NOT NULL CHECK (type IN ('ASSET', 'LIABILITY', 'EQUITY', 'REVENUE', 'EXPENSE')),
        parent_id INTEGER REFERENCES accounts(id),
        description TEXT,
        is_active INTEGER NOT NULL DEFAULT 1,
        created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
      );

      -- Account balance cache (for performance)
      CREATE TABLE IF NOT EXISTS account_balances (
        account_id INTEGER PRIMARY KEY REFERENCES accounts(id),
        balance_cents INTEGER NOT NULL DEFAULT 0,
        currency TEXT NOT NULL DEFAULT 'USD',
        last_updated TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
      );

      -- Journal Entries (immutable - corrections via reversing entries)
      CREATE TABLE IF NOT EXISTS journal_entries (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        entry_date TEXT NOT NULL,
        description TEXT NOT NULL,
        reference TEXT,
        source TEXT,
        is_posted INTEGER NOT NULL DEFAULT 0,
        is_reversed INTEGER NOT NULL DEFAULT 0,
        reversed_by_id INTEGER REFERENCES journal_entries(id),
        created_by TEXT,
        created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
      );

      -- Journal Entry Lines (debits and credits)
      CREATE TABLE IF NOT EXISTS journal_lines (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        entry_id INTEGER NOT NULL REFERENCES journal_entries(id) ON DELETE CASCADE,
        account_id INTEGER NOT NULL REFERENCES accounts(id),
        debit_cents INTEGER NOT NULL DEFAULT 0,
        credit_cents INTEGER NOT NULL DEFAULT 0,
        memo TEXT,
        CHECK (debit_cents >= 0 AND credit_cents >= 0),
        CHECK (NOT (debit_cents > 0 AND credit_cents > 0))
      );

      -- Audit Trail (immutable log of all changes)
      CREATE TABLE IF NOT EXISTS audit_log (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        table_name TEXT NOT NULL,
        record_id INTEGER NOT NULL,
        action TEXT NOT NULL CHECK (action IN ('INSERT', 'UPDATE', 'DELETE')),
        old_value TEXT,
        new_value TEXT,
        user_id TEXT,
        timestamp TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
      );

      -- Indexes for performance
      CREATE INDEX IF NOT EXISTS idx_accounts_type ON accounts(type);
      CREATE INDEX IF NOT EXISTS idx_accounts_parent ON accounts(parent_id);
      CREATE INDEX IF NOT EXISTS idx_journal_entries_date ON journal_entries(entry_date);
      CREATE INDEX IF NOT EXISTS idx_journal_entries_posted ON journal_entries(is_posted);
      CREATE INDEX IF NOT EXISTS idx_journal_lines_entry ON journal_lines(entry_id);
      CREATE INDEX IF NOT EXISTS idx_journal_lines_account ON journal_lines(account_id);
      CREATE INDEX IF NOT EXISTS idx_audit_log_table ON audit_log(table_name, record_id);
    `,
  },
  {
    version: 2,
    name: 'invoicing_schema',
    sql: `
      -- Customers
      CREATE TABLE IF NOT EXISTS customers (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        email TEXT,
        phone TEXT,
        address_line1 TEXT,
        address_line2 TEXT,
        city TEXT,
        state TEXT,
        postal_code TEXT,
        country TEXT DEFAULT 'USA',
        payment_terms_days INTEGER DEFAULT 30,
        notes TEXT,
        is_active INTEGER NOT NULL DEFAULT 1,
        created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
      );

      -- Invoices
      CREATE TABLE IF NOT EXISTS invoices (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        invoice_number TEXT NOT NULL UNIQUE,
        customer_id INTEGER NOT NULL REFERENCES customers(id),
        invoice_date TEXT NOT NULL,
        due_date TEXT NOT NULL,
        status TEXT NOT NULL DEFAULT 'DRAFT' CHECK (status IN ('DRAFT', 'SENT', 'PAID', 'PARTIAL', 'OVERDUE', 'VOID')),
        subtotal_cents INTEGER NOT NULL DEFAULT 0,
        tax_cents INTEGER NOT NULL DEFAULT 0,
        total_cents INTEGER NOT NULL DEFAULT 0,
        amount_paid_cents INTEGER NOT NULL DEFAULT 0,
        currency TEXT NOT NULL DEFAULT 'USD',
        notes TEXT,
        terms TEXT,
        journal_entry_id INTEGER REFERENCES journal_entries(id),
        created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
      );

      -- Invoice Line Items
      CREATE TABLE IF NOT EXISTS invoice_lines (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        invoice_id INTEGER NOT NULL REFERENCES invoices(id) ON DELETE CASCADE,
        description TEXT NOT NULL,
        quantity REAL NOT NULL DEFAULT 1,
        unit_price_cents INTEGER NOT NULL,
        amount_cents INTEGER NOT NULL,
        account_id INTEGER REFERENCES accounts(id),
        sort_order INTEGER DEFAULT 0
      );

      -- Payments received
      CREATE TABLE IF NOT EXISTS payments (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        invoice_id INTEGER NOT NULL REFERENCES invoices(id),
        payment_date TEXT NOT NULL,
        amount_cents INTEGER NOT NULL,
        currency TEXT NOT NULL DEFAULT 'USD',
        payment_method TEXT,
        reference TEXT,
        notes TEXT,
        journal_entry_id INTEGER REFERENCES journal_entries(id),
        created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
      );

      -- Indexes
      CREATE INDEX IF NOT EXISTS idx_customers_name ON customers(name);
      CREATE INDEX IF NOT EXISTS idx_invoices_customer ON invoices(customer_id);
      CREATE INDEX IF NOT EXISTS idx_invoices_status ON invoices(status);
      CREATE INDEX IF NOT EXISTS idx_invoices_date ON invoices(invoice_date);
      CREATE INDEX IF NOT EXISTS idx_invoice_lines_invoice ON invoice_lines(invoice_id);
      CREATE INDEX IF NOT EXISTS idx_payments_invoice ON payments(invoice_id);
    `,
  },
  {
    version: 3,
    name: 'expenses_schema',
    sql: `
      -- Vendors
      CREATE TABLE IF NOT EXISTS vendors (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        email TEXT,
        phone TEXT,
        address_line1 TEXT,
        address_line2 TEXT,
        city TEXT,
        state TEXT,
        postal_code TEXT,
        country TEXT DEFAULT 'USA',
        payment_terms_days INTEGER DEFAULT 30,
        default_expense_account_id INTEGER REFERENCES accounts(id),
        notes TEXT,
        is_active INTEGER NOT NULL DEFAULT 1,
        created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
      );

      -- Expense Categories
      CREATE TABLE IF NOT EXISTS expense_categories (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL UNIQUE,
        parent_id INTEGER REFERENCES expense_categories(id),
        account_id INTEGER REFERENCES accounts(id),
        is_tax_deductible INTEGER NOT NULL DEFAULT 0,
        description TEXT,
        is_active INTEGER NOT NULL DEFAULT 1
      );

      -- Expenses (Bills / Receipts)
      CREATE TABLE IF NOT EXISTS expenses (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        vendor_id INTEGER REFERENCES vendors(id),
        expense_date TEXT NOT NULL,
        due_date TEXT,
        category_id INTEGER REFERENCES expense_categories(id),
        description TEXT NOT NULL,
        amount_cents INTEGER NOT NULL,
        tax_cents INTEGER NOT NULL DEFAULT 0,
        total_cents INTEGER NOT NULL,
        currency TEXT NOT NULL DEFAULT 'USD',
        payment_status TEXT NOT NULL DEFAULT 'UNPAID' CHECK (payment_status IN ('UNPAID', 'PAID', 'PARTIAL')),
        receipt_path TEXT,
        notes TEXT,
        journal_entry_id INTEGER REFERENCES journal_entries(id),
        created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
      );

      -- Indexes
      CREATE INDEX IF NOT EXISTS idx_vendors_name ON vendors(name);
      CREATE INDEX IF NOT EXISTS idx_expenses_vendor ON expenses(vendor_id);
      CREATE INDEX IF NOT EXISTS idx_expenses_category ON expenses(category_id);
      CREATE INDEX IF NOT EXISTS idx_expenses_date ON expenses(expense_date);
      CREATE INDEX IF NOT EXISTS idx_expenses_status ON expenses(payment_status);
    `,
  },
  {
    version: 4,
    name: 'banking_schema',
    sql: `
      -- Bank Accounts (linked to chart of accounts)
      CREATE TABLE IF NOT EXISTS bank_accounts (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        account_id INTEGER NOT NULL REFERENCES accounts(id),
        bank_name TEXT NOT NULL,
        account_name TEXT,
        account_number_last4 TEXT,
        routing_number_last4 TEXT,
        account_type TEXT CHECK (account_type IN ('CHECKING', 'SAVINGS', 'CREDIT_CARD', 'MONEY_MARKET')),
        is_active INTEGER NOT NULL DEFAULT 1,
        created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
      );

      -- Imported Bank Transactions
      CREATE TABLE IF NOT EXISTS bank_transactions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        bank_account_id INTEGER NOT NULL REFERENCES bank_accounts(id),
        transaction_date TEXT NOT NULL,
        post_date TEXT,
        description TEXT NOT NULL,
        amount_cents INTEGER NOT NULL,
        currency TEXT NOT NULL DEFAULT 'USD',
        transaction_type TEXT,
        reference TEXT,
        fit_id TEXT,
        is_reconciled INTEGER NOT NULL DEFAULT 0,
        journal_entry_id INTEGER REFERENCES journal_entries(id),
        matched_expense_id INTEGER REFERENCES expenses(id),
        matched_payment_id INTEGER REFERENCES payments(id),
        category_id INTEGER REFERENCES expense_categories(id),
        notes TEXT,
        import_batch_id TEXT,
        imported_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
      );

      -- Categorization Rules
      CREATE TABLE IF NOT EXISTS categorization_rules (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        pattern TEXT NOT NULL,
        pattern_type TEXT NOT NULL DEFAULT 'CONTAINS' CHECK (pattern_type IN ('CONTAINS', 'STARTS_WITH', 'ENDS_WITH', 'REGEX')),
        category_id INTEGER REFERENCES expense_categories(id),
        account_id INTEGER REFERENCES accounts(id),
        priority INTEGER NOT NULL DEFAULT 0,
        is_active INTEGER NOT NULL DEFAULT 1,
        created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
      );

      -- Reconciliation Sessions
      CREATE TABLE IF NOT EXISTS reconciliations (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        bank_account_id INTEGER NOT NULL REFERENCES bank_accounts(id),
        statement_date TEXT NOT NULL,
        statement_balance_cents INTEGER NOT NULL,
        reconciled_balance_cents INTEGER,
        difference_cents INTEGER,
        status TEXT NOT NULL DEFAULT 'IN_PROGRESS' CHECK (status IN ('IN_PROGRESS', 'COMPLETED', 'ABANDONED')),
        completed_at TEXT,
        created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
      );

      -- Indexes
      CREATE INDEX IF NOT EXISTS idx_bank_transactions_account ON bank_transactions(bank_account_id);
      CREATE INDEX IF NOT EXISTS idx_bank_transactions_date ON bank_transactions(transaction_date);
      CREATE INDEX IF NOT EXISTS idx_bank_transactions_reconciled ON bank_transactions(is_reconciled);
      CREATE UNIQUE INDEX IF NOT EXISTS idx_bank_transactions_fit ON bank_transactions(bank_account_id, fit_id) WHERE fit_id IS NOT NULL;
    `,
  },
];

/**
 * Run all pending migrations
 */
export function runMigrations(db: DatabaseManager): void {
  const currentVersion = db.getCurrentVersion();
  
  for (const migration of MIGRATIONS) {
    if (migration.version > currentVersion) {
      console.log(`Running migration ${migration.version}: ${migration.name}`);
      db.runMigration(migration.version, migration.name, migration.sql);
    }
  }
}

/**
 * Get GAAP-compliant Chart of Accounts template for a small business
 */
export const SMALL_BUSINESS_CHART_OF_ACCOUNTS = [
  // Assets (1000-1999)
  { code: '1000', name: 'Assets', type: AccountType.ASSET, parent: null },
  { code: '1010', name: 'Cash and Bank Accounts', type: AccountType.ASSET, parent: '1000' },
  { code: '1011', name: 'Checking Account', type: AccountType.ASSET, parent: '1010' },
  { code: '1012', name: 'Savings Account', type: AccountType.ASSET, parent: '1010' },
  { code: '1013', name: 'Petty Cash', type: AccountType.ASSET, parent: '1010' },
  { code: '1100', name: 'Accounts Receivable', type: AccountType.ASSET, parent: '1000' },
  { code: '1200', name: 'Prepaid Expenses', type: AccountType.ASSET, parent: '1000' },
  { code: '1500', name: 'Fixed Assets', type: AccountType.ASSET, parent: '1000' },
  { code: '1510', name: 'Computer Equipment', type: AccountType.ASSET, parent: '1500' },
  { code: '1520', name: 'Office Equipment', type: AccountType.ASSET, parent: '1500' },
  { code: '1590', name: 'Accumulated Depreciation', type: AccountType.ASSET, parent: '1500' },

  // Liabilities (2000-2999)
  { code: '2000', name: 'Liabilities', type: AccountType.LIABILITY, parent: null },
  { code: '2010', name: 'Accounts Payable', type: AccountType.LIABILITY, parent: '2000' },
  { code: '2100', name: 'Credit Cards Payable', type: AccountType.LIABILITY, parent: '2000' },
  { code: '2200', name: 'Accrued Expenses', type: AccountType.LIABILITY, parent: '2000' },
  { code: '2300', name: 'Payroll Liabilities', type: AccountType.LIABILITY, parent: '2000' },
  { code: '2310', name: 'Federal Income Tax Payable', type: AccountType.LIABILITY, parent: '2300' },
  { code: '2320', name: 'Social Security Payable', type: AccountType.LIABILITY, parent: '2300' },
  { code: '2330', name: 'Medicare Payable', type: AccountType.LIABILITY, parent: '2300' },
  { code: '2500', name: 'Long-term Liabilities', type: AccountType.LIABILITY, parent: '2000' },
  { code: '2510', name: 'Notes Payable', type: AccountType.LIABILITY, parent: '2500' },

  // Equity (3000-3999)
  { code: '3000', name: 'Equity', type: AccountType.EQUITY, parent: null },
  { code: '3010', name: 'Owner\'s Capital', type: AccountType.EQUITY, parent: '3000' },
  { code: '3020', name: 'Owner\'s Draws', type: AccountType.EQUITY, parent: '3000' },
  { code: '3100', name: 'Retained Earnings', type: AccountType.EQUITY, parent: '3000' },

  // Revenue (4000-4999)
  { code: '4000', name: 'Revenue', type: AccountType.REVENUE, parent: null },
  { code: '4010', name: 'Service Revenue', type: AccountType.REVENUE, parent: '4000' },
  { code: '4020', name: 'Product Sales', type: AccountType.REVENUE, parent: '4000' },
  { code: '4030', name: 'Consulting Revenue', type: AccountType.REVENUE, parent: '4000' },
  { code: '4100', name: 'Other Income', type: AccountType.REVENUE, parent: '4000' },
  { code: '4110', name: 'Interest Income', type: AccountType.REVENUE, parent: '4100' },

  // Expenses (5000-5999)
  { code: '5000', name: 'Expenses', type: AccountType.EXPENSE, parent: null },
  { code: '5010', name: 'Cost of Goods Sold', type: AccountType.EXPENSE, parent: '5000' },
  { code: '5100', name: 'Payroll Expenses', type: AccountType.EXPENSE, parent: '5000' },
  { code: '5110', name: 'Salaries and Wages', type: AccountType.EXPENSE, parent: '5100' },
  { code: '5120', name: 'Payroll Taxes', type: AccountType.EXPENSE, parent: '5100' },
  { code: '5130', name: 'Employee Benefits', type: AccountType.EXPENSE, parent: '5100' },
  { code: '5200', name: 'Rent Expense', type: AccountType.EXPENSE, parent: '5000' },
  { code: '5210', name: 'Utilities', type: AccountType.EXPENSE, parent: '5000' },
  { code: '5300', name: 'Office Supplies', type: AccountType.EXPENSE, parent: '5000' },
  { code: '5310', name: 'Software & Subscriptions', type: AccountType.EXPENSE, parent: '5000' },
  { code: '5400', name: 'Professional Services', type: AccountType.EXPENSE, parent: '5000' },
  { code: '5410', name: 'Legal & Accounting', type: AccountType.EXPENSE, parent: '5400' },
  { code: '5420', name: 'Consulting Fees', type: AccountType.EXPENSE, parent: '5400' },
  { code: '5500', name: 'Marketing & Advertising', type: AccountType.EXPENSE, parent: '5000' },
  { code: '5600', name: 'Travel & Entertainment', type: AccountType.EXPENSE, parent: '5000' },
  { code: '5610', name: 'Travel', type: AccountType.EXPENSE, parent: '5600' },
  { code: '5620', name: 'Meals & Entertainment', type: AccountType.EXPENSE, parent: '5600' },
  { code: '5700', name: 'Insurance', type: AccountType.EXPENSE, parent: '5000' },
  { code: '5800', name: 'Depreciation Expense', type: AccountType.EXPENSE, parent: '5000' },
  { code: '5900', name: 'Bank Fees & Charges', type: AccountType.EXPENSE, parent: '5000' },
  { code: '5990', name: 'Miscellaneous Expense', type: AccountType.EXPENSE, parent: '5000' },
];

export default { MIGRATIONS, runMigrations, SMALL_BUSINESS_CHART_OF_ACCOUNTS };
