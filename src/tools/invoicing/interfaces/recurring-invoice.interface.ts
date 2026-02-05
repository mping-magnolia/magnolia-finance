export type RecurringFrequency = 'daily' | 'weekly' | 'biweekly' | 'monthly' | 'quarterly' | 'annually';

export interface RecurringInvoice {
  id: string;
  customerId: string;
  templateInvoiceId: string | null;
  frequency: RecurringFrequency;
  dayOfMonth: number | null;
  dayOfWeek: number | null;
  startDate: Date;
  endDate: Date | null;
  nextGenerationDate: Date | null;
  lastGeneratedInvoiceId: string | null;
  isActive: boolean;
  createdAt: Date;
}

export interface CreateRecurringInvoiceRequest {
  customerId: string;
  templateInvoiceId?: string;
  frequency: RecurringFrequency;
  dayOfMonth?: number;
  dayOfWeek?: number;
  startDate: Date;
  endDate?: Date;
}

export interface UpdateRecurringInvoiceRequest {
  frequency?: RecurringFrequency;
  dayOfMonth?: number;
  dayOfWeek?: number;
  endDate?: Date;
  isActive?: boolean;
}
