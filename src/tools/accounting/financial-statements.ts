/**
 * Financial Statements Module
 * 
 * Generates standard financial statements:
 * - Income Statement (Profit & Loss)
 * - Balance Sheet
 * - Cash Flow Statement
 * 
 * @module tools/accounting/financial-statements
 */

import { DatabaseManager, getDatabase } from '../shared/database.js';
import { runMigrations, AccountType } from '../shared/schema.js';
import { Money, Currency, sumMoney } from '../shared/money.js';
import { GeneralLedger } from './general-ledger.js';
import { ChartOfAccounts, Account } from './chart-of-accounts.js';

export interface IncomeStatementSection {
  title: string;
  accounts: Array<{ account: Account; balance: Money }>;
  total: Money;
}

export interface IncomeStatement {
  title: string;
  periodStart: Date;
  periodEnd: Date;
  revenue: IncomeStatementSection;
  expenses: IncomeStatementSection;
  grossProfit: Money;
  netIncome: Money;
  generatedAt: Date;
}

export interface BalanceSheetSection {
  title: string;
  accounts: Array<{ account: Account; balance: Money }>;
  total: Money;
}

export interface BalanceSheet {
  title: string;
  asOfDate: Date;
  assets: BalanceSheetSection;
  liabilities: BalanceSheetSection;
  equity: BalanceSheetSection;
  retainedEarnings: Money;
  totalLiabilitiesAndEquity: Money;
  isBalanced: boolean;
  generatedAt: Date;
}

export interface CashFlowSection {
  title: string;
  items: Array<{ description: string; amount: Money }>;
  total: Money;
}

export interface CashFlowStatement {
  title: string;
  periodStart: Date;
  periodEnd: Date;
  operatingActivities: CashFlowSection;
  investingActivities: CashFlowSection;
  financingActivities: CashFlowSection;
  netCashChange: Money;
  beginningCash: Money;
  endingCash: Money;
  generatedAt: Date;
}

/**
 * Financial Statements Generator
 * 
 * Generates standard financial statements from the general ledger data.
 */
export class FinancialStatements {
  private db: DatabaseManager;
  private ledger: GeneralLedger;
  private chartOfAccounts: ChartOfAccounts;
  private currency: Currency;

  constructor(db?: DatabaseManager, currency: Currency = 'USD') {
    this.db = db || getDatabase();
    this.currency = currency;
    runMigrations(this.db);
    this.ledger = new GeneralLedger(this.db, currency);
    this.chartOfAccounts = new ChartOfAccounts(this.db);
  }

  /**
   * Generate Income Statement (Profit & Loss)
   */
  generateIncomeStatement(startDate: Date, endDate: Date): IncomeStatement {
    // Get revenue accounts with balances for the period
    const revenueAccounts = this.getAccountsWithPeriodBalances(AccountType.REVENUE, startDate, endDate);
    const expenseAccounts = this.getAccountsWithPeriodBalances(AccountType.EXPENSE, startDate, endDate);

    const totalRevenue = revenueAccounts.length > 0
      ? sumMoney(revenueAccounts.map(a => a.balance), this.currency)
      : Money.zero(this.currency);

    const totalExpenses = expenseAccounts.length > 0
      ? sumMoney(expenseAccounts.map(a => a.balance), this.currency)
      : Money.zero(this.currency);

    const netIncome = totalRevenue.subtract(totalExpenses);

    return {
      title: 'Income Statement',
      periodStart: startDate,
      periodEnd: endDate,
      revenue: {
        title: 'Revenue',
        accounts: revenueAccounts,
        total: totalRevenue,
      },
      expenses: {
        title: 'Expenses',
        accounts: expenseAccounts,
        total: totalExpenses,
      },
      grossProfit: totalRevenue, // Simplified - no COGS separation
      netIncome,
      generatedAt: new Date(),
    };
  }

  /**
   * Generate Balance Sheet
   */
  generateBalanceSheet(asOfDate: Date): BalanceSheet {
    const assetAccounts = this.ledger.getAccountsByTypeWithBalances(AccountType.ASSET, asOfDate);
    const liabilityAccounts = this.ledger.getAccountsByTypeWithBalances(AccountType.LIABILITY, asOfDate);
    const equityAccounts = this.ledger.getAccountsByTypeWithBalances(AccountType.EQUITY, asOfDate);

    const totalAssets = assetAccounts.length > 0
      ? sumMoney(assetAccounts.map(a => a.balance), this.currency)
      : Money.zero(this.currency);

    const totalLiabilities = liabilityAccounts.length > 0
      ? sumMoney(liabilityAccounts.map(a => a.balance), this.currency)
      : Money.zero(this.currency);

    const totalEquity = equityAccounts.length > 0
      ? sumMoney(equityAccounts.map(a => a.balance), this.currency)
      : Money.zero(this.currency);

    // Calculate retained earnings (Revenue - Expenses for all time up to asOfDate)
    const equation = this.ledger.verifyAccountingEquation(asOfDate);
    const retainedEarnings = equation.netIncome;

    const totalLiabilitiesAndEquity = totalLiabilities.add(totalEquity).add(retainedEarnings);
    const isBalanced = totalAssets.equals(totalLiabilitiesAndEquity);

    return {
      title: 'Balance Sheet',
      asOfDate,
      assets: {
        title: 'Assets',
        accounts: assetAccounts.map(a => ({ account: a, balance: a.balance })),
        total: totalAssets,
      },
      liabilities: {
        title: 'Liabilities',
        accounts: liabilityAccounts.map(a => ({ account: a, balance: a.balance })),
        total: totalLiabilities,
      },
      equity: {
        title: 'Equity',
        accounts: equityAccounts.map(a => ({ account: a, balance: a.balance })),
        total: totalEquity,
      },
      retainedEarnings,
      totalLiabilitiesAndEquity,
      isBalanced,
      generatedAt: new Date(),
    };
  }

  /**
   * Generate Cash Flow Statement (Indirect Method)
   */
  generateCashFlowStatement(startDate: Date, endDate: Date): CashFlowStatement {
    // Get income statement for the period
    const incomeStatement = this.generateIncomeStatement(startDate, endDate);

    // Beginning and ending cash balances
    const dayBeforeStart = new Date(startDate);
    dayBeforeStart.setDate(dayBeforeStart.getDate() - 1);

    // Find cash accounts (code starts with 101)
    const cashAccounts = this.chartOfAccounts.getAllAccounts()
      .filter(a => a.code.startsWith('101'));

    let beginningCash = Money.zero(this.currency);
    let endingCash = Money.zero(this.currency);

    for (const account of cashAccounts) {
      beginningCash = beginningCash.add(this.ledger.getAccountBalance(account.id, dayBeforeStart));
      endingCash = endingCash.add(this.ledger.getAccountBalance(account.id, endDate));
    }

    // Operating activities (simplified indirect method)
    const operatingItems: Array<{ description: string; amount: Money }> = [
      { description: 'Net Income', amount: incomeStatement.netIncome },
    ];

    // Add changes in working capital accounts (AR, AP, etc.)
    const arAccounts = this.chartOfAccounts.getAllAccounts().filter(a => a.code.startsWith('110'));
    const apAccounts = this.chartOfAccounts.getAllAccounts().filter(a => a.code.startsWith('201'));

    for (const ar of arAccounts) {
      const beginBalance = this.ledger.getAccountBalance(ar.id, dayBeforeStart);
      const endBalance = this.ledger.getAccountBalance(ar.id, endDate);
      const change = beginBalance.subtract(endBalance); // Decrease in AR is positive cash flow
      if (!change.isZero()) {
        operatingItems.push({ description: `Change in ${ar.name}`, amount: change });
      }
    }

    for (const ap of apAccounts) {
      const beginBalance = this.ledger.getAccountBalance(ap.id, dayBeforeStart);
      const endBalance = this.ledger.getAccountBalance(ap.id, endDate);
      const change = endBalance.subtract(beginBalance); // Increase in AP is positive cash flow
      if (!change.isZero()) {
        operatingItems.push({ description: `Change in ${ap.name}`, amount: change });
      }
    }

    const operatingTotal = operatingItems.length > 0
      ? sumMoney(operatingItems.map(i => i.amount), this.currency)
      : Money.zero(this.currency);

    // Investing activities (simplified - changes in fixed assets)
    const investingItems: Array<{ description: string; amount: Money }> = [];
    const fixedAssetAccounts = this.chartOfAccounts.getAllAccounts().filter(a => a.code.startsWith('15'));

    for (const fa of fixedAssetAccounts) {
      const beginBalance = this.ledger.getAccountBalance(fa.id, dayBeforeStart);
      const endBalance = this.ledger.getAccountBalance(fa.id, endDate);
      const change = beginBalance.subtract(endBalance); // Purchases are negative
      if (!change.isZero()) {
        investingItems.push({ description: `Change in ${fa.name}`, amount: change });
      }
    }

    const investingTotal = investingItems.length > 0
      ? sumMoney(investingItems.map(i => i.amount), this.currency)
      : Money.zero(this.currency);

    // Financing activities (simplified - changes in long-term liabilities and equity)
    const financingItems: Array<{ description: string; amount: Money }> = [];
    const ltLiabilityAccounts = this.chartOfAccounts.getAllAccounts().filter(a => a.code.startsWith('25'));
    const equityAccounts = this.chartOfAccounts.getAllAccounts().filter(a => a.code.startsWith('30'));

    for (const lt of [...ltLiabilityAccounts, ...equityAccounts]) {
      const beginBalance = this.ledger.getAccountBalance(lt.id, dayBeforeStart);
      const endBalance = this.ledger.getAccountBalance(lt.id, endDate);
      const change = endBalance.subtract(beginBalance);
      if (!change.isZero()) {
        financingItems.push({ description: `Change in ${lt.name}`, amount: change });
      }
    }

    const financingTotal = financingItems.length > 0
      ? sumMoney(financingItems.map(i => i.amount), this.currency)
      : Money.zero(this.currency);

    const netCashChange = operatingTotal.add(investingTotal).add(financingTotal);

    return {
      title: 'Cash Flow Statement',
      periodStart: startDate,
      periodEnd: endDate,
      operatingActivities: {
        title: 'Cash Flows from Operating Activities',
        items: operatingItems,
        total: operatingTotal,
      },
      investingActivities: {
        title: 'Cash Flows from Investing Activities',
        items: investingItems,
        total: investingTotal,
      },
      financingActivities: {
        title: 'Cash Flows from Financing Activities',
        items: financingItems,
        total: financingTotal,
      },
      netCashChange,
      beginningCash,
      endingCash,
      generatedAt: new Date(),
    };
  }

  /**
   * Format Income Statement as text
   */
  formatIncomeStatement(statement: IncomeStatement): string {
    const lines: string[] = [];
    const width = 60;

    lines.push('='.repeat(width));
    lines.push(statement.title.toUpperCase().padStart((width + statement.title.length) / 2));
    lines.push(`Period: ${this.formatDate(statement.periodStart)} to ${this.formatDate(statement.periodEnd)}`.padStart((width + 40) / 2));
    lines.push('='.repeat(width));
    lines.push('');

    // Revenue
    lines.push('REVENUE');
    lines.push('-'.repeat(width));
    for (const { account, balance } of statement.revenue.accounts) {
      if (!balance.isZero()) {
        lines.push(`  ${account.name}`.padEnd(45) + balance.format().padStart(15));
      }
    }
    lines.push('-'.repeat(width));
    lines.push('Total Revenue'.padEnd(45) + statement.revenue.total.format().padStart(15));
    lines.push('');

    // Expenses
    lines.push('EXPENSES');
    lines.push('-'.repeat(width));
    for (const { account, balance } of statement.expenses.accounts) {
      if (!balance.isZero()) {
        lines.push(`  ${account.name}`.padEnd(45) + balance.format().padStart(15));
      }
    }
    lines.push('-'.repeat(width));
    lines.push('Total Expenses'.padEnd(45) + statement.expenses.total.format().padStart(15));
    lines.push('');

    // Net Income
    lines.push('='.repeat(width));
    lines.push('NET INCOME'.padEnd(45) + statement.netIncome.format().padStart(15));
    lines.push('='.repeat(width));

    return lines.join('\n');
  }

  /**
   * Format Balance Sheet as text
   */
  formatBalanceSheet(statement: BalanceSheet): string {
    const lines: string[] = [];
    const width = 60;

    lines.push('='.repeat(width));
    lines.push(statement.title.toUpperCase().padStart((width + statement.title.length) / 2));
    lines.push(`As of ${this.formatDate(statement.asOfDate)}`.padStart((width + 20) / 2));
    lines.push('='.repeat(width));
    lines.push('');

    // Assets
    lines.push('ASSETS');
    lines.push('-'.repeat(width));
    for (const { account, balance } of statement.assets.accounts) {
      if (!balance.isZero()) {
        lines.push(`  ${account.name}`.padEnd(45) + balance.format().padStart(15));
      }
    }
    lines.push('-'.repeat(width));
    lines.push('Total Assets'.padEnd(45) + statement.assets.total.format().padStart(15));
    lines.push('');

    // Liabilities
    lines.push('LIABILITIES');
    lines.push('-'.repeat(width));
    for (const { account, balance } of statement.liabilities.accounts) {
      if (!balance.isZero()) {
        lines.push(`  ${account.name}`.padEnd(45) + balance.format().padStart(15));
      }
    }
    lines.push('-'.repeat(width));
    lines.push('Total Liabilities'.padEnd(45) + statement.liabilities.total.format().padStart(15));
    lines.push('');

    // Equity
    lines.push('EQUITY');
    lines.push('-'.repeat(width));
    for (const { account, balance } of statement.equity.accounts) {
      if (!balance.isZero()) {
        lines.push(`  ${account.name}`.padEnd(45) + balance.format().padStart(15));
      }
    }
    lines.push(`  Retained Earnings`.padEnd(45) + statement.retainedEarnings.format().padStart(15));
    lines.push('-'.repeat(width));
    const totalEquityWithRE = statement.equity.total.add(statement.retainedEarnings);
    lines.push('Total Equity'.padEnd(45) + totalEquityWithRE.format().padStart(15));
    lines.push('');

    // Total L&E
    lines.push('='.repeat(width));
    lines.push('TOTAL LIABILITIES & EQUITY'.padEnd(45) + statement.totalLiabilitiesAndEquity.format().padStart(15));
    lines.push('='.repeat(width));

    if (!statement.isBalanced) {
      lines.push('');
      lines.push('⚠️  WARNING: Balance sheet is not balanced!');
    }

    return lines.join('\n');
  }

  /**
   * Get account balances for a specific period (activity during period)
   */
  private getAccountsWithPeriodBalances(
    type: AccountType,
    startDate: Date,
    endDate: Date
  ): Array<{ account: Account; balance: Money }> {
    const accounts = this.chartOfAccounts.getAccountsByType(type);
    const result: Array<{ account: Account; balance: Money }> = [];

    for (const account of accounts) {
      // Get activity during the period
      const periodActivity = this.db.prepare(`
        SELECT 
          COALESCE(SUM(jl.debit_cents), 0) as total_debits,
          COALESCE(SUM(jl.credit_cents), 0) as total_credits
        FROM journal_lines jl
        JOIN journal_entries je ON jl.entry_id = je.id
        WHERE jl.account_id = ?
          AND je.is_posted = 1
          AND je.entry_date BETWEEN ? AND ?
      `).get(
        account.id,
        startDate.toISOString().split('T')[0],
        endDate.toISOString().split('T')[0]
      ) as any;

      const totalDebits = periodActivity?.total_debits || 0;
      const totalCredits = periodActivity?.total_credits || 0;

      // For revenue accounts, the balance is credits - debits
      // For expense accounts, the balance is debits - credits
      let balanceCents: number;
      if (type === AccountType.REVENUE) {
        balanceCents = totalCredits - totalDebits;
      } else {
        balanceCents = totalDebits - totalCredits;
      }

      if (balanceCents !== 0) {
        result.push({
          account,
          balance: Money.fromCents(balanceCents, this.currency),
        });
      }
    }

    return result;
  }

  private formatDate(date: Date): string {
    return date.toISOString().split('T')[0];
  }
}

export default FinancialStatements;
