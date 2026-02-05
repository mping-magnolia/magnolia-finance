export type BankAccountType = 'checking' | 'savings' | 'money_market' | 'credit_card' | 'line_of_credit' | 'loan';

export type BankAccountStatus = 'active' | 'inactive' | 'error' | 'disconnected';

export interface BankAccount {
  id: string;
  organizationId: string;
  bankName: string;
  accountName: string;
  accountType: BankAccountType;
  accountNumberLastFour: string | null;
  routingNumber: string | null;
  currentBalance: number;
  availableBalance: number | null;
  currencyCode: string;
  status: BankAccountStatus;
  plaidItemId: string | null;
  yodleeAccountId: string | null;
  lastSyncedAt: Date | null;
  lastStatementDate: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateBankAccountRequest {
  organizationId: string;
  bankName: string;
  accountName: string;
  accountType: BankAccountType;
  accountNumberLastFour?: string;
  routingNumber?: string;
  currencyCode?: string;
  plaidItemId?: string;
  plaidAccessTokenEncrypted?: string;
  yodleeAccountId?: string;
}

export interface UpdateBankAccountRequest {
  accountName?: string;
  accountType?: BankAccountType;
  status?: BankAccountStatus;
}

export interface BankAccountConnectionResult {
  success: boolean;
  bankAccount?: BankAccount;
  error?: string;
  code?: string;
}

export interface SyncResult {
  accountId: string;
  success: boolean;
  transactionsImported: number;
  newBalance: number;
  error?: string;
}
