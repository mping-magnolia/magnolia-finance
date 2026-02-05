export type TransactionType = 'debit' | 'credit' | 'transfer' | 'fee' | 'interest' | 'adjustment';

export interface BankTransaction {
  id: string;
  bankAccountId: string;
  externalTransactionId: string;
  transactionDate: Date;
  postDate: Date | null;
  description: string;
  originalDescription: string;
  merchantName: string | null;
  amount: number;
  transactionType: TransactionType;
  category: string | null;
  subcategory: string | null;
  isPending: boolean;
  isRecurring: boolean;
  confidenceScore: number | null;
  importedAt: Date;
  createdAt: Date;
  journalEntryId: string | null;
  isReconciled: boolean;
}

export interface CreateBankTransactionRequest {
  bankAccountId: string;
  externalTransactionId: string;
  transactionDate: Date;
  postDate?: Date;
  description: string;
  originalDescription?: string;
  merchantName?: string;
  amount: number;
  transactionType: TransactionType;
  category?: string;
  subcategory?: string;
  isPending?: boolean;
}

export interface ImportResult {
  success: boolean;
  totalTransactions: number;
  importedTransactions: number;
  failedTransactions: number;
  errors: string[];
  transactions: BankTransaction[];
  importId: string;
}

export interface ColumnMapping {
  dateColumn: string;
  descriptionColumn: string;
  amountColumn: string;
  typeColumn?: string;
  debitIsPositive?: boolean;
}

export interface DuplicateTransaction {
  transactionId: string;
  duplicateIds: string[];
  matchScore: number;
  matchReason: string;
}

export interface TransactionFilter {
  bankAccountId: string;
  startDate?: Date;
  endDate?: Date;
  transactionType?: TransactionType;
  category?: string;
  minAmount?: number;
  maxAmount?: number;
  isReconciled?: boolean;
  isPending?: boolean;
}
