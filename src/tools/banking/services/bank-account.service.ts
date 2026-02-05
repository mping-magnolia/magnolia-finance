import { v4 as uuidv4 } from 'uuid';
import { getDatabase } from '../../../shared/utils/database.service';
import {
  BankAccount,
  BankAccountType,
  BankAccountStatus,
  CreateBankAccountRequest,
  UpdateBankAccountRequest,
  BankAccountConnectionResult,
  SyncResult
} from '../interfaces';
import { ServiceResult } from '../../../shared/interfaces';

export class BankAccountService {
  private db = getDatabase();

  async createBankAccount(request: CreateBankAccountRequest): Promise<ServiceResult<BankAccount>> {
    try {
      const id = uuidv4();
      const now = new Date().toISOString();

      const stmt = this.db.prepare(`
        INSERT INTO bank_accounts (id, organization_id, bank_name, account_name, account_type, account_number_last_four, routing_number, current_balance, available_balance, currency_code, status, plaid_item_id, plaid_access_token_encrypted, yodlee_account_id, last_synced_at, last_statement_date, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `);

      stmt.run(
        id,
        request.organizationId,
        request.bankName,
        request.accountName,
        request.accountType,
        request.accountNumberLastFour || null,
        request.routingNumber || null,
        0,
        null,
        request.currencyCode || 'USD',
        'active',
        request.plaidItemId || null,
        request.plaidAccessTokenEncrypted || null,
        request.yodleeAccountId || null,
        null,
        null,
        now,
        now
      );

      const account = this.getBankAccountById(id);
      return { success: true, data: account! };
    } catch (error) {
      return { success: false, error: (error as Error).message, code: 'BANK_ACCOUNT_CREATE_ERROR' };
    }
  }

  getBankAccountById(id: string): BankAccount | null {
    const stmt = this.db.prepare('SELECT * FROM bank_accounts WHERE id = ?');
    const row = stmt.get(id) as Record<string, unknown> | undefined;

    if (!row) return null;

    return this.mapRowToBankAccount(row);
  }

  getBankAccountsByOrganization(organizationId: string): BankAccount[] {
    const stmt = this.db.prepare('SELECT * FROM bank_accounts WHERE organization_id = ? ORDER BY bank_name, account_name');
    const rows = stmt.all(organizationId) as Record<string, unknown>[];

    return rows.map(row => this.mapRowToBankAccount(row));
  }

  async updateBankAccount(id: string, request: UpdateBankAccountRequest): Promise<ServiceResult<BankAccount>> {
    try {
      const existing = this.getBankAccountById(id);
      if (!existing) {
        return { success: false, error: 'Bank account not found', code: 'BANK_ACCOUNT_NOT_FOUND' };
      }

      const updates: string[] = [];
      const values: unknown[] = [];

      if (request.accountName !== undefined) {
        updates.push('account_name = ?');
        values.push(request.accountName);
      }
      if (request.accountType !== undefined) {
        updates.push('account_type = ?');
        values.push(request.accountType);
      }
      if (request.status !== undefined) {
        updates.push('status = ?');
        values.push(request.status);
      }

      if (updates.length === 0) {
        return { success: true, data: existing };
      }

      updates.push('updated_at = ?');
      values.push(new Date().toISOString());
      values.push(id);

      const stmt = this.db.prepare(`
        UPDATE bank_accounts SET ${updates.join(', ')} WHERE id = ?
      `);

      stmt.run(...values);

      const account = this.getBankAccountById(id);
      return { success: true, data: account! };
    } catch (error) {
      return { success: false, error: (error as Error).message, code: 'BANK_ACCOUNT_UPDATE_ERROR' };
    }
  }

  async deleteBankAccount(id: string): Promise<ServiceResult<void>> {
    try {
      const account = this.getBankAccountById(id);
      if (!account) {
        return { success: false, error: 'Bank account not found', code: 'BANK_ACCOUNT_NOT_FOUND' };
      }

      const transactionCount = this.db.prepare('SELECT COUNT(*) as count FROM bank_transactions WHERE bank_account_id = ?').get(id) as { count: number };
      if (transactionCount.count > 0) {
        const updateStmt = this.db.prepare('UPDATE bank_accounts SET status = ?, updated_at = ? WHERE id = ?');
        updateStmt.run('disconnected', new Date().toISOString(), id);
        return { success: true };
      }

      const stmt = this.db.prepare('DELETE FROM bank_accounts WHERE id = ?');
      stmt.run(id);

      return { success: true };
    } catch (error) {
      return { success: false, error: (error as Error).message, code: 'BANK_ACCOUNT_DELETE_ERROR' };
    }
  }

  async syncAccountBalance(accountId: string): Promise<ServiceResult<void>> {
    try {
      const account = this.getBankAccountById(accountId);
      if (!account) {
        return { success: false, error: 'Bank account not found', code: 'BANK_ACCOUNT_NOT_FOUND' };
      }

      const latestTransaction = this.db.prepare(`
        SELECT SUM(CASE WHEN transaction_type = 'credit' THEN amount ELSE -amount END) as balance
        FROM bank_transactions
        WHERE bank_account_id = ?
        ORDER BY transaction_date DESC, created_at DESC
        LIMIT 1
      `).get(accountId) as { balance: number | null } | undefined;

      const newBalance = latestTransaction?.balance || 0;

      const stmt = this.db.prepare(`
        UPDATE bank_accounts SET current_balance = ?, last_synced_at = ?, updated_at = ? WHERE id = ?
      `);

      stmt.run(newBalance, new Date().toISOString(), new Date().toISOString(), accountId);

      return { success: true };
    } catch (error) {
      return { success: false, error: (error as Error).message, code: 'SYNC_ERROR' };
    }
  }

  async syncAllAccounts(organizationId: string): Promise<SyncResult[]> {
    const accounts = this.getBankAccountsByOrganization(organizationId);
    const results: SyncResult[] = [];

    for (const account of accounts) {
      if (account.status !== 'active') {
        results.push({
          accountId: account.id,
          success: false,
          transactionsImported: 0,
          newBalance: account.currentBalance,
          error: 'Account is not active'
        });
        continue;
      }

      try {
        await this.syncAccountBalance(account.id);
        const updatedAccount = this.getBankAccountById(account.id);

        results.push({
          accountId: account.id,
          success: true,
          transactionsImported: 0,
          newBalance: updatedAccount?.currentBalance || 0
        });
      } catch (error) {
        results.push({
          accountId: account.id,
          success: false,
          transactionsImported: 0,
          newBalance: account.currentBalance,
          error: (error as Error).message
        });
      }
    }

    return results;
  }

  async connectViaPlaid(publicToken: string, institutionId: string): Promise<BankAccountConnectionResult> {
    try {
      return { success: false, error: 'Plaid integration not implemented', code: 'NOT_IMPLEMENTED' };
    } catch (error) {
      return { success: false, error: (error as Error).message, code: 'PLAID_ERROR' };
    }
  }

  async connectViaYodlee(accessToken: string, accountId: string): Promise<BankAccountConnectionResult> {
    try {
      return { success: false, error: 'Yodlee integration not implemented', code: 'NOT_IMPLEMENTED' };
    } catch (error) {
      return { success: false, error: (error as Error).message, code: 'YODLEE_ERROR' };
    }
  }

  async disconnectBankAccount(accountId: string): Promise<ServiceResult<void>> {
    try {
      const stmt = this.db.prepare(`
        UPDATE bank_accounts SET status = ?, updated_at = ?, plaid_access_token_encrypted = ? WHERE id = ?
      `);

      stmt.run('disconnected', new Date().toISOString(), null, accountId);

      return { success: true };
    } catch (error) {
      return { success: false, error: (error as Error).message, code: 'DISCONNECT_ERROR' };
    }
  }

  private mapRowToBankAccount(row: Record<string, unknown>): BankAccount {
    return {
      id: row.id as string,
      organizationId: row.organization_id as string,
      bankName: row.bank_name as string,
      accountName: row.account_name as string,
      accountType: row.account_type as BankAccountType,
      accountNumberLastFour: row.account_number_last_four as string | null,
      routingNumber: row.routing_number as string | null,
      currentBalance: row.current_balance as number,
      availableBalance: row.available_balance as number | null,
      currencyCode: row.currency_code as string,
      status: row.status as BankAccountStatus,
      plaidItemId: row.plaid_item_id as string | null,
      yodleeAccountId: row.yodlee_account_id as string | null,
      lastSyncedAt: row.last_synced_at ? new Date(row.last_synced_at as string) : null,
      lastStatementDate: row.last_statement_date ? new Date(row.last_statement_date as string) : null,
      createdAt: new Date(row.created_at as string),
      updatedAt: new Date(row.updated_at as string)
    };
  }
}

export const bankAccountService = new BankAccountService();
