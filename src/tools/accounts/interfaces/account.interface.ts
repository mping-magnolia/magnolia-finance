export type AccountType = 'asset' | 'liability' | 'equity' | 'revenue' | 'expense';

export type AccountStatus = 'active' | 'inactive' | 'suspended';

export interface Account {
  id: string;
  accountNumber: string;
  name: string;
  type: AccountType;
  parentAccountId: string | null;
  status: AccountStatus;
  currency: string;
  description: string;
  balance: number;
  createdAt: Date;
  updatedAt: Date;
  createdBy: string;
  isSystemAccount: boolean;
  metadata: Record<string, unknown>;
}

export interface AccountBalance {
  accountId: string;
  accountNumber: string;
  accountName: string;
  accountType: AccountType;
  balance: number;
  currency: string;
  asOfDate: Date;
}

export interface AccountHierarchy {
  account: Account;
  children: AccountHierarchy[];
  level: number;
  path: string;
}

export interface AccountTemplate {
  id: string;
  name: string;
  description: string;
  standard: 'GAAP' | 'IFRS' | 'CUSTOM';
  accounts: Omit<Account, 'id' | 'createdAt' | 'updatedAt' | 'createdBy'>[];
}

export interface CreateAccountRequest {
  accountNumber: string;
  name: string;
  type: AccountType;
  parentAccountId?: string | null;
  currency?: string;
  description?: string;
  isSystemAccount?: boolean;
  metadata?: Record<string, unknown>;
}

export interface UpdateAccountRequest {
  name?: string;
  parentAccountId?: string | null;
  status?: AccountStatus;
  currency?: string;
  description?: string;
  metadata?: Record<string, unknown>;
}

export interface AccountBalanceHistory {
  accountId: string;
  periodStart: Date;
  periodEnd: Date;
  openingBalance: number;
  closingBalance: number;
  debits: number;
  credits: number;
}

export interface TrialBalance {
  asOfDate: Date;
  accounts: AccountBalance[];
  totalDebits: number;
  totalCredits: number;
  isBalanced: boolean;
}
