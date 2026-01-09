/**
 * Chart of Accounts Module
 * 
 * Manages the chart of accounts - the foundation of double-entry bookkeeping.
 * Provides GAAP-compliant account structures and hierarchical organization.
 * 
 * @module tools/accounting/chart-of-accounts
 */

import { DatabaseManager, getDatabase } from '../shared/database.js';
import { AccountType, NORMAL_BALANCE, SMALL_BUSINESS_CHART_OF_ACCOUNTS, runMigrations } from '../shared/schema.js';
import { Money } from '../shared/money.js';

export interface Account {
  id: number;
  code: string;
  name: string;
  type: AccountType;
  parentId: number | null;
  description: string | null;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface AccountBalance {
  accountId: number;
  balance: Money;
  lastUpdated: Date;
}

export interface AccountWithBalance extends Account {
  balance: Money;
}

export interface CreateAccountInput {
  code: string;
  name: string;
  type: AccountType;
  parentId?: number | null;
  description?: string;
}

export interface UpdateAccountInput {
  name?: string;
  description?: string;
  isActive?: boolean;
}

/**
 * Chart of Accounts Manager
 * 
 * Handles all account-related operations including creation, retrieval,
 * hierarchy management, and balance tracking.
 */
export class ChartOfAccounts {
  private db: DatabaseManager;

  constructor(db?: DatabaseManager) {
    this.db = db || getDatabase();
    runMigrations(this.db);
  }

  /**
   * Create a new account
   */
  createAccount(input: CreateAccountInput): Account {
    // Validate parent exists if provided
    if (input.parentId) {
      const parent = this.getAccountById(input.parentId);
      if (!parent) {
        throw new Error(`Parent account with ID ${input.parentId} not found`);
      }
      // Parent and child must have same type
      if (parent.type !== input.type) {
        throw new Error(`Account type must match parent account type (${parent.type})`);
      }
    }

    // Check for duplicate code
    const existing = this.getAccountByCode(input.code);
    if (existing) {
      throw new Error(`Account with code ${input.code} already exists`);
    }

    const stmt = this.db.prepare(`
      INSERT INTO accounts (code, name, type, parent_id, description)
      VALUES (?, ?, ?, ?, ?)
    `);

    const result = stmt.run(
      input.code,
      input.name,
      input.type,
      input.parentId || null,
      input.description || null
    );

    // Initialize balance record
    this.db.prepare(`
      INSERT INTO account_balances (account_id, balance_cents, currency)
      VALUES (?, 0, 'USD')
    `).run(result.lastInsertRowid);

    return this.getAccountById(Number(result.lastInsertRowid))!;
  }

  /**
   * Get account by ID
   */
  getAccountById(id: number): Account | null {
    const row = this.db.prepare(`
      SELECT id, code, name, type, parent_id, description, is_active, created_at, updated_at
      FROM accounts WHERE id = ?
    `).get(id) as any;

    return row ? this.mapRowToAccount(row) : null;
  }

  /**
   * Get account by code
   */
  getAccountByCode(code: string): Account | null {
    const row = this.db.prepare(`
      SELECT id, code, name, type, parent_id, description, is_active, created_at, updated_at
      FROM accounts WHERE code = ?
    `).get(code) as any;

    return row ? this.mapRowToAccount(row) : null;
  }

  /**
   * Get all accounts
   */
  getAllAccounts(includeInactive = false): Account[] {
    const sql = includeInactive
      ? 'SELECT * FROM accounts ORDER BY code'
      : 'SELECT * FROM accounts WHERE is_active = 1 ORDER BY code';
    
    const rows = this.db.prepare(sql).all() as any[];
    return rows.map(this.mapRowToAccount);
  }

  /**
   * Get accounts by type
   */
  getAccountsByType(type: AccountType, includeInactive = false): Account[] {
    const sql = includeInactive
      ? 'SELECT * FROM accounts WHERE type = ? ORDER BY code'
      : 'SELECT * FROM accounts WHERE type = ? AND is_active = 1 ORDER BY code';
    
    const rows = this.db.prepare(sql).all(type) as any[];
    return rows.map(this.mapRowToAccount);
  }

  /**
   * Get child accounts of a parent
   */
  getChildAccounts(parentId: number): Account[] {
    const rows = this.db.prepare(`
      SELECT * FROM accounts WHERE parent_id = ? AND is_active = 1 ORDER BY code
    `).all(parentId) as any[];
    
    return rows.map(this.mapRowToAccount);
  }

  /**
   * Get account with its current balance
   */
  getAccountWithBalance(id: number): AccountWithBalance | null {
    const account = this.getAccountById(id);
    if (!account) return null;

    const balanceRow = this.db.prepare(`
      SELECT balance_cents, currency FROM account_balances WHERE account_id = ?
    `).get(id) as any;

    const balance = balanceRow
      ? Money.fromCents(balanceRow.balance_cents, balanceRow.currency)
      : Money.zero();

    return { ...account, balance };
  }

  /**
   * Update an account
   */
  updateAccount(id: number, input: UpdateAccountInput): Account {
    const account = this.getAccountById(id);
    if (!account) {
      throw new Error(`Account with ID ${id} not found`);
    }

    const updates: string[] = [];
    const values: any[] = [];

    if (input.name !== undefined) {
      updates.push('name = ?');
      values.push(input.name);
    }
    if (input.description !== undefined) {
      updates.push('description = ?');
      values.push(input.description);
    }
    if (input.isActive !== undefined) {
      updates.push('is_active = ?');
      values.push(input.isActive ? 1 : 0);
    }

    if (updates.length === 0) {
      return account;
    }

    updates.push('updated_at = CURRENT_TIMESTAMP');
    values.push(id);

    this.db.prepare(`
      UPDATE accounts SET ${updates.join(', ')} WHERE id = ?
    `).run(...values);

    return this.getAccountById(id)!;
  }

  /**
   * Deactivate an account (soft delete)
   */
  deactivateAccount(id: number): void {
    const account = this.getAccountById(id);
    if (!account) {
      throw new Error(`Account with ID ${id} not found`);
    }

    // Check if account has balance
    const balance = this.getAccountWithBalance(id);
    if (balance && !balance.balance.isZero()) {
      throw new Error('Cannot deactivate account with non-zero balance');
    }

    // Check for child accounts
    const children = this.getChildAccounts(id);
    if (children.length > 0) {
      throw new Error('Cannot deactivate account with child accounts');
    }

    this.db.prepare('UPDATE accounts SET is_active = 0, updated_at = CURRENT_TIMESTAMP WHERE id = ?').run(id);
  }

  /**
   * Get the normal balance type for an account
   */
  getNormalBalance(accountId: number): 'DEBIT' | 'CREDIT' {
    const account = this.getAccountById(accountId);
    if (!account) {
      throw new Error(`Account with ID ${accountId} not found`);
    }
    return NORMAL_BALANCE[account.type];
  }

  /**
   * Get account hierarchy as a tree structure
   */
  getAccountTree(): Map<string, Account & { children: Account[] }> {
    const accounts = this.getAllAccounts();
    const tree = new Map<string, Account & { children: Account[] }>();
    const rootAccounts: (Account & { children: Account[] })[] = [];

    // Create nodes with children array
    for (const account of accounts) {
      tree.set(account.code, { ...account, children: [] });
    }

    // Build hierarchy
    for (const account of accounts) {
      if (account.parentId) {
        const parent = accounts.find(a => a.id === account.parentId);
        if (parent) {
          tree.get(parent.code)!.children.push(tree.get(account.code)!);
        }
      } else {
        rootAccounts.push(tree.get(account.code)!);
      }
    }

    return tree;
  }

  /**
   * Initialize chart of accounts with small business template
   */
  initializeWithTemplate(): void {
    const existingAccounts = this.getAllAccounts(true);
    if (existingAccounts.length > 0) {
      throw new Error('Chart of accounts already has accounts. Cannot initialize with template.');
    }

    // First pass: create parent accounts (those with null parent)
    const accountsWithParent = SMALL_BUSINESS_CHART_OF_ACCOUNTS.filter(a => a.parent !== null);
    const accountsWithoutParent = SMALL_BUSINESS_CHART_OF_ACCOUNTS.filter(a => a.parent === null);

    // Create root accounts
    for (const template of accountsWithoutParent) {
      this.createAccount({
        code: template.code,
        name: template.name,
        type: template.type,
        parentId: null,
      });
    }

    // Create child accounts (may need multiple passes for deep hierarchies)
    let remaining = [...accountsWithParent];
    let maxIterations = 10;

    while (remaining.length > 0 && maxIterations > 0) {
      const created: string[] = [];

      for (const template of remaining) {
        const parentAccount = this.getAccountByCode(template.parent!);
        if (parentAccount) {
          this.createAccount({
            code: template.code,
            name: template.name,
            type: template.type,
            parentId: parentAccount.id,
          });
          created.push(template.code);
        }
      }

      remaining = remaining.filter(t => !created.includes(t.code));
      maxIterations--;
    }
  }

  /**
   * Map database row to Account object
   */
  private mapRowToAccount(row: any): Account {
    return {
      id: row.id,
      code: row.code,
      name: row.name,
      type: row.type as AccountType,
      parentId: row.parent_id,
      description: row.description,
      isActive: row.is_active === 1,
      createdAt: new Date(row.created_at),
      updatedAt: new Date(row.updated_at),
    };
  }
}

export default ChartOfAccounts;
