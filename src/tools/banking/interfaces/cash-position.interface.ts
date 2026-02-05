export interface CashPosition {
  organizationId: string;
  asOfDate: Date;
  totalCash: number;
  totalCredits: number;
  totalDebits: number;
  accounts: CashAccountSummary[];
  currencyCode: string;
}

export interface CashAccountSummary {
  bankAccountId: string;
  bankName: string;
  accountName: string;
  accountType: string;
  currentBalance: number;
  availableBalance: number | null;
  currencyCode: string;
}

export interface CashFlowForecast {
  organizationId: string;
  forecastDays: number;
  asOfDate: Date;
  startingBalance: number;
  projectedInflows: number;
  projectedOutflows: number;
  projectedEndingBalance: number;
  dailyProjections: DailyCashFlow[];
  assumptions: string[];
}

export interface DailyCashFlow {
  date: Date;
  openingBalance: number;
  expectedCredits: number;
  expectedDebits: number;
  closingBalance: number;
  confidenceLevel: 'high' | 'medium' | 'low';
}

export interface CashPositionHistory {
  date: Date;
  totalCash: number;
  totalCredits: number;
  totalDebits: number;
  accountCount: number;
}
