import { getDatabase } from '../../../shared/utils/database.service';
import { accountService } from '../../accounts/services/account.service';
import { journalEntryService } from '../../accounts/services/journal-entry.service';
import { invoiceService } from '../../invoicing/services/invoice.service';
import {
  BalanceSheet,
  IncomeStatement,
  CashFlowStatement,
  FinancialStatementRequest
} from '../interfaces';

export class FinancialStatementService {
  private db = getDatabase();

  async generateBalanceSheet(request: FinancialStatementRequest): Promise<BalanceSheet> {
    const accounts = await accountService.listAccounts();
    const now = request.endDate;

    const currentAssets = accounts.filter(a => a.type === 'asset' && a.accountNumber.startsWith('1'));
    const nonCurrentAssets = accounts.filter(a => a.type === 'asset' && !a.accountNumber.startsWith('1'));
    const currentLiabilities = accounts.filter(a => a.type === 'liability' && a.accountNumber.startsWith('2'));
    const nonCurrentLiabilities = accounts.filter(a => a.type === 'liability' && !a.accountNumber.startsWith('2'));
    const equityAccounts = accounts.filter(a => a.type === 'equity');

    const currentAssetsTotal = currentAssets.reduce((sum, a) => sum + a.balance, 0);
    const nonCurrentAssetsTotal = nonCurrentAssets.reduce((sum, a) => sum + a.balance, 0);
    const currentLiabilitiesTotal = currentLiabilities.reduce((sum, a) => sum + a.balance, 0);
    const nonCurrentLiabilitiesTotal = nonCurrentLiabilities.reduce((sum, a) => sum + a.balance, 0);
    const retainedEarnings = equityAccounts.find(a => a.name === 'Retained Earnings')?.balance || 0;
    const commonStock = equityAccounts.find(a => a.name === 'Common Stock')?.balance || 0;
    const additionalPaidInCapital = equityAccounts.find(a => a.name === 'Additional Paid-In Capital')?.balance || 0;
    const totalEquity = retainedEarnings + commonStock + additionalPaidInCapital;

    return {
      asOfDate: now,
      organizationId: request.organizationId,
      assets: {
        currentAssets: { label: 'Current Assets', items: currentAssets.map(a => ({ name: a.name, amount: a.balance })), total: currentAssetsTotal },
        nonCurrentAssets: { label: 'Non-Current Assets', items: nonCurrentAssets.map(a => ({ name: a.name, amount: a.balance })), total: nonCurrentAssetsTotal },
        totalAssets: currentAssetsTotal + nonCurrentAssetsTotal
      },
      liabilities: {
        currentLiabilities: { label: 'Current Liabilities', items: currentLiabilities.map(a => ({ name: a.name, amount: a.balance })), total: currentLiabilitiesTotal },
        nonCurrentLiabilities: { label: 'Non-Current Liabilities', items: nonCurrentLiabilities.map(a => ({ name: a.name, amount: a.balance })), total: nonCurrentLiabilitiesTotal },
        totalLiabilities: currentLiabilitiesTotal + nonCurrentLiabilitiesTotal
      },
      equity: {
        retainedEarnings,
        commonStock,
        additionalPaidInCapital,
        totalEquity
      },
      totalLiabilitiesAndEquity: currentLiabilitiesTotal + nonCurrentLiabilitiesTotal + totalEquity
    };
  }

  async generateIncomeStatement(request: FinancialStatementRequest): Promise<IncomeStatement> {
    const accounts = await accountService.listAccounts();

    const revenueAccounts = accounts.filter(a => a.type === 'revenue');
    const expenseAccounts = accounts.filter(a => a.type === 'expense');
    const cogsAccounts = accounts.filter(a => a.name.toLowerCase().includes('cost of goods'));

    const operatingRevenue = revenueAccounts.reduce((sum, a) => sum + a.balance, 0);
    const costOfGoodsSold = cogsAccounts.reduce((sum, a) => sum + a.balance, 0);
    const operatingExpenses = expenseAccounts.filter(a => !a.name.toLowerCase().includes('cost of goods')).reduce((sum, a) => sum + a.balance, 0);

    return {
      startDate: request.startDate,
      endDate: request.endDate,
      organizationId: request.organizationId,
      revenue: {
        operatingRevenue,
        nonOperatingRevenue: 0,
        totalRevenue: operatingRevenue
      },
      expenses: {
        costOfGoodsSold,
        operatingExpenses,
        nonOperatingExpenses: 0,
        totalExpenses: costOfGoodsSold + operatingExpenses
      },
      grossProfit: operatingRevenue - costOfGoodsSold,
      operatingIncome: operatingRevenue - costOfGoodsSold - operatingExpenses,
      netIncome: operatingRevenue - costOfGoodsSold - operatingExpenses,
      eps: 0,
      sharesOutstanding: 0
    };
  }

  generateCashFlowStatement(request: FinancialStatementRequest): CashFlowStatement {
    const entries = journalEntryService.listJournalEntries({
      startDate: request.startDate,
      endDate: request.endDate
    });

    const operatingActivities: { name: string; amount: number }[] = [];
    const investingActivities: { name: string; amount: number }[] = [];
    const financingActivities: { name: string; amount: number }[] = [];

    const netCashFlow = entries.reduce((sum, e) => sum + e.totalDebit - e.totalCredit, 0);
    const beginningCash = 0;
    const endingCash = beginningCash + netCashFlow;

    return {
      startDate: request.startDate,
      endDate: request.endDate,
      organizationId: request.organizationId,
      operatingActivities,
      investingActivities,
      financingActivities,
      netCashFlow,
      beginningCash,
      endingCash
    };
  }

  generateTrialBalance(asOfDate: Date) {
    return accountService.getTrialBalance(asOfDate);
  }
}

export const financialStatementService = new FinancialStatementService();
