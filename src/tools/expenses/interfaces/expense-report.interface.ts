export type ExpenseReportStatus = 'draft' | 'pending_approval' | 'approved' | 'rejected' | 'reimbursed' | 'closed';

export type ReimbursementMethod = 'payroll' | 'direct_deposit' | 'check' | 'expense_card';

export type PaymentMethod = 'personal_card' | 'corporate_card' | 'cash' | 'bank_transfer' | 'other';

export type PolicyStatus = 'compliant' | 'warning' | 'violation' | 'pending_review';

export interface ExpenseReport {
  id: string;
  employeeId: string;
  reportName: string;
  reportDate: Date;
  status: ExpenseReportStatus;
  totalAmount: number;
  currencyCode: string;
  reimbursementMethod: ReimbursementMethod | null;
  submittedAt: Date | null;
  approvedBy: string | null;
  approvedAt: Date | null;
  reimbursedAt: Date | null;
  notes: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateExpenseReportRequest {
  employeeId: string;
  reportName: string;
  reportDate: Date;
  currencyCode?: string;
  reimbursementMethod?: ReimbursementMethod;
  notes?: string;
}

export interface UpdateExpenseReportRequest {
  reportName?: string;
  reimbursementMethod?: ReimbursementMethod;
  notes?: string;
}

export interface ExpenseReportSummary {
  totalReports: number;
  totalAmount: number;
  pendingApproval: number;
  approved: number;
  reimbursed: number;
  byStatus: Record<ExpenseReportStatus, number>;
}
