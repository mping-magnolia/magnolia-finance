import { AccountType } from './account.interface';

export type EntryType = 'debit' | 'credit';

export type JournalEntryStatus = 'draft' | 'pending_approval' | 'approved' | 'posted' | 'reversed' | 'voided';

export interface JournalEntryLine {
  id: string;
  journalEntryId: string;
  accountId: string;
  accountNumber: string;
  accountName: string;
  accountType: AccountType;
  entryType: EntryType;
  amount: number;
  currency: string;
  description: string;
  referenceType?: string;
  referenceId?: string;
  lineNumber: number;
}

export interface JournalEntry {
  id: string;
  entryNumber: string;
  entryDate: Date;
  fiscalPeriod: string;
  status: JournalEntryStatus;
  description: string;
  totalDebit: number;
  totalCredit: number;
  currency: string;
  isRecurring: boolean;
  recurringPatternId?: string;
  isReversal: boolean;
  originalEntryId?: string;
  createdAt: Date;
  updatedAt: Date;
  createdBy: string;
  approvedBy?: string;
  approvedAt?: Date;
  lines: JournalEntryLine[];
  metadata: Record<string, unknown>;
}

export interface CreateJournalEntryRequest {
  entryDate: Date;
  fiscalPeriod: string;
  description: string;
  currency?: string;
  lines: CreateJournalEntryLineRequest[];
  isRecurring?: boolean;
  recurringPatternId?: string;
}

export interface CreateJournalEntryLineRequest {
  accountId: string;
  entryType: EntryType;
  amount: number;
  description: string;
  referenceType?: string;
  referenceId?: string;
}

export interface UpdateJournalEntryRequest {
  description?: string;
  status?: JournalEntryStatus;
  metadata?: Record<string, unknown>;
}

export interface RecurringEntryPattern {
  id: string;
  name: string;
  description: string;
  journalEntryTemplate: CreateJournalEntryRequest;
  frequency: 'daily' | 'weekly' | 'biweekly' | 'monthly' | 'quarterly' | 'annually';
  startDate: Date;
  endDate?: Date;
  nextExecutionDate: Date;
  lastExecutionDate?: Date;
  isActive: boolean;
  createdBy: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface JournalEntryFilter {
  startDate?: Date;
  endDate?: Date;
  fiscalPeriod?: string;
  status?: JournalEntryStatus[];
  accountId?: string;
  createdBy?: string;
  searchTerm?: string;
}

export interface JournalEntrySummary {
  totalEntries: number;
  totalDebits: number;
  totalCredits: number;
  statusBreakdown: Record<JournalEntryStatus, number>;
}
