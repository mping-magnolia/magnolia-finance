/**
 * Double-entry accounting ledger implementation
 * Follows GAAP principles for transaction recording
 */
import { Money } from '../shared/money.js';

/**
 * Account types following standard chart of accounts
 */
export enum AccountType {
  ASSET = 'ASSET',
  LIABILITY = 'LIABILITY',
  EQUITY = 'EQUITY',
  REVENUE = 'REVENUE',
  EXPENSE = 'EXPENSE',
}

/**
 * Standard account categories
 */
export enum AccountCategory {
  // Assets
  CASH = 'CASH',
  ACCOUNTS_RECEIVABLE = 'ACCOUNTS_RECEIVABLE',
  INVENTORY = 'INVENTORY',
  PREPAID_EXPENSES = 'PREPAID_EXPENSES',
  FIXED_ASSETS = 'FIXED_ASSETS',
  ACCUMULATED_DEPRECIATION = 'ACCUMULATED_DEPRECIATION',
  
  // Liabilities
  ACCOUNTS_PAYABLE = 'ACCOUNTS_PAYABLE',
  ACCRUED_EXPENSES = 'ACCRUED_EXPENSES',
  SHORT_TERM_DEBT = 'SHORT_TERM_DEBT',
  LONG_TERM_DEBT = 'LONG_TERM_DEBT',
  
  // Equity
  OWNERS_EQUITY = 'OWNERS_EQUITY',
  RETAINED_EARNINGS = 'RETAINED_EARNINGS',
  
  // Revenue
  SALES_REVENUE = 'SALES_REVENUE',
  SERVICE_REVENUE = 'SERVICE_REVENUE',
  OTHER_INCOME = 'OTHER_INCOME',
  
  // Expenses
  COST_OF_GOODS_SOLD = 'COST_OF_GOODS_SOLD',
  OPERATING_EXPENSES = 'OPERATING_EXPENSES',
  PAYROLL = 'PAYROLL',
  RENT = 'RENT',
  UTILITIES = 'UTILITIES',
  MARKETING = 'MARKETING',
  PROFESSIONAL_SERVICES = 'PROFESSIONAL_SERVICES',
  DEPRECIATION = 'DEPRECIATION',
  INTEREST_EXPENSE = 'INTEREST_EXPENSE',
  TAXES = 'TAXES',
}

/**
 * Account in the chart of accounts
 */
export interface Account {
  id: string;
  code: string;  // e.g., "1000" for Cash
  name: string;
  type: AccountType;
  category: AccountCategory;
  description?: string;
  isActive: boolean;
  parentId?: string;
}

/**
 * Individual entry in a journal entry (debit or credit)
 */
export interface LedgerEntry {
  accountId: string;
  debit: Money;
  credit: Money;
  memo?: string;
}

/**
 * Complete journal entry with balanced debits and credits
 */
export interface JournalEntry {
  id: string;
  date: Date;
  description: string;
  entries: LedgerEntry[];
  reference?: string;  // Invoice number, check number, etc.
  createdAt: Date;
  createdBy?: string;
  isPosted: boolean;
}

/**
 * Transaction summary for reporting
 */
export interface TransactionSummary {
  accountId: string;
  accountName: string;
  debits: Money;
  credits: Money;
  balance: Money;
}

/**
 * Double-entry ledger for tracking financial transactions
 */
export class Ledger {
  private accounts: Map<string, Account> = new Map();
  private journalEntries: JournalEntry[] = [];
  private currencyCode: string;

  constructor(currencyCode: string = 'USD') {
    this.currencyCode = currencyCode;
  }

  /**
   * Add an account to the chart of accounts
   */
  addAccount(account: Account): void {
    if (this.accounts.has(account.id)) {
      throw new Error(`Account ${account.id} already exists`);
    }
    this.accounts.set(account.id, account);
  }

  /**
   * Get an account by ID
   */
  getAccount(id: string): Account | undefined {
    return this.accounts.get(id);
  }

  /**
   * Get all accounts of a specific type
   */
  getAccountsByType(type: AccountType): Account[] {
    return Array.from(this.accounts.values()).filter(a => a.type === type);
  }

  /**
   * Create and validate a journal entry
   * Ensures debits equal credits (double-entry principle)
   */
  createJournalEntry(
    date: Date,
    description: string,
    entries: (Omit<LedgerEntry, 'debit' | 'credit'> & { debit?: number; credit?: number })[],
    reference?: string
  ): JournalEntry {
    // Convert to proper LedgerEntry format
    const ledgerEntries: LedgerEntry[] = entries.map(e => ({
      accountId: e.accountId,
      debit: new Money(e.debit || 0, this.currencyCode),
      credit: new Money(e.credit || 0, this.currencyCode),
      memo: e.memo,
    }));

    // Validate: debits must equal credits
    const totalDebits = ledgerEntries.reduce(
      (sum, e) => sum.add(e.debit),
      Money.zero(this.currencyCode)
    );
    const totalCredits = ledgerEntries.reduce(
      (sum, e) => sum.add(e.credit),
      Money.zero(this.currencyCode)
    );

    if (!totalDebits.equals(totalCredits)) {
      throw new Error(
        `Journal entry is not balanced: Debits ${totalDebits.format()} != Credits ${totalCredits.format()}`
      );
    }

    // Validate: all accounts exist
    for (const entry of ledgerEntries) {
      if (!this.accounts.has(entry.accountId)) {
        throw new Error(`Account ${entry.accountId} does not exist`);
      }
    }

    const journalEntry: JournalEntry = {
      id: this.generateId(),
      date,
      description,
      entries: ledgerEntries,
      reference,
      createdAt: new Date(),
      isPosted: false,
    };

    return journalEntry;
  }

  /**
   * Post a journal entry to the ledger
   */
  postJournalEntry(entry: JournalEntry): void {
    if (entry.isPosted) {
      throw new Error(`Journal entry ${entry.id} is already posted`);
    }
    entry.isPosted = true;
    this.journalEntries.push(entry);
  }

  /**
   * Get account balance as of a specific date
   */
  getAccountBalance(accountId: string, asOfDate?: Date): Money {
    const account = this.accounts.get(accountId);
    if (!account) {
      throw new Error(`Account ${accountId} not found`);
    }

    let balance = Money.zero(this.currencyCode);
    const cutoffDate = asOfDate || new Date();

    for (const entry of this.journalEntries) {
      if (!entry.isPosted || entry.date > cutoffDate) continue;

      for (const line of entry.entries) {
        if (line.accountId !== accountId) continue;

        // Normal balance depends on account type
        // Assets & Expenses: Debits increase, Credits decrease
        // Liabilities, Equity & Revenue: Credits increase, Debits decrease
        if (account.type === AccountType.ASSET || account.type === AccountType.EXPENSE) {
          balance = balance.add(line.debit).subtract(line.credit);
        } else {
          balance = balance.add(line.credit).subtract(line.debit);
        }
      }
    }

    return balance;
  }

  /**
   * Get trial balance - summary of all account balances
   */
  getTrialBalance(asOfDate?: Date): TransactionSummary[] {
    const summaries: TransactionSummary[] = [];

    for (const account of this.accounts.values()) {
      if (!account.isActive) continue;

      let totalDebits = Money.zero(this.currencyCode);
      let totalCredits = Money.zero(this.currencyCode);
      const cutoffDate = asOfDate || new Date();

      for (const entry of this.journalEntries) {
        if (!entry.isPosted || entry.date > cutoffDate) continue;

        for (const line of entry.entries) {
          if (line.accountId !== account.id) continue;
          totalDebits = totalDebits.add(line.debit);
          totalCredits = totalCredits.add(line.credit);
        }
      }

      if (!totalDebits.isZero() || !totalCredits.isZero()) {
        summaries.push({
          accountId: account.id,
          accountName: account.name,
          debits: totalDebits,
          credits: totalCredits,
          balance: this.getAccountBalance(account.id, asOfDate),
        });
      }
    }

    return summaries;
  }

  /**
   * Generate income statement for a period
   */
  getIncomeStatement(startDate: Date, endDate: Date): {
    revenue: TransactionSummary[];
    expenses: TransactionSummary[];
    totalRevenue: Money;
    totalExpenses: Money;
    netIncome: Money;
  } {
    const revenue: TransactionSummary[] = [];
    const expenses: TransactionSummary[] = [];
    let totalRevenue = Money.zero(this.currencyCode);
    let totalExpenses = Money.zero(this.currencyCode);

    for (const account of this.accounts.values()) {
      if (account.type !== AccountType.REVENUE && account.type !== AccountType.EXPENSE) continue;

      let periodBalance = Money.zero(this.currencyCode);

      for (const entry of this.journalEntries) {
        if (!entry.isPosted || entry.date < startDate || entry.date > endDate) continue;

        for (const line of entry.entries) {
          if (line.accountId !== account.id) continue;

          if (account.type === AccountType.REVENUE) {
            periodBalance = periodBalance.add(line.credit).subtract(line.debit);
          } else {
            periodBalance = periodBalance.add(line.debit).subtract(line.credit);
          }
        }
      }

      if (!periodBalance.isZero()) {
        const summary: TransactionSummary = {
          accountId: account.id,
          accountName: account.name,
          debits: Money.zero(this.currencyCode),
          credits: Money.zero(this.currencyCode),
          balance: periodBalance,
        };

        if (account.type === AccountType.REVENUE) {
          revenue.push(summary);
          totalRevenue = totalRevenue.add(periodBalance);
        } else {
          expenses.push(summary);
          totalExpenses = totalExpenses.add(periodBalance);
        }
      }
    }

    return {
      revenue,
      expenses,
      totalRevenue,
      totalExpenses,
      netIncome: totalRevenue.subtract(totalExpenses),
    };
  }

  /**
   * Generate balance sheet as of a date
   */
  getBalanceSheet(asOfDate?: Date): {
    assets: TransactionSummary[];
    liabilities: TransactionSummary[];
    equity: TransactionSummary[];
    totalAssets: Money;
    totalLiabilities: Money;
    totalEquity: Money;
  } {
    const assets: TransactionSummary[] = [];
    const liabilities: TransactionSummary[] = [];
    const equity: TransactionSummary[] = [];
    let totalAssets = Money.zero(this.currencyCode);
    let totalLiabilities = Money.zero(this.currencyCode);
    let totalEquity = Money.zero(this.currencyCode);

    for (const account of this.accounts.values()) {
      if (
        account.type !== AccountType.ASSET &&
        account.type !== AccountType.LIABILITY &&
        account.type !== AccountType.EQUITY
      )
        continue;

      const balance = this.getAccountBalance(account.id, asOfDate);
      if (balance.isZero()) continue;

      const summary: TransactionSummary = {
        accountId: account.id,
        accountName: account.name,
        debits: Money.zero(this.currencyCode),
        credits: Money.zero(this.currencyCode),
        balance,
      };

      switch (account.type) {
        case AccountType.ASSET:
          assets.push(summary);
          totalAssets = totalAssets.add(balance);
          break;
        case AccountType.LIABILITY:
          liabilities.push(summary);
          totalLiabilities = totalLiabilities.add(balance);
          break;
        case AccountType.EQUITY:
          equity.push(summary);
          totalEquity = totalEquity.add(balance);
          break;
      }
    }

    return {
      assets,
      liabilities,
      equity,
      totalAssets,
      totalLiabilities,
      totalEquity,
    };
  }

  /**
   * Get all journal entries for a date range
   */
  getJournalEntries(startDate?: Date, endDate?: Date): JournalEntry[] {
    return this.journalEntries.filter(e => {
      if (startDate && e.date < startDate) return false;
      if (endDate && e.date > endDate) return false;
      return true;
    });
  }

  /**
   * Export chart of accounts
   */
  getChartOfAccounts(): Account[] {
    return Array.from(this.accounts.values()).sort((a, b) => a.code.localeCompare(b.code));
  }

  private generateId(): string {
    return `JE-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }
}

/**
 * Create a standard chart of accounts for a small business
 */
export function createStandardChartOfAccounts(ledger: Ledger): void {
  const accounts: Omit<Account, 'id'>[] = [
    // Assets (1000-1999)
    { code: '1000', name: 'Cash', type: AccountType.ASSET, category: AccountCategory.CASH, isActive: true },
    { code: '1010', name: 'Checking Account', type: AccountType.ASSET, category: AccountCategory.CASH, isActive: true },
    { code: '1020', name: 'Savings Account', type: AccountType.ASSET, category: AccountCategory.CASH, isActive: true },
    { code: '1100', name: 'Accounts Receivable', type: AccountType.ASSET, category: AccountCategory.ACCOUNTS_RECEIVABLE, isActive: true },
    { code: '1200', name: 'Prepaid Expenses', type: AccountType.ASSET, category: AccountCategory.PREPAID_EXPENSES, isActive: true },
    { code: '1500', name: 'Equipment', type: AccountType.ASSET, category: AccountCategory.FIXED_ASSETS, isActive: true },
    { code: '1510', name: 'Accumulated Depreciation', type: AccountType.ASSET, category: AccountCategory.ACCUMULATED_DEPRECIATION, isActive: true },

    // Liabilities (2000-2999)
    { code: '2000', name: 'Accounts Payable', type: AccountType.LIABILITY, category: AccountCategory.ACCOUNTS_PAYABLE, isActive: true },
    { code: '2100', name: 'Accrued Expenses', type: AccountType.LIABILITY, category: AccountCategory.ACCRUED_EXPENSES, isActive: true },
    { code: '2200', name: 'Credit Card Payable', type: AccountType.LIABILITY, category: AccountCategory.SHORT_TERM_DEBT, isActive: true },
    { code: '2500', name: 'Long-Term Debt', type: AccountType.LIABILITY, category: AccountCategory.LONG_TERM_DEBT, isActive: true },

    // Equity (3000-3999)
    { code: '3000', name: "Owner's Equity", type: AccountType.EQUITY, category: AccountCategory.OWNERS_EQUITY, isActive: true },
    { code: '3100', name: 'Retained Earnings', type: AccountType.EQUITY, category: AccountCategory.RETAINED_EARNINGS, isActive: true },

    // Revenue (4000-4999)
    { code: '4000', name: 'Service Revenue', type: AccountType.REVENUE, category: AccountCategory.SERVICE_REVENUE, isActive: true },
    { code: '4100', name: 'Product Sales', type: AccountType.REVENUE, category: AccountCategory.SALES_REVENUE, isActive: true },
    { code: '4900', name: 'Other Income', type: AccountType.REVENUE, category: AccountCategory.OTHER_INCOME, isActive: true },

    // Expenses (5000-9999)
    { code: '5000', name: 'Cost of Goods Sold', type: AccountType.EXPENSE, category: AccountCategory.COST_OF_GOODS_SOLD, isActive: true },
    { code: '6000', name: 'Payroll Expense', type: AccountType.EXPENSE, category: AccountCategory.PAYROLL, isActive: true },
    { code: '6100', name: 'Rent Expense', type: AccountType.EXPENSE, category: AccountCategory.RENT, isActive: true },
    { code: '6200', name: 'Utilities', type: AccountType.EXPENSE, category: AccountCategory.UTILITIES, isActive: true },
    { code: '6300', name: 'Marketing & Advertising', type: AccountType.EXPENSE, category: AccountCategory.MARKETING, isActive: true },
    { code: '6400', name: 'Professional Services', type: AccountType.EXPENSE, category: AccountCategory.PROFESSIONAL_SERVICES, isActive: true },
    { code: '6500', name: 'Office Supplies', type: AccountType.EXPENSE, category: AccountCategory.OPERATING_EXPENSES, isActive: true },
    { code: '6600', name: 'Software & Subscriptions', type: AccountType.EXPENSE, category: AccountCategory.OPERATING_EXPENSES, isActive: true },
    { code: '7000', name: 'Depreciation Expense', type: AccountType.EXPENSE, category: AccountCategory.DEPRECIATION, isActive: true },
    { code: '8000', name: 'Interest Expense', type: AccountType.EXPENSE, category: AccountCategory.INTEREST_EXPENSE, isActive: true },
    { code: '9000', name: 'Income Tax Expense', type: AccountType.EXPENSE, category: AccountCategory.TAXES, isActive: true },
  ];

  for (const account of accounts) {
    ledger.addAccount({
      ...account,
      id: account.code,
    });
  }
}
