export type DeductionType = 'health_insurance' | 'dental' | 'vision' | '401k' | 'hsa' | 'fsa' | 'life_insurance' | 'disability' | 'garnishment' | 'child_support' | 'other';

export type AmountType = 'fixed' | 'percentage' | 'hours';

export interface Deduction {
  id: string;
  employeeId: string;
  deductionType: DeductionType;
  description: string;
  amountType: AmountType;
  amount: number | null;
  percentage: number | null;
  isPreTax: boolean;
  isActive: boolean;
  startDate: Date;
  endDate: Date | null;
  employerMatchPercent: number | null;
  employerMatchLimit: number | null;
  createdAt: Date;
}

export interface CreateDeductionRequest {
  employeeId: string;
  deductionType: DeductionType;
  description: string;
  amountType: AmountType;
  amount?: number;
  percentage?: number;
  isPreTax?: boolean;
  startDate: Date;
  endDate?: Date;
  employerMatchPercent?: number;
  employerMatchLimit?: number;
}

export interface UpdateDeductionRequest {
  description?: string;
  amount?: number;
  percentage?: number;
  isActive?: boolean;
  endDate?: Date;
}

export interface TaxWithholding {
  employeeId: string;
  federalAllowances: number;
  additionalWithholding: number;
  stateCode: string;
  stateAllowances: number;
  localTax: number;
  countyTax: number;
  updatedAt: Date;
}

export interface UpdateTaxWithholdingRequest {
  federalAllowances?: number;
  additionalWithholding?: number;
  stateCode?: string;
  stateAllowances?: number;
  localTax?: number;
  countyTax?: number;
}
