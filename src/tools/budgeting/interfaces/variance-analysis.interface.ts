import { VarianceType } from './budget.interface';

export interface VarianceAnalysis {
  id: string;
  budgetId: string;
  accountId: string | null;
  departmentId: string | null;
  fiscalPeriod: number;
  fiscalYear: number;
  budgetedAmount: number;
  actualAmount: number;
  varianceAmount: number;
  variancePercent: number;
  varianceType: VarianceType;
  calculatedAt: Date;
}

export interface VarianceAnalysisRequest {
  budgetId: string;
  fiscalPeriod?: number;
  fiscalYear: number;
  accountId?: string;
  departmentId?: string;
}

export interface VarianceReport {
  budgetId: string;
  budgetName: string;
  fiscalYear: number;
  generatedAt: Date;
  summary: {
    totalBudgeted: number;
    totalActual: number;
    totalVariance: number;
    overallVariancePercent: number;
    favorableVariance: number;
    unfavorableVariance: number;
  };
  byAccount: AccountVariance[];
  byDepartment: DepartmentVariance[];
  byMonth: MonthlyVariance[];
}

export interface AccountVariance {
  accountId: string;
  accountName: string;
  accountNumber: string;
  budgetedAmount: number;
  actualAmount: number;
  varianceAmount: number;
  variancePercent: number;
  varianceType: VarianceType;
}

export interface DepartmentVariance {
  departmentId: string;
  departmentName: string;
  budgetedAmount: number;
  actualAmount: number;
  varianceAmount: number;
  variancePercent: number;
  varianceType: VarianceType;
}

export interface MonthlyVariance {
  month: number;
  monthName: string;
  budgetedAmount: number;
  actualAmount: number;
  varianceAmount: number;
  variancePercent: number;
  varianceType: VarianceType;
}

export interface VarianceAlert {
  budgetId: string;
  budgetLineId: string;
  accountId: string | null;
  thresholdPercent: number;
  currentVariancePercent: number;
  severity: 'warning' | 'critical';
  message: string;
  createdAt: Date;
}
