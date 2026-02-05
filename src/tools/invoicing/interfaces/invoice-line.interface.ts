export interface InvoiceLine {
  id: string;
  invoiceId: string;
  lineNumber: number;
  productId: string | null;
  serviceId: string | null;
  description: string;
  quantity: number;
  unitPrice: number;
  discountPercent: number;
  discountAmount: number;
  taxRate: number;
  taxAmount: number;
  lineTotal: number;
  glAccountId: string | null;
  createdAt: Date;
}

export interface CreateInvoiceLineRequest {
  invoiceId: string;
  productId?: string;
  serviceId?: string;
  description: string;
  quantity: number;
  unitPrice: number;
  discountPercent?: number;
  taxRate?: number;
  glAccountId?: string;
}

export interface UpdateInvoiceLineRequest {
  description?: string;
  quantity?: number;
  unitPrice?: number;
  discountPercent?: number;
  taxRate?: number;
}
