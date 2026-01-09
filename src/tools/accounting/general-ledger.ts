/**
 * General Ledger Module
 * 
 * Provides trial balance, account ledgers, and posting summaries.
 * The general ledger is the central record of all accounting transactions.
 * 
 * @module tools/accounting/general-ledger
 */

import { DatabaseManager, getDatabase } from '../shared/database.js';
import { runMigrations, AccountType, NORMAL_BALANCE } from '../shared/schema.js';
import { Money, Currency, sumMoney } from '../shared/money.js';
import { ChartOfAccounts, Account, AccountWithBalance } from './chart-of-accounts.js';

export interface TrialBalanceRow {
  account: Account;
  debitBalance: Money;
  creditBalance: Money;
}

export interface TrialBalance {
  asOfDate: Date;
  rows: TrialBalanceRow[];
  totalDebits: Money;
  totalCredits: Money;
  isBalanced: boolean;
}

export interface LedgerEntry {
  date: Date;
  description: string;
  reference: string | null;
  debit: Money;
  credit: Money;
  balance: Money;
  journalEntryId: number;
}

export interface AccountLedger {
  account: Account;
  startDate: Date;
  endDate: Date;
  openingBalance: Money;
  entries: LedgerEntry[];
  closingBalance: Money;
}

/**
 * General Ledger Manager
 * 
 * Provides views into the accounting data including trial balance,
 * account ledgers, and balance summaries.
 */
export class GeneralLedger {
  private db: DatabaseManager;
  private chartOfAccounts: ChartOfAccounts;
  private currency: Currency;

  constructor(db?: DatabaseManager, currency: Currency = 'USD') {
    this.db = db || getDatabase();
    this.currency = currency;
    runMigrations(this.db);
    this.chartOfAccounts = new ChartOfAccounts(this.db);
  }

  /**
   * Generate trial balance as of a specific date
   */
  getTrialBalance(asOfDate: Date = new Date()): TrialBalance {
    const accounts = this.chartOfAccounts.getAllAccounts();
    const rows: TrialBalanceRow[] = [];
    let totalDebits = Money.zero(this.currency);
    let totalCredits = Money.zero(this.currency);

    for (const account of accounts) {
      // Get account balance from posted entries up to asOfDate
      const balance = this.getAccountBalance(account.id, asOfDate);
      
      if (balance.isZero()) {
        continue; // Skip zero-balance accounts
      }

      const normalBalance = NORMAL_BALANCE[account.type];
      let debitBalance = Money.zero(this.currency);
      let creditBalance = Money.zero(this.currency);

      if (normalBalance === 'DEBIT') {
        if (balance.isPositive()) {
          debitBalance = balance;
        } else {
          creditBalance = balance.abs();
        }
      } else {
        if (balance.isPositive()) {
          creditBalance = balance;
        } else {
          debitBalance = balance.abs();
        }
      }

      rows.push({ account, debitBalance, creditBalance });
      totalDebits = totalDebits.add(debitBalance);
      totalCredits = totalCredits.add(creditBalance);
    }

    // Sort by account code
    rows.sort((a, b) => a.account.code.localeCompare(b.account.code));

    return {
      asOfDate,
      rows,
      totalDebits,
      totalCredits,
      isBalanced: totalDebits.equals(totalCredits),
    };
  }

  /**
   * Get account balance as of a specific date
   */
  getAccountBalance(accountId: number, asOfDate: Date = new Date()): Money {
    const result = this.db.prepare(`
      SELECT 
        COALESCE(SUM(jl.debit_cents), 0) as total_debits,
        COALESCE(SUM(jl.credit_cents), 0) as total_credits
      FROM journal_lines jl
      JOIN journal_entries je ON jl.entry_id = je.id
      WHERE jl.account_id = ?
        AND je.is_posted = 1
        AND je.entry_date <= ?
    `).get(accountId, asOfDate.toISOString().split('T')[0]) as any;

    const account = this.chartOfAccounts.getAccountById(accountId);
    if (!account) {
      throw new Error(`Account ${accountId} not found`);
    }

    const normalBalance = NORMAL_BALANCE[account.type];
    const totalDebits = result?.total_debits || 0;
    const totalCredits = result?.total_credits || 0;

    // Calculate balance based on normal balance type
    let balanceCents: number;
    if (normalBalance === 'DEBIT') {
      balanceCents = totalDebits - totalCredits;
    } else {
      balanceCents = totalCredits - totalDebits;
    }

    return Money.fromCents(balanceCents, this.currency);
  }

  /**
   * Get detailed ledger for an account
   */
  getAccountLedger(accountId: number, startDate: Date, endDate: Date): AccountLedger {
    const account = this.chartOfAccounts.getAccountById(accountId);
    if (!account) {
      throw new Error(`Account ${accountId} not found`);
    }

    // Get opening balance (all entries before startDate)
    const dayBeforeStart = new Date(startDate);
    dayBeforeStart.setDate(dayBeforeStart.getDate() - 1);
    const openingBalance = this.getAccountBalance(accountId, dayBeforeStart);

    // Get entries in date range
    const rows = this.db.prepare(`
      SELECT 
        je.entry_date,
        je.description,
        je.reference,
        je.id as journal_entry_id,
        jl.debit_cents,
        jl.credit_cents
      FROM journal_lines jl
      JOIN journal_entries je ON jl.entry_id = je.id
      WHERE jl.account_id = ?
        AND je.is_posted = 1
        AND je.entry_date BETWEEN ? AND ?
      ORDER BY je.entry_date, je.id
    `).all(
      accountId,
      startDate.toISOString().split('T')[0],
      endDate.toISOString().split('T')[0]
    ) as any[];

    const normalBalance = NORMAL_BALANCE[account.type];
    let runningBalance = openingBalance;
    const entries: LedgerEntry[] = [];

    for (const row of rows) {
      const debit = Money.fromCents(row.debit_cents, this.currency);
      const credit = Money.fromCents(row.credit_cents, this.currency);

      // Update running balance
      if (normalBalance === 'DEBIT') {
        runningBalance = runningBalance.add(debit).subtract(credit);
      } else {
        runningBalance = runningBalance.add(credit).subtract(debit);
      }

      entries.push({
        date: new Date(row.entry_date),
        description: row.description,
        reference: row.reference,
        debit,
        credit,
        balance: runningBalance,
        journalEntryId: row.journal_entry_id,
      });
    }

    return {
      account,
      startDate,
      endDate,
      openingBalance,
      entries,
      closingBalance: runningBalance,
    };
  }

  /**
   * Get all accounts with balances
   */
  getAllAccountsWithBalances(asOfDate: Date = new Date()): AccountWithBalance[] {
    const accounts = this.chartOfAccounts.getAllAccounts();
    return accounts.map(account => ({
      ...account,
      balance: this.getAccountBalance(account.id, asOfDate),
    }));
  }

  /**
   * Get accounts by type with balances
   */
  getAccountsByTypeWithBalances(type: AccountType, asOfDate: Date = new Date()): AccountWithBalance[] {
    const accounts = this.chartOfAccounts.getAccountsByType(type);
    return accounts.map(account => ({
      ...account,
      balance: this.getAccountBalance(account.id, asOfDate),
    }));
  }

  /**
   * Get total balance for an account type
   */
  getTotalByAccountType(type: AccountType, asOfDate: Date = new Date()): Money {
    const accounts = this.getAccountsByTypeWithBalances(type, asOfDate);
    if (accounts.length === 0) {
      return Money.zero(this.currency);
    }
    return sumMoney(accounts.map(a => a.balance), this.currency);
  }

  /**
   * Verify the accounting equation: Assets = Liabilities + Equity
   */
  verifyAccountingEquation(asOfDate: Date = new Date()): {
    assets: Money;
    liabilities: Money;
    equity: Money;
    revenue: Money;
    expenses: Money;
    netIncome: Money;
    isBalanced: boolean;
    difference: Money;
  } {
    const assets = this.getTotalByAccountType(AccountType.ASSET, asOfDate);
    const liabilities = this.getTotalByAccountType(AccountType.LIABILITY, asOfDate);
    const equity = this.getTotalByAccountType(AccountType.EQUITY, asOfDate);
    const revenue = this.getTotalByAccountType(AccountType.REVENUE, asOfDate);
    const expenses = this.getTotalByAccountType(AccountType.EXPENSE, asOfDate);

    // Net Income = Revenue - Expenses
    const netIncome = revenue.subtract(expenses);

    // Total Equity including net income
    const totalEquity = equity.add(netIncome);

    // Assets should equal Liabilities + Equity
    const rightSide = liabilities.add(totalEquity);
    const difference = assets.subtract(rightSide);

    return {
      assets,
      liabilities,
      equity,
      revenue,
      expenses,
      netIncome,
      isBalanced: difference.isZero(),
      difference,
    };
  }

  /**
   * Get posting summary for a date range
   */
  getPostingSummary(startDate: Date, endDate: Date): {
    totalEntries: number;
    totalDebits: Money;
    totalCredits: Money;
    entriesBySource: Map<string, number>;
  } {
    const summary = this.db.prepare(`
      SELECT 
        COUNT(DISTINCT je.id) as total_entries,
        COALESCE(SUM(jl.debit_cents), 0) as total_debits,
        COALESCE(SUM(jl.credit_cents), 0) as total_credits
      FROM journal_entries je
      JOIN journal_lines jl ON je.id = jl.entry_id
      WHERE je.is_posted = 1
        AND je.entry_date BETWEEN ? AND ?
    `).get(
      startDate.toISOString().split('T')[0],
      endDate.toISOString().split('T')[0]
    ) as any;

    const sourceRows = this.db.prepare(`
      SELECT source, COUNT(*) as count
      FROM journal_entries
      WHERE is_posted = 1
        AND entry_date BETWEEN ? AND ?
      GROUP BY source
    `).all(
      startDate.toISOString().split('T')[0],
      endDate.toISOString().split('T')[0]
    ) as any[];

    const entriesBySource = new Map<string, number>();
    for (const row of sourceRows) {
      entriesBySource.set(row.source || 'MANUAL', row.count);
    }

    return {
      totalEntries: summary.total_entries,
      totalDebits: Money.fromCents(summary.total_debits, this.currency),
      totalCredits: Money.fromCents(summary.total_credits, this.currency),
      entriesBySource,
    };
  }
}

export default GeneralLedger;
