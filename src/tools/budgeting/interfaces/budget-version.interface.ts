export interface BudgetVersion {
  id: string;
  budgetId: string;
  versionNumber: number;
  versionName: string | null;
  totalAmount: number | null;
  changesSummary: string | null;
  createdBy: string | null;
  createdAt: Date;
}

export interface CreateBudgetVersionRequest {
  budgetId: string;
  versionName?: string;
  changesSummary?: string;
}

export interface BudgetVersionComparison {
  version1: BudgetVersion;
  version2: BudgetVersion;
  lineChanges: BudgetLineChange[];
  totalChange: number;
  totalChangePercent: number;
}

export interface BudgetLineChange {
  budgetLineId: string;
  accountId: string | null;
  periodType: string;
  version1Amount: number;
  version2Amount: number;
  change: number;
  changePercent: number;
}
