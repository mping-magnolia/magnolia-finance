import { PeriodType } from './budget.interface';

export interface BudgetLine {
  id: string;
  budgetId: string;
  accountId: string | null;
  departmentId: string | null;
  costCenterId: string | null;
  projectId: string | null;
  periodType: PeriodType;
  januaryAmount: number;
  februaryAmount: number;
  marchAmount: number;
  aprilAmount: number;
  mayAmount: number;
  juneAmount: number;
  julyAmount: number;
  augustAmount: number;
  septemberAmount: number;
  octoberAmount: number;
  novemberAmount: number;
  decemberAmount: number;
  annualTotal: number;
  q1Total: number;
  q2Total: number;
  q3Total: number;
  q4Total: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateBudgetLineRequest {
  budgetId: string;
  accountId?: string;
  departmentId?: string;
  costCenterId?: string;
  projectId?: string;
  periodType: PeriodType;
  amounts: {
    january?: number;
    february?: number;
    march?: number;
    april?: number;
    may?: number;
    june?: number;
    july?: number;
    august?: number;
    september?: number;
    october?: number;
    november?: number;
    december?: number;
  };
}

export interface UpdateBudgetLineRequest {
  accountId?: string;
  departmentId?: string;
  costCenterId?: string;
  projectId?: string;
  amounts?: {
    january?: number;
    february?: number;
    march?: number;
    april?: number;
    may?: number;
    june?: number;
    july?: number;
    august?: number;
    september?: number;
    october?: number;
    november?: number;
    december?: number;
  };
}

export interface MonthlyAmounts {
  month: number;
  monthName: string;
  budgeted: number;
  actual: number;
  variance: number;
  variancePercent: number;
}
