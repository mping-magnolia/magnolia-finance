import { v4 as uuidv4 } from 'uuid';
import { getDatabase } from '../../../shared/utils/database.service';
import {
  Account,
  AccountType,
  AccountStatus,
  AccountBalance,
  AccountHierarchy,
  CreateAccountRequest,
  UpdateAccountRequest,
  AccountBalanceHistory,
  TrialBalance,
  AccountTemplate
} from '../interfaces';
import { ServiceResult } from '../../../shared/interfaces';

export class AccountService {
  private db = getDatabase();

  async createAccount(request: CreateAccountRequest, userId: string): Promise<ServiceResult<Account>> {
    try {
      const accountNumber = this.generateAccountNumber(request.type, request.accountNumber);
      const id = uuidv4();
      const now = new Date().toISOString();

      const stmt = this.db.prepare(`
        INSERT INTO accounts (id, account_number, name, type, parent_account_id, status, currency, description, balance, is_system_account, metadata, created_at, updated_at, created_by)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `);

      stmt.run(
        id,
        accountNumber,
        request.name,
        request.type,
        request.parentAccountId || null,
        'active',
        request.currency || 'USD',
        request.description || '',
        0,
        request.isSystemAccount ? 1 : 0,
        JSON.stringify(request.metadata || {}),
        now,
        now,
        userId
      );

      const account = this.getAccountById(id);
      return { success: true, data: account! };
    } catch (error) {
      return { success: false, error: (error as Error).message, code: 'ACCOUNT_CREATE_ERROR' };
    }
  }

  getAccountById(id: string): Account | null {
    const stmt = this.db.prepare('SELECT * FROM accounts WHERE id = ?');
    const row = stmt.get(id) as Record<string, unknown> | undefined;

    if (!row) return null;

    return this.mapRowToAccount(row);
  }

  async getAccountByNumber(accountNumber: string): Promise<Account | null> {
    const stmt = this.db.prepare('SELECT * FROM accounts WHERE account_number = ?');
    const row = stmt.get(accountNumber) as Record<string, unknown> | undefined;

    if (!row) return null;

    return this.mapRowToAccount(row);
  }

  async updateAccount(id: string, request: UpdateAccountRequest, userId: string): Promise<ServiceResult<Account>> {
    try {
      const existing = await this.getAccountById(id);
      if (!existing) {
        return { success: false, error: 'Account not found', code: 'ACCOUNT_NOT_FOUND' };
      }

      const updates: string[] = [];
      const values: unknown[] = [];

      if (request.name !== undefined) {
        updates.push('name = ?');
        values.push(request.name);
      }
      if (request.parentAccountId !== undefined) {
        if (request.parentAccountId === id) {
          return { success: false, error: 'Account cannot be its own parent', code: 'INVALID_PARENT_ACCOUNT' };
        }
        updates.push('parent_account_id = ?');
        values.push(request.parentAccountId);
      }
      if (request.status !== undefined) {
        updates.push('status = ?');
        values.push(request.status);
      }
      if (request.currency !== undefined) {
        updates.push('currency = ?');
        values.push(request.currency);
      }
      if (request.description !== undefined) {
        updates.push('description = ?');
        values.push(request.description);
      }
      if (request.metadata !== undefined) {
        updates.push('metadata = ?');
        values.push(JSON.stringify(request.metadata));
      }

      if (updates.length === 0) {
        return { success: true, data: existing };
      }

      updates.push('updated_at = ?');
      values.push(new Date().toISOString());
      values.push(id);

      const stmt = this.db.prepare(`
        UPDATE accounts SET ${updates.join(', ')} WHERE id = ?
      `);

      stmt.run(...values);

      const account = this.getAccountById(id);
      return { success: true, data: account! };
    } catch (error) {
      return { success: false, error: (error as Error).message, code: 'ACCOUNT_UPDATE_ERROR' };
    }
  }

  async deleteAccount(id: string): Promise<ServiceResult<void>> {
    try {
      const account = await this.getAccountById(id);
      if (!account) {
        return { success: false, error: 'Account not found', code: 'ACCOUNT_NOT_FOUND' };
      }

      if (account.isSystemAccount) {
        return { success: false, error: 'Cannot delete system account', code: 'SYSTEM_ACCOUNT_DELETE' };
      }

      const childAccounts = this.db.prepare('SELECT id FROM accounts WHERE parent_account_id = ?').all(id);
      if (childAccounts.length > 0) {
        return { success: false, error: 'Cannot delete account with child accounts', code: 'ACCOUNT_HAS_CHILDREN' };
      }

      const stmt = this.db.prepare('DELETE FROM accounts WHERE id = ?');
      stmt.run(id);

      return { success: true };
    } catch (error) {
      return { success: false, error: (error as Error).message, code: 'ACCOUNT_DELETE_ERROR' };
    }
  }

  async listAccounts(filters?: { type?: AccountType; status?: AccountStatus; parentId?: string | null }): Promise<Account[]> {
    let query = 'SELECT * FROM accounts WHERE 1=1';
    const params: unknown[] = [];

    if (filters?.type) {
      query += ' AND type = ?';
      params.push(filters.type);
    }
    if (filters?.status) {
      query += ' AND status = ?';
      params.push(filters.status);
    }
    if (filters?.parentId !== undefined) {
      if (filters.parentId === null) {
        query += ' AND parent_account_id IS NULL';
      } else {
        query += ' AND parent_account_id = ?';
        params.push(filters.parentId);
      }
    }

    query += ' ORDER BY account_number ASC';

    const stmt = this.db.prepare(query);
    const rows = stmt.all(...params) as Record<string, unknown>[];

    return rows.map(row => this.mapRowToAccount(row));
  }

  getAccountHierarchy(parentId: string | null = null, level: number = 0): AccountHierarchy[] {
    const stmt = this.db.prepare('SELECT * FROM accounts WHERE parent_account_id <=> ? ORDER BY account_number ASC');
    const rows = stmt.all(parentId) as Record<string, unknown>[];

    return rows.map(row => {
      const account = this.mapRowToAccount(row);
      const children = this.getAccountHierarchy(account.id, level + 1);
      return {
        account,
        children,
        level,
        path: this.buildAccountPath(account)
      };
    });
  }

  getAccountBalance(accountId: string, asOfDate?: Date): AccountBalance | null {
    const account = this.getAccountById(accountId);
    if (!account) return null;

    return {
      accountId: account.id,
      accountNumber: account.accountNumber,
      accountName: account.name,
      accountType: account.type,
      balance: account.balance,
      currency: account.currency,
      asOfDate: asOfDate || new Date()
    };
  }

  async getTrialBalance(asOfDate?: Date): Promise<TrialBalance> {
    const stmt = this.db.prepare(`
      SELECT id, account_number, name, type, balance, currency
      FROM accounts
      WHERE status = 'active'
      ORDER BY account_number ASC
    `);

    const rows = stmt.all() as Record<string, unknown>[];

    const accounts: AccountBalance[] = rows.map(row => ({
      accountId: row.id as string,
      accountNumber: row.account_number as string,
      accountName: row.name as string,
      accountType: row.type as AccountType,
      balance: row.balance as number,
      currency: row.currency as string,
      asOfDate: asOfDate || new Date()
    }));

    const totalDebits = accounts
      .filter(a => ['asset', 'expense'].includes(a.accountType))
      .reduce((sum, a) => sum + Math.abs(a.balance), 0);

    const totalCredits = accounts
      .filter(a => ['liability', 'equity', 'revenue'].includes(a.accountType))
      .reduce((sum, a) => sum + Math.abs(a.balance), 0);

    return {
      asOfDate: asOfDate || new Date(),
      accounts,
      totalDebits,
      totalCredits,
      isBalanced: Math.abs(totalDebits - totalCredits) < 0.01
    };
  }

  async updateAccountBalance(accountId: string, amount: number, isDebit: boolean): Promise<void> {
    const sign = isDebit ? 1 : -1;
    const stmt = this.db.prepare(`
      UPDATE accounts SET balance = balance + ?, updated_at = ? WHERE id = ?
    `);
    stmt.run(amount * sign, new Date().toISOString(), accountId);
  }

  async getBalanceHistory(accountId: string, startDate: Date, endDate: Date): Promise<AccountBalanceHistory[]> {
    const stmt = this.db.prepare(`
      SELECT * FROM account_balance_history
      WHERE account_id = ? AND period_start >= ? AND period_end <= ?
      ORDER BY period_start ASC
    `);

    const rows = stmt.all(accountId, startDate.toISOString(), endDate.toISOString()) as Record<string, unknown>[];

    return rows.map(row => ({
      accountId: row.account_id as string,
      periodStart: new Date(row.period_start as string),
      periodEnd: new Date(row.period_end as string),
      openingBalance: row.opening_balance as number,
      closingBalance: row.closing_balance as number,
      debits: row.debits as number,
      credits: row.credits as number
    }));
  }

  async initializeDefaultAccounts(userId: string): Promise<void> {
    const defaultAccounts: CreateAccountRequest[] = [
      { accountNumber: '1000', name: 'Cash', type: 'asset', description: 'Cash and cash equivalents' },
      { accountNumber: '1010', name: 'Accounts Receivable', type: 'asset', description: 'Trade receivables' },
      { accountNumber: '1020', name: 'Inventory', type: 'asset', description: 'Inventory assets' },
      { accountNumber: '1200', name: 'Fixed Assets', type: 'asset', description: 'Property, plant and equipment' },
      { accountNumber: '2000', name: 'Accounts Payable', type: 'liability', description: 'Trade payables' },
      { accountNumber: '2100', name: 'Notes Payable', type: 'liability', description: 'Notes and loans payable' },
      { accountNumber: '3000', name: 'Common Stock', type: 'equity', description: 'Common stock issued' },
      { accountNumber: '3100', name: 'Retained Earnings', type: 'equity', description: 'Accumulated profits' },
      { accountNumber: '4000', name: 'Sales Revenue', type: 'revenue', description: 'Revenue from sales' },
      { accountNumber: '5000', name: 'Cost of Goods Sold', type: 'expense', description: 'Direct costs of goods sold' },
      { accountNumber: '6000', name: 'Operating Expenses', type: 'expense', description: 'General operating expenses' },
      { accountNumber: '6100', name: 'Salaries and Wages', type: 'expense', description: 'Employee compensation' },
      { accountNumber: '6200', name: 'Rent Expense', type: 'expense', description: 'Office and facility rent' },
      { accountNumber: '6300', name: 'Utilities Expense', type: 'expense', description: 'Utility costs' },
      { accountNumber: '6400', name: 'Marketing Expense', type: 'expense', description: 'Marketing and advertising costs' }
    ];

    for (const account of defaultAccounts) {
      await this.createAccount(account, userId);
    }
  }

  private generateAccountNumber(type: AccountType, prefix?: string): string {
    if (prefix) return prefix;

    const typeMap: Record<AccountType, string> = {
      asset: '1',
      liability: '2',
      equity: '3',
      revenue: '4',
      expense: '5'
    };

    const typePrefix = typeMap[type];
    const maxStmt = this.db.prepare(`SELECT MAX(CAST(SUBSTR(account_number, ${typePrefix.length + 1}) AS INTEGER)) as max_num FROM accounts WHERE account_number LIKE ?`);
    const maxRow = maxStmt.get(`${typePrefix}%`) as { max_num: number | null } | undefined;
    const nextNum = (maxRow?.max_num || 0) + 1;

    return `${typePrefix}${nextNum.toString().padStart(4, '0')}`;
  }

  private mapRowToAccount(row: Record<string, unknown>): Account {
    return {
      id: row.id as string,
      accountNumber: row.account_number as string,
      name: row.name as string,
      type: row.type as AccountType,
      parentAccountId: row.parent_account_id as string | null,
      status: row.status as AccountStatus,
      currency: row.currency as string,
      description: row.description as string,
      balance: row.balance as number,
      createdAt: new Date(row.created_at as string),
      updatedAt: new Date(row.updated_at as string),
      createdBy: row.created_by as string,
      isSystemAccount: (row.is_system_account as number) === 1,
      metadata: row.metadata ? JSON.parse(row.metadata as string) : {}
    };
  }

  private buildAccountPath(account: Account): string {
    return account.accountNumber;
  }
}

export const accountService = new AccountService();
