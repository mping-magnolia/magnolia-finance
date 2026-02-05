import { PaymentMethod, PolicyStatus } from './expense-report.interface';

export interface ExpenseItem {
  id: string;
  expenseReportId: string;
  expenseDate: Date;
  merchantName: string;
  categoryId: string | null;
  amount: number;
  currencyCode: string;
  exchangeRate: number;
  baseCurrencyAmount: number;
  taxAmount: number | null;
  taxCode: string | null;
  description: string | null;
  receiptUrl: string | null;
  ocrConfidence: number | null;
  ocrExtractedData: Record<string, unknown> | null;
  paymentMethod: PaymentMethod;
  isPersonallyIncurred: boolean;
  isReimbursable: boolean;
  policyStatus: PolicyStatus | null;
  policyViolationNotes: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateExpenseItemRequest {
  expenseReportId: string;
  expenseDate: Date;
  merchantName: string;
  categoryId?: string;
  amount: number;
  currencyCode?: string;
  taxAmount?: number;
  taxCode?: string;
  description?: string;
  receiptUrl?: string;
  paymentMethod: PaymentMethod;
  isPersonallyIncurred?: boolean;
  isReimbursable?: boolean;
}

export interface UpdateExpenseItemRequest {
  expenseDate?: Date;
  merchantName?: string;
  categoryId?: string;
  amount?: number;
  taxAmount?: number;
  description?: string;
  paymentMethod?: PaymentMethod;
  isReimbursable?: boolean;
}

export interface ReceiptData {
  merchantName: string;
  transactionDate: Date;
  totalAmount: number;
  subtotal: number;
  taxAmount: number;
  currencyCode: string;
  confidence: number;
  lineItems: ReceiptLineItem[];
}

export interface ReceiptLineItem {
  description: string;
  quantity: number;
  unitPrice: number;
  amount: number;
}
