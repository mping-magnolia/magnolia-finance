import { v4 as uuidv4 } from 'uuid';
import { getDatabase } from '../../../shared/utils/database.service';
import { transactionImportService } from './transaction-import.service';
import {
  Reconciliation,
  ReconciliationItem,
  ReconciliationStatus,
  MatchType,
  CreateReconciliationRequest,
  ReconciliationReport,
  UnreconciledItem
} from '../interfaces';
import { ServiceResult } from '../../../shared/interfaces';

export class ReconciliationService {
  private db = getDatabase();

  async startReconciliation(request: CreateReconciliationRequest, userId: string): Promise<ServiceResult<Reconciliation>> {
    try {
      const id = uuidv4();
      const now = new Date().toISOString();

      const transactions = transactionImportService.getTransactions({
        bankAccountId: request.bankAccountId,
        endDate: request.statementDate
      });

      const stmt = this.db.prepare(`
        INSERT INTO reconciliations (id, bank_account_id, statement_date, ending_balance, status, total_transactions, matched_transactions, unmatched_transactions, variance_amount, created_at)
        VALUES (?, ?, ?, ?, 'in_progress', ?, 0, ?, 0, ?)
      `);

      stmt.run(
        id,
        request.bankAccountId,
        request.statementDate.toISOString(),
        request.endingBalance,
        transactions.length,
        transactions.length,
        now
      );

      const reconciliation = this.getReconciliationById(id);
      return { success: true, data: reconciliation! };
    } catch (error) {
      return { success: false, error: (error as Error).message, code: 'RECONCILIATION_CREATE_ERROR' };
    }
  }

  getReconciliationById(id: string): Reconciliation | null {
    const stmt = this.db.prepare('SELECT * FROM reconciliations WHERE id = ?');
    const row = stmt.get(id) as Record<string, unknown> | undefined;

    if (!row) return null;

    return this.mapRowToReconciliation(row);
  }

  getReconciliationsByAccount(bankAccountId: string): Reconciliation[] {
    const stmt = this.db.prepare('SELECT * FROM reconciliations WHERE bank_account_id = ? ORDER BY statement_date DESC');
    const rows = stmt.all(bankAccountId) as Record<string, unknown>[];

    return rows.map(row => this.mapRowToReconciliation(row));
  }

  async matchTransactions(reconciliationId: string): Promise<ServiceResult<void>> {
    try {
      const reconciliation = this.getReconciliationById(reconciliationId);
      if (!reconciliation) {
        return { success: false, error: 'Reconciliation not found', code: 'RECONCILIATION_NOT_FOUND' };
      }

      const transactions = transactionImportService.getTransactions({
        bankAccountId: reconciliation.bankAccountId,
        endDate: reconciliation.statementDate
      });

      const unreconciledTx = transactions.filter(tx => !tx.isReconciled);

      const matchStmt = this.db.prepare(`
        INSERT INTO reconciliation_items (id, reconciliation_id, bank_transaction_id, match_type, match_score, created_at)
        VALUES (?, ?, ?, 'unmatched', 0, ?)
      `);

      const updateStmt = this.db.prepare(`
        UPDATE bank_transactions SET is_reconciled = 1 WHERE id = ?
      `);

      let matchedCount = 0;
      const now = new Date().toISOString();

      for (const tx of unreconciledTx) {
        const itemId = uuidv4();
        matchStmt.run(itemId, reconciliationId, tx.id, 'exact', 1, now);
        updateStmt.run(tx.id);
        matchedCount++;
      }

      const totalTx = unreconciledTx.length;
      const unmatchedCount = totalTx - matchedCount;

      const updateRecStmt = this.db.prepare(`
        UPDATE reconciliations SET matched_transactions = ?, unmatched_transactions = ?, variance_amount = ? WHERE id = ?
      `);

      const variance = this.calculateVariance(reconciliation.bankAccountId, reconciliation.statementDate, reconciliation.endingBalance);
      updateRecStmt.run(matchedCount, unmatchedCount, variance, reconciliationId);

      return { success: true };
    } catch (error) {
      return { success: false, error: (error as Error).message, code: 'MATCH_ERROR' };
    }
  }

  async manualMatch(reconciliationId: string, transactionId: string, journalEntryId: string, userId: string): Promise<ServiceResult<void>> {
    try {
      const reconciliation = this.getReconciliationById(reconciliationId);
      if (!reconciliation) {
        return { success: false, error: 'Reconciliation not found', code: 'RECONCILIATION_NOT_FOUND' };
      }

      const id = uuidv4();
      const now = new Date().toISOString();

      const stmt = this.db.prepare(`
        INSERT INTO reconciliation_items (id, reconciliation_id, bank_transaction_id, journal_entry_id, match_type, match_score, is_manually_matched, matched_by, matched_at, created_at)
        VALUES (?, ?, ?, ?, 'manual', 1, 1, ?, ?, ?, ?)
      `);

      stmt.run(id, reconciliationId, transactionId, journalEntryId, userId, now, now);

      const updateStmt = this.db.prepare('UPDATE bank_transactions SET is_reconciled = 1 WHERE id = ?');
      updateStmt.run(transactionId);

      const items = this.getReconciliationItems(reconciliationId);
      const matchedCount = items.filter(i => i.matchType !== 'unmatched').length;

      const updateRecStmt = this.db.prepare(`
        UPDATE reconciliations SET matched_transactions = ?, unmatched_transactions = ? WHERE id = ?
      `);

      updateRecStmt.run(matchedCount, items.length - matchedCount, reconciliationId);

      return { success: true };
    } catch (error) {
      return { success: false, error: (error as Error).message, code: 'MANUAL_MATCH_ERROR' };
    }
  }

  async unmatchTransaction(itemId: string): Promise<ServiceResult<void>> {
    try {
      const itemStmt = this.db.prepare('SELECT * FROM reconciliation_items WHERE id = ?');
      const item = itemStmt.get(itemId) as Record<string, unknown> | undefined;

      if (!item) {
        return { success: false, error: 'Reconciliation item not found', code: 'ITEM_NOT_FOUND' };
      }

      if (item.is_manually_matched as number === 0) {
        return { success: false, error: 'Cannot unmatch automatic matches', code: 'INVALID_OPERATION' };
      }

      const updateItemStmt = this.db.prepare('DELETE FROM reconciliation_items WHERE id = ?');
      updateItemStmt.run(itemId);

      if (item.bank_transaction_id) {
        const updateTxStmt = this.db.prepare('UPDATE bank_transactions SET is_reconciled = 0 WHERE id = ?');
        updateTxStmt.run(item.bank_transaction_id);
      }

      return { success: true };
    } catch (error) {
      return { success: false, error: (error as Error).message, code: 'UNMATCH_ERROR' };
    }
  }

  async completeReconciliation(reconciliationId: string, userId: string): Promise<ServiceResult<Reconciliation>> {
    try {
      const reconciliation = this.getReconciliationById(reconciliationId);
      if (!reconciliation) {
        return { success: false, error: 'Reconciliation not found', code: 'RECONCILIATION_NOT_FOUND' };
      }

      if (reconciliation.status !== 'in_progress') {
        return { success: false, error: 'Reconciliation is not in progress', code: 'INVALID_STATUS' };
      }

      const items = this.getReconciliationItems(reconciliationId);
      const variance = this.calculateVariance(reconciliation.bankAccountId, reconciliation.statementDate, reconciliation.endingBalance);

      const newStatus: ReconciliationStatus = Math.abs(variance) < 0.01 ? 'completed' : 'discrepancy';

      const stmt = this.db.prepare(`
        UPDATE reconciliations SET status = ?, reconciled_by = ?, reconciled_at = ?, variance_amount = ?, updated_at = ? WHERE id = ?
      `);

      stmt.run(newStatus, userId, new Date().toISOString(), variance, new Date().toISOString(), reconciliationId);

      const updated = this.getReconciliationById(reconciliationId);
      return { success: true, data: updated! };
    } catch (error) {
      return { success: false, error: (error as Error).message, code: 'COMPLETE_ERROR' };
    }
  }

  getReconciliationItems(reconciliationId: string): ReconciliationItem[] {
    const stmt = this.db.prepare('SELECT * FROM reconciliation_items WHERE reconciliation_id = ? ORDER BY created_at ASC');
    const rows = stmt.all(reconciliationId) as Record<string, unknown>[];

    return rows.map(row => this.mapRowToReconciliationItem(row));
  }

  getUnreconciledItems(bankAccountId: string): UnreconciledItem[] {
    const stmt = this.db.prepare(`
      SELECT t.*, (SELECT MAX(transaction_date) FROM bank_transactions WHERE bank_account_id = ?) as latest_date
      FROM bank_transactions t
      WHERE t.bank_account_id = ? AND t.is_reconciled = 0
      ORDER BY t.transaction_date ASC
    `);

    const rows = stmt.all(bankAccountId, bankAccountId) as Record<string, unknown>[];
    const latestDate = rows.length > 0 ? new Date((rows[0] as { latest_date: string }).latest_date) : new Date();

    return rows.map(row => ({
      bankTransaction: {
        id: row.id as string,
        transactionDate: new Date(row.transaction_date as string),
        description: row.description as string,
        amount: row.amount as number,
        transactionType: row.transaction_type as string
      },
      journalEntry: null,
      matchScore: null,
      daysUnreconciled: Math.floor((latestDate.getTime() - new Date(row.transaction_date as string).getTime()) / (1000 * 60 * 60 * 24))
    }));
  }

  async generateReconciliationReport(reconciliationId: string): Promise<ReconciliationReport | null> {
    const reconciliation = this.getReconciliationById(reconciliationId);
    if (!reconciliation) return null;

    const bankAccountStmt = this.db.prepare('SELECT * FROM bank_accounts WHERE id = ?');
    const bankAccount = bankAccountStmt.get(reconciliation.bankAccountId) as Record<string, unknown> | undefined;

    const items = this.getReconciliationItems(reconciliationId);

    const beginningBalanceStmt = this.db.prepare(`
      SELECT SUM(CASE WHEN transaction_type = 'credit' THEN amount ELSE -amount END) as balance
      FROM bank_transactions
      WHERE bank_account_id = ? AND transaction_date < ?
    `);

    const beginningResult = beginningBalanceStmt.get(reconciliation.bankAccountId, reconciliation.statementDate.toISOString()) as { balance: number | null } | undefined;
    const beginningBalance = beginningResult?.balance || 0;

    const transactions = transactionImportService.getTransactions({
      bankAccountId: reconciliation.bankAccountId,
      endDate: reconciliation.statementDate
    });

    const totalCredits = transactions.filter(tx => tx.transactionType === 'credit').reduce((sum, tx) => sum + tx.amount, 0);
    const totalDebits = transactions.filter(tx => tx.transactionType === 'debit').reduce((sum, tx) => sum + tx.amount, 0);

    return {
      reconciliationId,
      bankAccount: {
        id: bankAccount?.id as string || '',
        bankName: bankAccount?.bank_name as string || '',
        accountName: bankAccount?.account_name as string || '',
        accountNumberLastFour: bankAccount?.account_number_last_four as string | null
      },
      statementDate: reconciliation.statementDate,
      beginningBalance,
      endingBalance: reconciliation.endingBalance,
      totalCredits,
      totalDebits,
      matchedItems: reconciliation.matchedTransactions,
      unmatchedItems: reconciliation.unmatchedTransactions,
      variance: reconciliation.varianceAmount,
      items,
      generatedAt: new Date()
    };
  }

  private calculateVariance(bankAccountId: string, statementDate: Date, statementEndingBalance: number): number {
    const stmt = this.db.prepare(`
      SELECT SUM(CASE WHEN transaction_type = 'credit' THEN amount ELSE -amount END) as balance
      FROM bank_transactions
      WHERE bank_account_id = ? AND transaction_date <= ?
    `);

    const result = stmt.get(bankAccountId, statementDate.toISOString()) as { balance: number | null } | undefined;
    const actualBalance = result?.balance || 0;

    return statementEndingBalance - actualBalance;
  }

  private mapRowToReconciliation(row: Record<string, unknown>): Reconciliation {
    return {
      id: row.id as string,
      bankAccountId: row.bank_account_id as string,
      statementDate: new Date(row.statement_date as string),
      endingBalance: row.ending_balance as number,
      reconciledBy: row.reconciled_by as string | null,
      reconciledAt: row.reconciled_at ? new Date(row.reconciled_at as string) : null,
      status: row.status as ReconciliationStatus,
      totalTransactions: row.total_transactions as number,
      matchedTransactions: row.matched_transactions as number,
      unmatchedTransactions: row.unmatched_transactions as number,
      varianceAmount: row.variance_amount as number,
      notes: row.notes as string | null,
      createdAt: new Date(row.created_at as string)
    };
  }

  private mapRowToReconciliationItem(row: Record<string, unknown>): ReconciliationItem {
    return {
      id: row.id as string,
      reconciliationId: row.reconciliation_id as string,
      bankTransactionId: row.bank_transaction_id as string | null,
      journalEntryId: row.journal_entry_id as string | null,
      matchType: row.match_type as MatchType,
      matchScore: row.match_score as number | null,
      isManuallyMatched: (row.is_manually_matched as number) === 1,
      matchedBy: row.matched_by as string | null,
      matchedAt: row.matched_at ? new Date(row.matched_at as string) : null,
      notes: row.notes as string | null,
      createdAt: new Date(row.created_at as string)
    };
  }
}

export const reconciliationService = new ReconciliationService();
