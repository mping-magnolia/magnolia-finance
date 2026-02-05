export type BudgetType = 'annual' | 'quarterly' | 'monthly' | 'project' | 'department' | 'cost_center';

export type BudgetStatus = 'draft' | 'in_review' | 'approved' | 'active' | 'closed' | 'archived';

export type PeriodType = 'monthly' | 'quarterly' | 'annually';

export type VarianceType = 'favorable' | 'unfavorable' | 'on_target';

export interface Budget {
  id: string;
  organizationId: string;
  budgetName: string;
  budgetType: BudgetType;
  fiscalYear: number;
  startDate: Date;
  endDate: Date;
  status: BudgetStatus;
  createdBy: string | null;
  approvedBy: string | null;
  approvedAt: Date | null;
  totalBudget: number | null;
  notes: string | null;
  createdAt: Date;
  updatedAt: Date;
  version: number;
}

export interface CreateBudgetRequest {
  organizationId: string;
  budgetName: string;
  budgetType: BudgetType;
  fiscalYear: number;
  startDate: Date;
  endDate: Date;
  notes?: string;
}

export interface UpdateBudgetRequest {
  budgetName?: string;
  status?: BudgetStatus;
  notes?: string;
}

export interface BudgetSummary {
  totalBudget: number;
  totalActuals: number;
  totalVariance: number;
  percentUtilized: number;
  varianceType: VarianceType;
}
