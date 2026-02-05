export interface BalanceSheet {
  asOfDate: Date;
  organizationId: string;
  assets: {
    currentAssets: BalanceSheetSection;
    nonCurrentAssets: BalanceSheetSection;
    totalAssets: number;
  };
  liabilities: {
    currentLiabilities: BalanceSheetSection;
    nonCurrentLiabilities: BalanceSheetSection;
    totalLiabilities: number;
  };
  equity: {
    retainedEarnings: number;
    commonStock: number;
    additionalPaidInCapital: number;
    totalEquity: number;
  };
  totalLiabilitiesAndEquity: number;
}

export interface BalanceSheetSection {
  label: string;
  items: { name: string; amount: number }[];
  total: number;
}

export interface IncomeStatement {
  startDate: Date;
  endDate: Date;
  organizationId: string;
  revenue: {
    operatingRevenue: number;
    nonOperatingRevenue: number;
    totalRevenue: number;
  };
  expenses: {
    costOfGoodsSold: number;
    operatingExpenses: number;
    nonOperatingExpenses: number;
    totalExpenses: number;
  };
  grossProfit: number;
  operatingIncome: number;
  netIncome: number;
  eps: number;
  sharesOutstanding: number;
}

export interface CashFlowStatement {
  startDate: Date;
  endDate: Date;
  organizationId: string;
  operatingActivities: { name: string; amount: number }[];
  investingActivities: { name: string; amount: number }[];
  financingActivities: { name: string; amount: number }[];
  netCashFlow: number;
  beginningCash: number;
  endingCash: number;
}

export interface FinancialStatementRequest {
  organizationId: string;
  startDate: Date;
  endDate: Date;
  compareWithPrevious?: boolean;
}

export interface ComparativePeriod {
  currentPeriod: { startDate: Date; endDate: Date };
  previousPeriod: { startDate: Date; endDate: Date };
}
