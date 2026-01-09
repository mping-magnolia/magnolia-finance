/**
 * Double-Entry Accounting Engine
 * 
 * Core engine for double-entry bookkeeping. Ensures all transactions
 * balance (debits = credits) and maintains audit trail.
 * 
 * @module tools/accounting/double-entry-engine
 */

import { DatabaseManager, getDatabase } from '../shared/database.js';
import { runMigrations } from '../shared/schema.js';
import { Money, Currency } from '../shared/money.js';
import { ChartOfAccounts, Account } from './chart-of-accounts.js';

export interface JournalEntry {
  id: number;
  entryDate: Date;
  description: string;
  reference: string | null;
  source: string | null;
  isPosted: boolean;
  isReversed: boolean;
  reversedById: number | null;
  createdBy: string | null;
  createdAt: Date;
  lines: JournalLine[];
}

export interface JournalLine {
  id: number;
  entryId: number;
  accountId: number;
  debit: Money;
  credit: Money;
  memo: string | null;
  account?: Account;
}

export interface JournalEntryInput {
  entryDate: Date;
  description: string;
  reference?: string;
  source?: string;
  createdBy?: string;
  lines: JournalLineInput[];
}

export interface JournalLineInput {
  accountId: number;
  debit?: Money;
  credit?: Money;
  memo?: string;
}

/**
 * Double-Entry Accounting Engine
 * 
 * Manages journal entries with strict double-entry validation.
 * All entries must balance (total debits = total credits).
 */
export class DoubleEntryEngine {
  private db: DatabaseManager;
  private chartOfAccounts: ChartOfAccounts;
  private currency: Currency;

  constructor(db?: DatabaseManager, currency: Currency = 'USD') {
    this.db = db || getDatabase();
    this.currency = currency;
    runMigrations(this.db);
    this.chartOfAccounts = new ChartOfAccounts(this.db);
  }

  /**
   * Create a new journal entry (not posted)
   */
  createEntry(input: JournalEntryInput): JournalEntry {
    // Validate the entry
    this.validateEntry(input);

    const entry = this.db.transaction(() => {
      // Insert journal entry
      const entryStmt = this.db.prepare(`
        INSERT INTO journal_entries (entry_date, description, reference, source, created_by, is_posted)
        VALUES (?, ?, ?, ?, ?, 0)
      `);

      const result = entryStmt.run(
        input.entryDate.toISOString().split('T')[0],
        input.description,
        input.reference || null,
        input.source || null,
        input.createdBy || null
      );

      const entryId = Number(result.lastInsertRowid);

      // Insert journal lines
      const lineStmt = this.db.prepare(`
        INSERT INTO journal_lines (entry_id, account_id, debit_cents, credit_cents, memo)
        VALUES (?, ?, ?, ?, ?)
      `);

      for (const line of input.lines) {
        lineStmt.run(
          entryId,
          line.accountId,
          line.debit?.cents || 0,
          line.credit?.cents || 0,
          line.memo || null
        );
      }

      // Log to audit trail
      this.logAudit('journal_entries', entryId, 'INSERT', null, JSON.stringify({
        description: input.description,
        lines: input.lines.length,
      }));

      return this.getEntryById(entryId)!;
    });

    return entry;
  }

  /**
   * Post a journal entry (makes it permanent and updates account balances)
   */
  postEntry(entryId: number): JournalEntry {
    const entry = this.getEntryById(entryId);
    if (!entry) {
      throw new Error(`Journal entry ${entryId} not found`);
    }
    if (entry.isPosted) {
      throw new Error(`Journal entry ${entryId} is already posted`);
    }
    if (entry.isReversed) {
      throw new Error(`Cannot post a reversed journal entry`);
    }

    this.db.transaction(() => {
      // Mark as posted
      this.db.prepare('UPDATE journal_entries SET is_posted = 1 WHERE id = ?').run(entryId);

      // Update account balances
      for (const line of entry.lines) {
        const normalBalance = this.chartOfAccounts.getNormalBalance(line.accountId);
        let balanceChange = 0;

        if (normalBalance === 'DEBIT') {
          // Debits increase, credits decrease
          balanceChange = line.debit.cents - line.credit.cents;
        } else {
          // Credits increase, debits decrease
          balanceChange = line.credit.cents - line.debit.cents;
        }

        this.db.prepare(`
          UPDATE account_balances 
          SET balance_cents = balance_cents + ?, last_updated = CURRENT_TIMESTAMP
          WHERE account_id = ?
        `).run(balanceChange, line.accountId);
      }

      // Log to audit trail
      this.logAudit('journal_entries', entryId, 'UPDATE', 
        JSON.stringify({ is_posted: false }), 
        JSON.stringify({ is_posted: true })
      );
    });

    return this.getEntryById(entryId)!;
  }

  /**
   * Reverse a posted journal entry (creates a reversing entry)
   */
  reverseEntry(entryId: number, reversalDate: Date, reason: string): JournalEntry {
    const entry = this.getEntryById(entryId);
    if (!entry) {
      throw new Error(`Journal entry ${entryId} not found`);
    }
    if (!entry.isPosted) {
      throw new Error(`Cannot reverse an unposted journal entry`);
    }
    if (entry.isReversed) {
      throw new Error(`Journal entry ${entryId} is already reversed`);
    }

    // Create reversing entry (swap debits and credits)
    const reversalLines: JournalLineInput[] = entry.lines.map(line => ({
      accountId: line.accountId,
      debit: line.credit.isZero() ? undefined : line.credit,
      credit: line.debit.isZero() ? undefined : line.debit,
      memo: `Reversal: ${line.memo || ''}`,
    }));

    const reversalEntry = this.createEntry({
      entryDate: reversalDate,
      description: `Reversal of entry #${entryId}: ${reason}`,
      reference: `REV-${entryId}`,
      source: 'REVERSAL',
      lines: reversalLines,
    });

    // Post the reversal
    this.postEntry(reversalEntry.id);

    // Mark original as reversed
    this.db.prepare(`
      UPDATE journal_entries 
      SET is_reversed = 1, reversed_by_id = ?
      WHERE id = ?
    `).run(reversalEntry.id, entryId);

    return reversalEntry;
  }

  /**
   * Get journal entry by ID
   */
  getEntryById(id: number): JournalEntry | null {
    const row = this.db.prepare(`
      SELECT * FROM journal_entries WHERE id = ?
    `).get(id) as any;

    if (!row) return null;

    const lines = this.db.prepare(`
      SELECT jl.*, a.code as account_code, a.name as account_name, a.type as account_type
      FROM journal_lines jl
      JOIN accounts a ON jl.account_id = a.id
      WHERE jl.entry_id = ?
      ORDER BY jl.id
    `).all(id) as any[];

    return this.mapRowToEntry(row, lines);
  }

  /**
   * Get journal entries for a date range
   */
  getEntriesByDateRange(startDate: Date, endDate: Date, postedOnly = true): JournalEntry[] {
    const sql = postedOnly
      ? 'SELECT * FROM journal_entries WHERE entry_date BETWEEN ? AND ? AND is_posted = 1 ORDER BY entry_date, id'
      : 'SELECT * FROM journal_entries WHERE entry_date BETWEEN ? AND ? ORDER BY entry_date, id';

    const rows = this.db.prepare(sql).all(
      startDate.toISOString().split('T')[0],
      endDate.toISOString().split('T')[0]
    ) as any[];

    return rows.map(row => {
      const lines = this.db.prepare(`
        SELECT jl.*, a.code as account_code, a.name as account_name, a.type as account_type
        FROM journal_lines jl
        JOIN accounts a ON jl.account_id = a.id
        WHERE jl.entry_id = ?
        ORDER BY jl.id
      `).all(row.id) as any[];
      return this.mapRowToEntry(row, lines);
    });
  }

  /**
   * Get journal entries for a specific account
   */
  getEntriesByAccount(accountId: number, startDate?: Date, endDate?: Date): JournalEntry[] {
    let sql = `
      SELECT DISTINCT je.*
      FROM journal_entries je
      JOIN journal_lines jl ON je.id = jl.entry_id
      WHERE jl.account_id = ? AND je.is_posted = 1
    `;
    const params: any[] = [accountId];

    if (startDate) {
      sql += ' AND je.entry_date >= ?';
      params.push(startDate.toISOString().split('T')[0]);
    }
    if (endDate) {
      sql += ' AND je.entry_date <= ?';
      params.push(endDate.toISOString().split('T')[0]);
    }

    sql += ' ORDER BY je.entry_date, je.id';

    const rows = this.db.prepare(sql).all(...params) as any[];

    return rows.map(row => {
      const lines = this.db.prepare(`
        SELECT jl.*, a.code as account_code, a.name as account_name, a.type as account_type
        FROM journal_lines jl
        JOIN accounts a ON jl.account_id = a.id
        WHERE jl.entry_id = ?
        ORDER BY jl.id
      `).all(row.id) as any[];
      return this.mapRowToEntry(row, lines);
    });
  }

  /**
   * Validate a journal entry
   */
  private validateEntry(input: JournalEntryInput): void {
    if (!input.description || input.description.trim() === '') {
      throw new Error('Journal entry description is required');
    }

    if (!input.lines || input.lines.length < 2) {
      throw new Error('Journal entry must have at least 2 lines');
    }

    // Calculate totals
    let totalDebits = Money.zero(this.currency);
    let totalCredits = Money.zero(this.currency);

    for (const line of input.lines) {
      // Validate account exists
      const account = this.chartOfAccounts.getAccountById(line.accountId);
      if (!account) {
        throw new Error(`Account ${line.accountId} not found`);
      }
      if (!account.isActive) {
        throw new Error(`Account ${account.code} is inactive`);
      }

      // Each line must have either debit or credit (not both, not neither)
      const hasDebit = line.debit && !line.debit.isZero();
      const hasCredit = line.credit && !line.credit.isZero();

      if (hasDebit && hasCredit) {
        throw new Error(`Line for account ${account.code} cannot have both debit and credit`);
      }
      if (!hasDebit && !hasCredit) {
        throw new Error(`Line for account ${account.code} must have either debit or credit`);
      }

      if (hasDebit) {
        totalDebits = totalDebits.add(line.debit!);
      }
      if (hasCredit) {
        totalCredits = totalCredits.add(line.credit!);
      }
    }

    // Entry must balance
    if (!totalDebits.equals(totalCredits)) {
      throw new Error(
        `Journal entry does not balance. Debits: ${totalDebits.format()}, Credits: ${totalCredits.format()}`
      );
    }
  }

  /**
   * Create a simple two-line entry (convenience method)
   */
  createSimpleEntry(
    date: Date,
    description: string,
    debitAccountId: number,
    creditAccountId: number,
    amount: Money,
    reference?: string
  ): JournalEntry {
    return this.createEntry({
      entryDate: date,
      description,
      reference,
      lines: [
        { accountId: debitAccountId, debit: amount },
        { accountId: creditAccountId, credit: amount },
      ],
    });
  }

  /**
   * Log to audit trail
   */
  private logAudit(
    tableName: string,
    recordId: number,
    action: 'INSERT' | 'UPDATE' | 'DELETE',
    oldValue: string | null,
    newValue: string | null
  ): void {
    this.db.prepare(`
      INSERT INTO audit_log (table_name, record_id, action, old_value, new_value)
      VALUES (?, ?, ?, ?, ?)
    `).run(tableName, recordId, action, oldValue, newValue);
  }

  /**
   * Map database row to JournalEntry object
   */
  private mapRowToEntry(row: any, lineRows: any[]): JournalEntry {
    return {
      id: row.id,
      entryDate: new Date(row.entry_date),
      description: row.description,
      reference: row.reference,
      source: row.source,
      isPosted: row.is_posted === 1,
      isReversed: row.is_reversed === 1,
      reversedById: row.reversed_by_id,
      createdBy: row.created_by,
      createdAt: new Date(row.created_at),
      lines: lineRows.map(lr => ({
        id: lr.id,
        entryId: lr.entry_id,
        accountId: lr.account_id,
        debit: Money.fromCents(lr.debit_cents, this.currency),
        credit: Money.fromCents(lr.credit_cents, this.currency),
        memo: lr.memo,
        account: lr.account_code ? {
          id: lr.account_id,
          code: lr.account_code,
          name: lr.account_name,
          type: lr.account_type,
          parentId: null,
          description: null,
          isActive: true,
          createdAt: new Date(),
          updatedAt: new Date(),
        } : undefined,
      })),
    };
  }
}

export default DoubleEntryEngine;
