export type CreditMemoStatus = 'draft' | 'approved' | 'applied' | 'voided';

export interface CreditMemo {
  id: string;
  creditMemoNumber: string;
  customerId: string;
  invoiceId: string | null;
  creditDate: Date;
  status: CreditMemoStatus;
  totalAmount: number;
  reason: string | null;
  approvedBy: string | null;
  approvedAt: Date | null;
  createdAt: Date;
}

export interface CreateCreditMemoRequest {
  customerId: string;
  invoiceId?: string;
  creditDate: Date;
  reason?: string;
}

export type PaymentStatus = 'pending' | 'processing' | 'completed' | 'failed' | 'reversed' | 'refunded';

export interface Payment {
  id: string;
  paymentNumber: string;
  customerId: string;
  paymentDate: Date;
  paymentAmount: number;
  currencyCode: string;
  paymentMethod: 'check' | 'bank_transfer' | 'credit_card' | 'debit_card' | 'cash' | 'wire' | 'ach' | 'other';
  referenceNumber: string | null;
  bankAccountId: string | null;
  status: PaymentStatus;
  processedAt: Date | null;
  notes: string | null;
  createdAt: Date;
}

export interface CreatePaymentRequest {
  customerId: string;
  paymentDate: Date;
  paymentAmount: number;
  paymentMethod: 'check' | 'bank_transfer' | 'credit_card' | 'debit_card' | 'cash' | 'wire' | 'ach' | 'other';
  referenceNumber?: string;
  bankAccountId?: string;
  notes?: string;
}

export interface PaymentApplication {
  id: string;
  paymentId: string;
  invoiceId: string;
  amountApplied: number;
  appliedAt: Date;
}

export interface ApplyPaymentRequest {
  paymentId: string;
  applications: { invoiceId: string; amountApplied: number }[];
}
