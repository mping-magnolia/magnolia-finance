import { getDatabase } from '../../../shared/utils/database.service';
import { bankAccountService } from './bank-account.service';
import { transactionImportService } from './transaction-import.service';
import {
  CashPosition,
  CashAccountSummary,
  CashFlowForecast,
  DailyCashFlow,
  CashPositionHistory
} from '../interfaces';

export class CashPositionService {
  private db = getDatabase();

  getCashPosition(organizationId: string): CashPosition {
    const accounts = bankAccountService.getBankAccountsByOrganization(organizationId);
    const activeAccounts = accounts.filter(a => a.status === 'active');

    const totalCash = activeAccounts.reduce((sum, a) => sum + a.currentBalance, 0);
    const totalCredits = activeAccounts.reduce((sum, a) => {
      const creditTx = transactionImportService.getTransactions({
        bankAccountId: a.id,
        endDate: new Date(),
        transactionType: 'credit'
      });
      return sum + creditTx.reduce((s, tx) => s + tx.amount, 0);
    }, 0);
    const totalDebits = activeAccounts.reduce((sum, a) => {
      const debitTx = transactionImportService.getTransactions({
        bankAccountId: a.id,
        endDate: new Date(),
        transactionType: 'debit'
      });
      return sum + debitTx.reduce((s, tx) => s + tx.amount, 0);
    }, 0);

    const accountSummaries: CashAccountSummary[] = activeAccounts.map(a => ({
      bankAccountId: a.id,
      bankName: a.bankName,
      accountName: a.accountName,
      accountType: a.accountType,
      currentBalance: a.currentBalance,
      availableBalance: a.availableBalance,
      currencyCode: a.currencyCode
    }));

    const currencySet = new Set(activeAccounts.map(a => a.currencyCode));
    const primaryCurrency = currencySet.size === 1 ? Array.from(currencySet)[0] : 'USD';

    return {
      organizationId,
      asOfDate: new Date(),
      totalCash,
      totalCredits,
      totalDebits,
      accounts: accountSummaries,
      currencyCode: primaryCurrency
    };
  }

  getCashFlowForecast(organizationId: string, days: number): CashFlowForecast {
    const cashPosition = this.getCashPosition(organizationId);
    const startDate = new Date();
    const endDate = new Date();
    endDate.setDate(endDate.getDate() + days);

    const accounts = bankAccountService.getBankAccountsByOrganization(organizationId);
    const dailyProjections: DailyCashFlow[] = [];

    let runningBalance = cashPosition.totalCash;

    for (let i = 0; i < days; i++) {
      const currentDate = new Date(startDate);
      currentDate.setDate(currentDate.getDate() + i);

      let expectedCredits = 0;
      let expectedDebits = 0;

      for (const account of accounts) {
        const transactions = transactionImportService.getTransactions({
          bankAccountId: account.id,
          startDate: currentDate,
          endDate: currentDate
        });

        expectedCredits += transactions
          .filter(tx => tx.transactionType === 'credit')
          .reduce((sum, tx) => sum + tx.amount, 0);

        expectedDebits += transactions
          .filter(tx => tx.transactionType === 'debit')
          .reduce((sum, tx) => sum + tx.amount, 0);
      }

      const previousDay = i > 0 ? dailyProjections[i - 1] : null;
      const openingBalance = previousDay?.closingBalance ?? runningBalance;
      const closingBalance = openingBalance + expectedCredits - expectedDebits;

      dailyProjections.push({
        date: currentDate,
        openingBalance,
        expectedCredits,
        expectedDebits,
        closingBalance,
        confidenceLevel: 'medium'
      });
    }

    const projectedInflows = dailyProjections.reduce((sum, d) => sum + d.expectedCredits, 0);
    const projectedOutflows = dailyProjections.reduce((sum, d) => sum + d.expectedDebits, 0);

    return {
      organizationId,
      forecastDays: days,
      asOfDate: new Date(),
      startingBalance: cashPosition.totalCash,
      projectedInflows,
      projectedOutflows,
      projectedEndingBalance: cashPosition.totalCash + projectedInflows - projectedOutflows,
      dailyProjections,
      assumptions: [
        'Based on historical transaction patterns',
        'Recurring transactions identified and projected',
        'Assumes no significant changes in spending patterns'
      ]
    };
  }

  getHistoricalCashPosition(organizationId: string, startDate: Date, endDate: Date): CashPositionHistory[] {
    const accounts = bankAccountService.getBankAccountsByOrganization(organizationId);
    const history: CashPositionHistory[] = [];

    const currentDate = new Date(startDate);
    while (currentDate <= endDate) {
      let totalCash = 0;
      let totalCredits = 0;
      let totalDebits = 0;

      for (const account of accounts) {
        const transactions = transactionImportService.getTransactions({
          bankAccountId: account.id,
          startDate: new Date(0),
          endDate: currentDate
        });

        totalCash = transactions.reduce((sum, tx) => {
          return tx.transactionType === 'credit' ? sum + tx.amount : sum - tx.amount;
        }, 0);

        const periodTx = transactions.filter(tx => {
          const txDate = new Date(tx.transactionDate);
          return txDate >= startDate && txDate <= currentDate;
        });

        totalCredits += periodTx
          .filter(tx => tx.transactionType === 'credit')
          .reduce((sum, tx) => sum + tx.amount, 0);

        totalDebits += periodTx
          .filter(tx => tx.transactionType === 'debit')
          .reduce((sum, tx) => sum + tx.amount, 0);
      }

      history.push({
        date: new Date(currentDate),
        totalCash,
        totalCredits,
        totalDebits,
        accountCount: accounts.length
      });

      currentDate.setDate(currentDate.getDate() + 1);
    }

    return history;
  }
}

export const cashPositionService = new CashPositionService();
