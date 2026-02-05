export type InvoiceStatus = 'draft' | 'pending_approval' | 'approved' | 'sent' | 'viewed' | 'partial' | 'paid' | 'overdue' | 'cancelled' | 'refunded';

export type PaymentTerms = 'due_on_receipt' | 'net_15' | 'net_30' | 'net_45' | 'net_60' | 'net_90' | 'custom';

export type PaymentMethodType = 'check' | 'bank_transfer' | 'credit_card' | 'debit_card' | 'cash' | 'wire' | 'ach' | 'other';

export interface Invoice {
  id: string;
  invoiceNumber: string;
  customerId: string;
  invoiceDate: Date;
  dueDate: Date;
  status: InvoiceStatus;
  subtotal: number;
  taxAmount: number;
  discountAmount: number;
  shippingAmount: number;
  totalAmount: number;
  amountPaid: number;
  amountDue: number;
  currencyCode: string;
  exchangeRate: number;
  paymentTerms: PaymentTerms;
  salesRepId: string | null;
  approvedBy: string | null;
  approvedAt: Date | null;
  sentAt: Date | null;
  notes: string | null;
  termsAndConditions: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateInvoiceRequest {
  customerId: string;
  invoiceDate: Date;
  dueDate: Date;
  currencyCode?: string;
  paymentTerms?: PaymentTerms;
  notes?: string;
  termsAndConditions?: string;
}

export interface UpdateInvoiceRequest {
  dueDate?: Date;
  paymentTerms?: PaymentTerms;
  notes?: string;
  termsAndConditions?: string;
}

export interface InvoiceSummary {
  totalInvoices: number;
  totalAmount: number;
  totalPaid: number;
  totalDue: number;
  byStatus: Record<InvoiceStatus, number>;
  overdueCount: number;
  overdueAmount: number;
}
