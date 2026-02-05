export type ReconciliationStatus = 'in_progress' | 'completed' | 'discrepancy' | 'cancelled';

export type MatchType = 'exact' | 'fuzzy' | 'manual' | 'unmatched';

export interface Reconciliation {
  id: string;
  bankAccountId: string;
  statementDate: Date;
  endingBalance: number;
  reconciledBy: string | null;
  reconciledAt: Date | null;
  status: ReconciliationStatus;
  totalTransactions: number;
  matchedTransactions: number;
  unmatchedTransactions: number;
  varianceAmount: number;
  notes: string | null;
  createdAt: Date;
}

export interface ReconciliationItem {
  id: string;
  reconciliationId: string;
  bankTransactionId: string | null;
  journalEntryId: string | null;
  matchType: MatchType;
  matchScore: number | null;
  isManuallyMatched: boolean;
  matchedBy: string | null;
  matchedAt: Date | null;
  notes: string | null;
  createdAt: Date;
}

export interface CreateReconciliationRequest {
  bankAccountId: string;
  statementDate: Date;
  endingBalance: number;
  notes?: string;
}

export interface ReconciliationReport {
  reconciliationId: string;
  bankAccount: {
    id: string;
    bankName: string;
    accountName: string;
    accountNumberLastFour: string | null;
  };
  statementDate: Date;
  beginningBalance: number;
  endingBalance: number;
  totalCredits: number;
  totalDebits: number;
  matchedItems: number;
  unmatchedItems: number;
  variance: number;
  items: ReconciliationItem[];
  generatedAt: Date;
}

export interface UnreconciledItem {
  bankTransaction: {
    id: string;
    transactionDate: Date;
    description: string;
    amount: number;
    transactionType: string;
  };
  journalEntry: {
    id: string;
    entryDate: Date;
    description: string;
    totalDebit: number;
    totalCredit: number;
  } | null;
  matchScore: number | null;
  daysUnreconciled: number;
}
