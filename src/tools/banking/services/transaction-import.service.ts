import { v4 as uuidv4 } from 'uuid';
import { getDatabase } from '../../../shared/utils/database.service';
import { bankAccountService } from './bank-account.service';
import {
  BankTransaction,
  TransactionType,
  CreateBankTransactionRequest,
  ImportResult,
  ColumnMapping,
  DuplicateTransaction,
  TransactionFilter
} from '../interfaces';
import { ServiceResult } from '../../../shared/interfaces';

export class TransactionImportService {
  private db = getDatabase();

  async importCSV(content: string, bankAccountId: string, columnMapping: ColumnMapping): Promise<ImportResult> {
    const result: ImportResult = {
      success: true,
      totalTransactions: 0,
      importedTransactions: 0,
      failedTransactions: 0,
      errors: [],
      transactions: [],
      importId: uuidv4()
    };

    try {
      const account = bankAccountService.getBankAccountById(bankAccountId);
      if (!account) {
        return { ...result, success: false, errors: ['Bank account not found'] };
      }

      const lines = content.split('\n').filter(line => line.trim());
      if (lines.length <= 1) {
        return { ...result, success: false, errors: ['CSV file is empty or has only header'] };
      }

      const headerLine = lines[0].toLowerCase();
      const headers = headerLine.split(',').map(h => h.trim().replace(/"/g, ''));

      const dateIdx = headers.findIndex(h => h.includes(columnMapping.dateColumn.toLowerCase()));
      const descIdx = headers.findIndex(h => h.includes(columnMapping.descriptionColumn.toLowerCase()));
      const amountIdx = headers.findIndex(h => h.includes(columnMapping.amountColumn.toLowerCase()));

      if (dateIdx === -1 || descIdx === -1 || amountIdx === -1) {
        return { ...result, success: false, errors: ['Could not find required columns in CSV'] };
      }

      const now = new Date().toISOString();
      const importStmt = this.db.prepare(`
        INSERT INTO bank_statement_imports (id, bank_account_id, import_date, import_format, file_name, total_transactions, imported_transactions, failed_transactions, import_status)
        VALUES (?, ?, ?, 'csv', ?, 0, 0, 0, 'processing')
      `);

      importStmt.run(result.importId, bankAccountId, now, 'import.csv');

      for (let i = 1; i < lines.length; i++) {
        const line = lines[i];
        const columns = this.parseCSVLine(line);

        if (columns.length <= Math.max(dateIdx, descIdx, amountIdx)) continue;

        result.totalTransactions++;

        try {
          const transactionDate = this.parseDate(columns[dateIdx]);
          const description = columns[descIdx] || '';
          let amount = this.parseAmount(columns[amountIdx]);

          if (columnMapping.debitIsPositive) {
            amount = -amount;
          }

          const transactionType = amount >= 0 ? 'credit' : 'debit';
          const absoluteAmount = Math.abs(amount);

          const externalTransactionId = `${bankAccountId}-${transactionDate}-${absoluteAmount}-${i}`;

          const existingStmt = this.db.prepare(`
            SELECT id FROM bank_transactions WHERE bank_account_id = ? AND external_transaction_id = ?
          `);

          const existing = existingStmt.get(bankAccountId, externalTransactionId);
          if (existing) {
            result.failedTransactions++;
            result.errors.push(`Line ${i}: Duplicate transaction`);
            continue;
          }

          const insertStmt = this.db.prepare(`
            INSERT INTO bank_transactions (id, bank_account_id, external_transaction_id, transaction_date, description, amount, transaction_type, imported_at, created_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
          `);

          const txId = uuidv4();
          insertStmt.run(
            txId,
            bankAccountId,
            externalTransactionId,
            transactionDate,
            description,
            absoluteAmount,
            transactionType,
            now,
            now
          );

          result.importedTransactions++;
          result.transactions.push({
            id: txId,
            bankAccountId,
            externalTransactionId,
            transactionDate: new Date(transactionDate),
            postDate: null,
            description,
            originalDescription: description,
            merchantName: null,
            amount: absoluteAmount,
            transactionType,
            category: null,
            subcategory: null,
            isPending: false,
            isRecurring: false,
            confidenceScore: null,
            importedAt: new Date(now),
            createdAt: new Date(now),
            journalEntryId: null,
            isReconciled: false
          });
        } catch (error) {
          result.failedTransactions++;
          result.errors.push(`Line ${i}: ${(error as Error).message}`);
        }
      }

      const importStatus = result.failedTransactions > 0 ? (result.importedTransactions > 0 ? 'partial' : 'failed') : 'completed';
      const updateStmt = this.db.prepare(`
        UPDATE bank_statement_imports SET total_transactions = ?, imported_transactions = ?, failed_transactions = ?, import_status = ?, import_errors = ? WHERE id = ?
      `);

      updateStmt.run(
        result.totalTransactions,
        result.importedTransactions,
        result.failedTransactions,
        importStatus,
        JSON.stringify(result.errors),
        result.importId
      );

      await bankAccountService.syncAccountBalance(bankAccountId);

    } catch (error) {
      return { ...result, success: false, errors: [(error as Error).message] };
    }

    return result;
  }

  async importOFX(content: string, bankAccountId: string): Promise<ImportResult> {
    const result: ImportResult = {
      success: true,
      totalTransactions: 0,
      importedTransactions: 0,
      failedTransactions: 0,
      errors: [],
      transactions: [],
      importId: uuidv4()
    };

    try {
      const account = bankAccountService.getBankAccountById(bankAccountId);
      if (!account) {
        return { ...result, success: false, errors: ['Bank account not found'] };
      }

      const transactionRegex = /<STMTTRN>([\s\S]*?)<\/STMTTRN>/g;
      const matches = content.matchAll(transactionRegex);

      const now = new Date().toISOString();
      const importStmt = this.db.prepare(`
        INSERT INTO bank_statement_imports (id, bank_account_id, import_date, import_format, total_transactions, imported_transactions, failed_transactions, import_status)
        VALUES (?, ?, ?, 'ofx', 0, 0, 0, 'processing')
      `);

      importStmt.run(result.importId, bankAccountId, now);

      for (const match of matches) {
        result.totalTransactions++;

        try {
          const trnData = match[1];
          const dateMatch = trnData.match(/<DTPOSTED>(\d{8})/);
          const nameMatch = trnData.match(/<NAME>(.*?)<\/NAME>/);
          const memoMatch = trnData.match(/<MEMO>(.*?)<\/MEMO>/);
          const amountMatch = trnData.match(/<TRNAMT>([+-]?[\d.]+)/);
          const typeMatch = trnData.match(/<TRNTYPE>(.*?)<\/TRNTYPE>/);

          if (!dateMatch || !amountMatch) {
            result.failedTransactions++;
            continue;
          }

          const transactionDate = this.parseOFXDate(dateMatch[1]);
          const description = nameMatch?.[1] || memoMatch?.[1] || '';
          const amount = parseFloat(amountMatch[1]);
          const transactionType = this.mapOFXType(typeMatch?.[1] || (amount >= 0 ? 'credit' : 'debit'));
          const absoluteAmount = Math.abs(amount);

          const externalTransactionId = `${bankAccountId}-${transactionDate}-${absoluteAmount}-${Date.now()}`;

          const insertStmt = this.db.prepare(`
            INSERT INTO bank_transactions (id, bank_account_id, external_transaction_id, transaction_date, description, amount, transaction_type, imported_at, created_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
          `);

          const txId = uuidv4();
          insertStmt.run(
            txId,
            bankAccountId,
            externalTransactionId,
            transactionDate,
            description,
            absoluteAmount,
            transactionType,
            now,
            now
          );

          result.importedTransactions++;
          result.transactions.push({
            id: txId,
            bankAccountId,
            externalTransactionId,
            transactionDate: new Date(transactionDate),
            postDate: null,
            description,
            originalDescription: description,
            merchantName: null,
            amount: absoluteAmount,
            transactionType,
            category: null,
            subcategory: null,
            isPending: false,
            isRecurring: false,
            confidenceScore: null,
            importedAt: new Date(now),
            createdAt: new Date(now),
            journalEntryId: null,
            isReconciled: false
          });
        } catch (error) {
          result.failedTransactions++;
          result.errors.push((error as Error).message);
        }
      }

      const importStatus = result.failedTransactions > 0 ? (result.importedTransactions > 0 ? 'partial' : 'failed') : 'completed';
      const updateStmt = this.db.prepare(`
        UPDATE bank_statement_imports SET total_transactions = ?, imported_transactions = ?, failed_transactions = ?, import_status = ?, import_errors = ? WHERE id = ?
      `);

      updateStmt.run(
        result.totalTransactions,
        result.importedTransactions,
        result.failedTransactions,
        importStatus,
        JSON.stringify(result.errors),
        result.importId
      );

      await bankAccountService.syncAccountBalance(bankAccountId);

    } catch (error) {
      return { ...result, success: false, errors: [(error as Error).message] };
    }

    return result;
  }

  getTransactions(filter: TransactionFilter): BankTransaction[] {
    let query = 'SELECT * FROM bank_transactions WHERE bank_account_id = ?';
    const params: unknown[] = [filter.bankAccountId];

    if (filter.startDate) {
      query += ' AND transaction_date >= ?';
      params.push(filter.startDate.toISOString());
    }
    if (filter.endDate) {
      query += ' AND transaction_date <= ?';
      params.push(filter.endDate.toISOString());
    }
    if (filter.transactionType) {
      query += ' AND transaction_type = ?';
      params.push(filter.transactionType);
    }
    if (filter.category) {
      query += ' AND category = ?';
      params.push(filter.category);
    }
    if (filter.minAmount !== undefined) {
      query += ' AND amount >= ?';
      params.push(filter.minAmount);
    }
    if (filter.maxAmount !== undefined) {
      query += ' AND amount <= ?';
      params.push(filter.maxAmount);
    }
    if (filter.isReconciled !== undefined) {
      query += ' AND is_reconciled = ?';
      params.push(filter.isReconciled ? 1 : 0);
    }
    if (filter.isPending !== undefined) {
      query += ' AND is_pending = ?';
      params.push(filter.isPending ? 1 : 0);
    }

    query += ' ORDER BY transaction_date DESC, created_at DESC';

    const stmt = this.db.prepare(query);
    const rows = stmt.all(...params) as Record<string, unknown>[];

    return rows.map(row => this.mapRowToTransaction(row));
  }

  async detectDuplicates(bankAccountId: string, startDate: Date, endDate: Date): Promise<DuplicateTransaction[]> {
    const stmt = this.db.prepare(`
      SELECT * FROM bank_transactions
      WHERE bank_account_id = ? AND transaction_date >= ? AND transaction_date <= ?
      ORDER BY transaction_date, amount
    `);

    const transactions = stmt.all(bankAccountId, startDate.toISOString(), endDate.toISOString()) as Record<string, unknown>[];
    const duplicates: DuplicateTransaction[] = [];
    const processed = new Set<string>();

    for (let i = 0; i < transactions.length; i++) {
      const tx1 = transactions[i];
      if (processed.has(tx1.id as string)) continue;

      for (let j = i + 1; j < transactions.length; j++) {
        const tx2 = transactions[j];
        if (processed.has(tx2.id as string)) continue;

        const matchScore = this.calculateDuplicateScore(tx1, tx2);
        if (matchScore >= 0.9) {
          duplicates.push({
            transactionId: tx1.id as string,
            duplicateIds: [tx2.id as string],
            matchScore,
            matchReason: 'High similarity in amount and date'
          });
          processed.add(tx2.id as string);
        }
      }
    }

    return duplicates;
  }

  async mergeDuplicates(transactionIds: string[]): Promise<ServiceResult<void>> {
    try {
      if (transactionIds.length < 2) {
        return { success: false, error: 'At least 2 transactions required', code: 'INVALID_INPUT' };
      }

      const keepId = transactionIds[0];
      const mergeIds = transactionIds.slice(1);

      const updateStmt = this.db.prepare(`
        UPDATE bank_transactions SET is_pending = 1 WHERE id = ?
      `);

      for (const id of mergeIds) {
        updateStmt.run(id);
      }

      return { success: true };
    } catch (error) {
      return { success: false, error: (error as Error).message, code: 'MERGE_ERROR' };
    }
  }

  private parseCSVLine(line: string): string[] {
    const result: string[] = [];
    let current = '';
    let inQuotes = false;

    for (const char of line) {
      if (char === '"') {
        inQuotes = !inQuotes;
      } else if (char === ',' && !inQuotes) {
        result.push(current.trim().replace(/^"|"$/g, ''));
        current = '';
      } else {
        current += char;
      }
    }
    result.push(current.trim().replace(/^"|"$/g, ''));

    return result;
  }

  private parseDate(dateStr: string): string {
    const cleaned = dateStr.trim().replace(/"/g, '');

    const slashMatch = cleaned.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
    if (slashMatch) {
      const [, month, day, year] = slashMatch;
      return `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
    }

    const dashMatch = cleaned.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (dashMatch) {
      return cleaned;
    }

    return new Date(cleaned).toISOString().split('T')[0];
  }

  private parseAmount(amountStr: string): number {
    const cleaned = amountStr.replace(/[^0-9.\-]/g, '');
    return parseFloat(cleaned) || 0;
  }

  private parseOFXDate(dateStr: string): string {
    if (/^\d{8}$/.test(dateStr)) {
      const year = dateStr.substring(0, 4);
      const month = dateStr.substring(4, 6);
      const day = dateStr.substring(6, 8);
      return `${year}-${month}-${day}`;
    }
    return new Date(dateStr).toISOString().split('T')[0];
  }

  private mapOFXType(ofxType: string): TransactionType {
    const typeMap: Record<string, TransactionType> = {
      'CREDIT': 'credit',
      'DEBIT': 'debit',
      'INT': 'interest',
      'FEE': 'fee',
      'DIV': 'credit'
    };
    return typeMap[ofxType.toUpperCase()] || 'adjustment';
  }

  private calculateDuplicateScore(tx1: Record<string, unknown>, tx2: Record<string, unknown>): number {
    let score = 0;

    const date1 = new Date(tx1.transaction_date as string).getTime();
    const date2 = new Date(tx2.transaction_date as string).getTime();
    const dateDiff = Math.abs(date1 - date2) / (1000 * 60 * 60 * 24);

    if (dateDiff === 0) score += 0.4;
    else if (dateDiff <= 1) score += 0.3;
    else if (dateDiff <= 3) score += 0.2;

    const amount1 = parseFloat(tx1.amount as string);
    const amount2 = parseFloat(tx2.amount as string);
    if (amount1 === amount2) score += 0.4;
    else {
      const amountDiff = Math.abs(amount1 - amount2) / Math.max(amount1, amount2);
      if (amountDiff < 0.01) score += 0.3;
    }

    const desc1 = (tx1.description as string || '').toLowerCase();
    const desc2 = (tx2.description as string || '').toLowerCase();
    if (desc1 === desc2) score += 0.2;

    return Math.min(score, 1);
  }

  private mapRowToTransaction(row: Record<string, unknown>): BankTransaction {
    return {
      id: row.id as string,
      bankAccountId: row.bank_account_id as string,
      externalTransactionId: row.external_transaction_id as string,
      transactionDate: new Date(row.transaction_date as string),
      postDate: row.post_date ? new Date(row.post_date as string) : null,
      description: row.description as string,
      originalDescription: row.original_description as string || '',
      merchantName: row.merchant_name as string | null,
      amount: row.amount as number,
      transactionType: row.transaction_type as TransactionType,
      category: row.category as string | null,
      subcategory: row.subcategory as string | null,
      isPending: (row.is_pending as number) === 1,
      isRecurring: (row.is_recurring as number) === 1,
      confidenceScore: row.confidence_score as number | null,
      importedAt: new Date(row.imported_at as string),
      createdAt: new Date(row.created_at as string),
      journalEntryId: row.journal_entry_id as string | null,
      isReconciled: (row.is_reconciled as number) === 1
    };
  }
}

export const transactionImportService = new TransactionImportService();
