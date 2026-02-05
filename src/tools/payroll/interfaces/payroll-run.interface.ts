export type PayrollRunStatus = 'draft' | 'calculated' | 'approved' | 'processed' | 'cancelled';

export interface PayrollRun {
  id: string;
  runNumber: string;
  payPeriodStart: Date;
  payPeriodEnd: Date;
  payDate: Date;
  status: PayrollRunStatus;
  totalGrossPay: number;
  totalNetPay: number;
  totalTaxes: number;
  totalDeductions: number;
  totalEmployees: number;
  processedBy: string | null;
  processedAt: Date | null;
  approvedBy: string | null;
  approvedAt: Date | null;
  createdAt: Date;
}

export interface CreatePayrollRunRequest {
  payPeriodStart: Date;
  payPeriodEnd: Date;
  payDate: Date;
}

export interface PayrollEntry {
  id: string;
  payrollRunId: string;
  employeeId: string;
  regularHours: number;
  overtimeHours: number;
  doubleTimeHours: number;
  regularPay: number;
  overtimePay: number;
  doubleTimePay: number;
  grossPay: number;
  federalTax: number;
  stateTax: number;
  localTax: number;
  socialSecurity: number;
  medicare: number;
  medicaid: number;
  totalTaxes: number;
  preTaxDeductions: number;
  postTaxDeductions: number;
  netPay: number;
  ytdGrossPay: number;
  ytdNetPay: number;
  ytdTaxes: number;
  createdAt: Date;
}

export interface CreatePayrollEntryRequest {
  payrollRunId: string;
  employeeId: string;
  regularHours?: number;
  overtimeHours?: number;
  doubleTimeHours?: number;
}

export interface PayrollSummary {
  payrollRunId: string;
  totalEmployees: number;
  totalGrossPay: number;
  totalNetPay: number;
  totalTaxes: number;
  totalDeductions: number;
}
