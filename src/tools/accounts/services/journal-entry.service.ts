import { v4 as uuidv4 } from 'uuid';
import { getDatabase } from '../../../shared/utils/database.service';
import { accountService } from './account.service';
import {
  JournalEntry,
  JournalEntryLine,
  JournalEntryStatus,
  EntryType,
  CreateJournalEntryRequest,
  CreateJournalEntryLineRequest,
  UpdateJournalEntryRequest,
  RecurringEntryPattern,
  JournalEntryFilter,
  JournalEntrySummary
} from '../interfaces';
import { ServiceResult } from '../../../shared/interfaces';

export class JournalEntryService {
  private db = getDatabase();

  async createJournalEntry(request: CreateJournalEntryRequest, userId: string): Promise<ServiceResult<JournalEntry>> {
    try {
      const validationResult = this.validateJournalEntry(request);
      if (!validationResult.success) {
        return { success: false, error: validationResult.error, code: validationResult.code };
      }

      const id = uuidv4();
      const entryNumber = await this.generateEntryNumber(request.entryDate);
      const now = new Date().toISOString();

      const totalDebit = request.lines
        .filter(l => l.entryType === 'debit')
        .reduce((sum, l) => sum + l.amount, 0);

      const totalCredit = request.lines
        .filter(l => l.entryType === 'credit')
        .reduce((sum, l) => sum + l.amount, 0);

      const entryStmt = this.db.prepare(`
        INSERT INTO journal_entries (id, entry_number, entry_date, fiscal_period, status, description, total_debit, total_credit, currency, is_recurring, recurring_pattern_id, is_reversal, original_entry_id, metadata, created_at, updated_at, created_by)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `);

      entryStmt.run(
        id,
        entryNumber,
        request.entryDate.toISOString(),
        request.fiscalPeriod,
        'draft',
        request.description,
        totalDebit,
        totalCredit,
        request.currency || 'USD',
        request.isRecurring ? 1 : 0,
        request.recurringPatternId || null,
        0,
        null,
        JSON.stringify({}),
        now,
        now,
        userId
      );

      for (let i = 0; i < request.lines.length; i++) {
        const line = request.lines[i];
        await this.createJournalEntryLine(id, line, i + 1);
      }

      const entry = this.getJournalEntryById(id);
      return { success: true, data: entry! };
    } catch (error) {
      return { success: false, error: (error as Error).message, code: 'JOURNAL_ENTRY_CREATE_ERROR' };
    }
  }

  private async createJournalEntryLine(journalEntryId: string, lineRequest: CreateJournalEntryLineRequest, lineNumber: number): Promise<void> {
    const lineId = uuidv4();
    const account = accountService.getAccountById(lineRequest.accountId);

    const lineStmt = this.db.prepare(`
      INSERT INTO journal_entry_lines (id, journal_entry_id, account_id, entry_type, amount, currency, description, reference_type, reference_id, line_number)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    lineStmt.run(
      lineId,
      journalEntryId,
      lineRequest.accountId,
      lineRequest.entryType,
      lineRequest.amount,
      'USD',
      lineRequest.description,
      lineRequest.referenceType || null,
      lineRequest.referenceId || null,
      lineNumber
    );
  }

  getJournalEntryById(id: string): JournalEntry | null {
    const entryStmt = this.db.prepare('SELECT * FROM journal_entries WHERE id = ?');
    const entryRow = entryStmt.get(id) as Record<string, unknown> | undefined;

    if (!entryRow) return null;

    const linesStmt = this.db.prepare('SELECT * FROM journal_entry_lines WHERE journal_entry_id = ? ORDER BY line_number ASC');
    const lineRows = linesStmt.all(id) as Record<string, unknown>[];

    return this.mapRowToJournalEntry(entryRow, lineRows);
  }

  async updateJournalEntry(id: string, request: UpdateJournalEntryRequest, userId: string): Promise<ServiceResult<JournalEntry>> {
    try {
      const existing = this.getJournalEntryById(id);
      if (!existing) {
        return { success: false, error: 'Journal entry not found', code: 'JOURNAL_ENTRY_NOT_FOUND' };
      }

      if (!['draft', 'pending_approval'].includes(existing.status)) {
        return { success: false, error: 'Cannot modify entry in current status', code: 'INVALID_ENTRY_STATUS' };
      }

      const updates: string[] = [];
      const values: unknown[] = [];

      if (request.description !== undefined) {
        updates.push('description = ?');
        values.push(request.description);
      }
      if (request.status !== undefined) {
        updates.push('status = ?');
        values.push(request.status);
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
        UPDATE journal_entries SET ${updates.join(', ')} WHERE id = ?
      `);

      stmt.run(...values);

      const entry = this.getJournalEntryById(id);
      return { success: true, data: entry! };
    } catch (error) {
      return { success: false, error: (error as Error).message, code: 'JOURNAL_ENTRY_UPDATE_ERROR' };
    }
  }

  async approveJournalEntry(id: string, approverId: string): Promise<ServiceResult<JournalEntry>> {
    try {
      const entry = this.getJournalEntryById(id);
      if (!entry) {
        return { success: false, error: 'Journal entry not found', code: 'JOURNAL_ENTRY_NOT_FOUND' };
      }

      if (entry.status !== 'pending_approval') {
        return { success: false, error: 'Entry must be pending approval', code: 'INVALID_ENTRY_STATUS' };
      }

      const stmt = this.db.prepare(`
        UPDATE journal_entries SET status = ?, approved_by = ?, approved_at = ?, updated_at = ? WHERE id = ?
      `);

      stmt.run('approved', approverId, new Date().toISOString(), new Date().toISOString(), id);

      const updated = this.getJournalEntryById(id);
      return { success: true, data: updated! };
    } catch (error) {
      return { success: false, error: (error as Error).message, code: 'JOURNAL_ENTRY_APPROVE_ERROR' };
    }
  }

  async postJournalEntry(id: string): Promise<ServiceResult<JournalEntry>> {
    try {
      const entry = this.getJournalEntryById(id);
      if (!entry) {
        return { success: false, error: 'Journal entry not found', code: 'JOURNAL_ENTRY_NOT_FOUND' };
      }

      if (entry.status !== 'approved') {
        return { success: false, error: 'Entry must be approved before posting', code: 'INVALID_ENTRY_STATUS' };
      }

      if (Math.abs(entry.totalDebit - entry.totalCredit) > 0.01) {
        return { success: false, error: 'Entry is not balanced', code: 'UNBALANCED_ENTRY' };
      }

      for (const line of entry.lines) {
        const isDebit = line.entryType === 'debit';
        accountService.updateAccountBalance(line.accountId, line.amount, isDebit);
      }

      const stmt = this.db.prepare(`
        UPDATE journal_entries SET status = ?, updated_at = ? WHERE id = ?
      `);

      stmt.run('posted', new Date().toISOString(), id);

      const posted = this.getJournalEntryById(id);
      return { success: true, data: posted! };
    } catch (error) {
      return { success: false, error: (error as Error).message, code: 'JOURNAL_ENTRY_POST_ERROR' };
    }
  }

  async reverseJournalEntry(id: string, userId: string): Promise<ServiceResult<JournalEntry>> {
    try {
      const original = this.getJournalEntryById(id);
      if (!original) {
        return { success: false, error: 'Journal entry not found', code: 'JOURNAL_ENTRY_NOT_FOUND' };
      }

      if (original.status !== 'posted') {
        return { success: false, error: 'Only posted entries can be reversed', code: 'INVALID_ENTRY_STATUS' };
      }

      const reverseLines: CreateJournalEntryLineRequest[] = original.lines.map(line => ({
        accountId: line.accountId,
        entryType: line.entryType === 'debit' ? 'credit' : 'debit',
        amount: line.amount,
        description: `Reversal of: ${line.description}`,
        referenceType: 'JournalEntry',
        referenceId: original.id
      }));

      const reverseRequest: CreateJournalEntryRequest = {
        entryDate: new Date(),
        fiscalPeriod: original.fiscalPeriod,
        description: `Reversal of entry ${original.entryNumber}`,
        lines: reverseLines,
        currency: original.currency
      };

      const reverseResult = await this.createJournalEntry(reverseRequest, userId);
      if (!reverseResult.success) {
        return reverseResult;
      }

      const updateStmt = this.db.prepare(`
        UPDATE journal_entries SET is_reversal = 1, original_entry_id = ?, updated_at = ? WHERE id = ?
      `);
      updateStmt.run(original.id, new Date().toISOString(), reverseResult.data!.id);

      const reversalEntry = this.getJournalEntryById(reverseResult.data!.id);
      return { success: true, data: reversalEntry! };
    } catch (error) {
      return { success: false, error: (error as Error).message, code: 'JOURNAL_ENTRY_REVERSE_ERROR' };
    }
  }

  async deleteJournalEntry(id: string): Promise<ServiceResult<void>> {
    try {
      const entry = this.getJournalEntryById(id);
      if (!entry) {
        return { success: false, error: 'Journal entry not found', code: 'JOURNAL_ENTRY_NOT_FOUND' };
      }

      if (entry.status !== 'draft') {
        return { success: false, error: 'Only draft entries can be deleted', code: 'INVALID_ENTRY_STATUS' };
      }

      const stmt = this.db.prepare('DELETE FROM journal_entries WHERE id = ?');
      stmt.run(id);

      return { success: true };
    } catch (error) {
      return { success: false, error: (error as Error).message, code: 'JOURNAL_ENTRY_DELETE_ERROR' };
    }
  }

  listJournalEntries(filter?: JournalEntryFilter): JournalEntry[] {
    let query = 'SELECT * FROM journal_entries WHERE 1=1';
    const params: unknown[] = [];

    if (filter?.startDate) {
      query += ' AND entry_date >= ?';
      params.push(filter.startDate.toISOString());
    }
    if (filter?.endDate) {
      query += ' AND entry_date <= ?';
      params.push(filter.endDate.toISOString());
    }
    if (filter?.fiscalPeriod) {
      query += ' AND fiscal_period = ?';
      params.push(filter.fiscalPeriod);
    }
    if (filter?.status && filter.status.length > 0) {
      query += ` AND status IN (${filter.status.map(() => '?').join(', ')})`;
      params.push(...filter.status);
    }
    if (filter?.createdBy) {
      query += ' AND created_by = ?';
      params.push(filter.createdBy);
    }
    if (filter?.searchTerm) {
      query += ' AND (description LIKE ? OR entry_number LIKE ?)';
      params.push(`%${filter.searchTerm}%`, `%${filter.searchTerm}%`);
    }

    query += ' ORDER BY entry_date DESC, created_at DESC';

    const stmt = this.db.prepare(query);
    const rows = stmt.all(...params) as Record<string, unknown>[];

    return rows.map(row => {
      const linesStmt = this.db.prepare('SELECT * FROM journal_entry_lines WHERE journal_entry_id = ? ORDER BY line_number ASC');
      const lineRows = linesStmt.all(row.id) as Record<string, unknown>[];
      return this.mapRowToJournalEntry(row, lineRows);
    });
  }

  getJournalEntrySummary(filter?: JournalEntryFilter): JournalEntrySummary {
    const entries = this.listJournalEntries(filter);

    const statusBreakdown: Record<JournalEntryStatus, number> = {
      draft: 0,
      pending_approval: 0,
      approved: 0,
      posted: 0,
      reversed: 0,
      voided: 0
    };

    let totalDebits = 0;
    let totalCredits = 0;

    for (const entry of entries) {
      statusBreakdown[entry.status]++;
      totalDebits += entry.totalDebit;
      totalCredits += entry.totalCredit;
    }

    return {
      totalEntries: entries.length,
      totalDebits,
      totalCredits,
      statusBreakdown
    };
  }

  private validateJournalEntry(request: CreateJournalEntryRequest): ServiceResult<void> {
    if (!request.lines || request.lines.length < 2) {
      return { success: false, error: 'Journal entry must have at least 2 lines', code: 'INVALID_ENTRY_LINES' };
    }

    for (const line of request.lines) {
      const account = accountService.getAccountById(line.accountId);
      if (!account) {
        return { success: false, error: `Account not found: ${line.accountId}`, code: 'ACCOUNT_NOT_FOUND' };
      }
      if (account.status !== 'active') {
        return { success: false, error: `Account is not active: ${line.accountId}`, code: 'ACCOUNT_INACTIVE' };
      }
      if (line.amount <= 0) {
        return { success: false, error: 'Line amounts must be positive', code: 'INVALID_AMOUNT' };
      }
    }

    const totalDebit = request.lines
      .filter(l => l.entryType === 'debit')
      .reduce((sum, l) => sum + l.amount, 0);

    const totalCredit = request.lines
      .filter(l => l.entryType === 'credit')
      .reduce((sum, l) => sum + l.amount, 0);

    if (Math.abs(totalDebit - totalCredit) > 0.01) {
      return { success: false, error: `Entry is not balanced. Debits: ${totalDebit}, Credits: ${totalCredit}`, code: 'UNBALANCED_ENTRY' };
    }

    return { success: true };
  }

  private async generateEntryNumber(entryDate: Date): Promise<string> {
    const year = entryDate.getFullYear();
    const month = String(entryDate.getMonth() + 1).padStart(2, '0');
    const prefix = `${year}${month}`;

    const maxStmt = this.db.prepare(`
      SELECT MAX(CAST(SUBSTR(entry_number, 7) AS INTEGER)) as max_num
      FROM journal_entries
      WHERE entry_number LIKE ?
    `);

    const maxRow = maxStmt.get(`${prefix}-%`) as { max_num: number | null } | undefined;
    const nextNum = (maxRow?.max_num || 0) + 1;

    return `${prefix}-${String(nextNum).padStart(4, '0')}`;
  }

  private mapRowToJournalEntry(row: Record<string, unknown>, lineRows: Record<string, unknown>[]): JournalEntry {
    const lines: JournalEntryLine[] = lineRows.map(lineRow => ({
      id: lineRow.id as string,
      journalEntryId: lineRow.journal_entry_id as string,
      accountId: lineRow.account_id as string,
      accountNumber: '',
      accountName: '',
      accountType: 'asset',
      entryType: lineRow.entry_type as EntryType,
      amount: lineRow.amount as number,
      currency: lineRow.currency as string,
      description: lineRow.description as string,
      referenceType: lineRow.reference_type as string | undefined,
      referenceId: lineRow.reference_id as string | undefined,
      lineNumber: lineRow.line_number as number
    }));

    return {
      id: row.id as string,
      entryNumber: row.entry_number as string,
      entryDate: new Date(row.entry_date as string),
      fiscalPeriod: row.fiscal_period as string,
      status: row.status as JournalEntryStatus,
      description: row.description as string,
      totalDebit: row.total_debit as number,
      totalCredit: row.total_credit as number,
      currency: row.currency as string,
      isRecurring: (row.is_recurring as number) === 1,
      recurringPatternId: row.recurring_pattern_id as string | undefined,
      isReversal: (row.is_reversal as number) === 1,
      originalEntryId: row.original_entry_id as string | undefined,
      createdAt: new Date(row.created_at as string),
      updatedAt: new Date(row.updated_at as string),
      createdBy: row.created_by as string,
      approvedBy: row.approved_by as string | undefined,
      approvedAt: row.approved_at ? new Date(row.approved_at as string) : undefined,
      lines,
      metadata: row.metadata ? JSON.parse(row.metadata as string) : {}
    };
  }
}

export const journalEntryService = new JournalEntryService();
