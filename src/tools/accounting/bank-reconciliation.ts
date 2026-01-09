/**
 * Bank Reconciliation Module
 * Reconcile bank statements with internal records
 */
import { Money } from '../shared/money.js';

/**
 * Transaction status in reconciliation
 */
export enum ReconciliationStatus {
  PENDING = 'PENDING',
  MATCHED = 'MATCHED',
  UNMATCHED = 'UNMATCHED',
  DISCREPANCY = 'DISCREPANCY',
}

/**
 * Bank statement transaction
 */
export interface BankTransaction {
  id: string;
  date: Date;
  description: string;
  amount: Money;
  type: 'debit' | 'credit';
  reference?: string;
  checkNumber?: string;
  status: ReconciliationStatus;
  matchedRecordId?: string;
}

/**
 * Internal ledger record for reconciliation
 */
export interface LedgerRecord {
  id: string;
  date: Date;
  description: string;
  amount: Money;
  type: 'debit' | 'credit';
  reference?: string;
  checkNumber?: string;
  status: ReconciliationStatus;
  matchedBankTransactionId?: string;
  isCleared: boolean;
}

/**
 * Reconciliation result
 */
export interface ReconciliationResult {
  accountName: string;
  statementDate: Date;
  statementEndingBalance: Money;
  
  // Bank statement side
  bankBeginningBalance: Money;
  bankDeposits: Money;
  bankWithdrawals: Money;
  bankEndingBalance: Money;
  
  // Book side
  bookBeginningBalance: Money;
  bookDeposits: Money;
  bookWithdrawals: Money;
  bookEndingBalance: Money;
  
  // Reconciliation
  outstandingDeposits: BankTransaction[];
  outstandingChecks: LedgerRecord[];
  unmatchedBankTransactions: BankTransaction[];
  unmatchedLedgerRecords: LedgerRecord[];
  
  // Adjusted balances
  adjustedBankBalance: Money;
  adjustedBookBalance: Money;
  difference: Money;
  isReconciled: boolean;
  
  // Summary
  matchedCount: number;
  unmatchedBankCount: number;
  unmatchedBookCount: number;
  
  generatedAt: Date;
}

/**
 * Bank Reconciliation Manager
 */
export class BankReconciliation {
  private bankTransactions: Map<string, BankTransaction> = new Map();
  private ledgerRecords: Map<string, LedgerRecord> = new Map();
  private currency: string;

  constructor(currency: string = 'USD') {
    this.currency = currency;
  }

  /**
   * Import bank statement transactions
   */
  importBankTransactions(transactions: Array<{
    date: Date;
    description: string;
    amount: number;
    type: 'debit' | 'credit';
    reference?: string;
    checkNumber?: string;
  }>): BankTransaction[] {
    const imported: BankTransaction[] = [];

    for (const tx of transactions) {
      const bankTx: BankTransaction = {
        id: `bank-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        date: tx.date,
        description: tx.description,
        amount: new Money(Math.abs(tx.amount), this.currency),
        type: tx.type,
        reference: tx.reference,
        checkNumber: tx.checkNumber,
        status: ReconciliationStatus.PENDING,
      };

      this.bankTransactions.set(bankTx.id, bankTx);
      imported.push(bankTx);
    }

    return imported;
  }

  /**
   * Import ledger records for reconciliation
   */
  importLedgerRecords(records: Array<{
    date: Date;
    description: string;
    amount: number;
    type: 'debit' | 'credit';
    reference?: string;
    checkNumber?: string;
    isCleared?: boolean;
  }>): LedgerRecord[] {
    const imported: LedgerRecord[] = [];

    for (const rec of records) {
      const ledgerRec: LedgerRecord = {
        id: `ledger-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        date: rec.date,
        description: rec.description,
        amount: new Money(Math.abs(rec.amount), this.currency),
        type: rec.type,
        reference: rec.reference,
        checkNumber: rec.checkNumber,
        status: ReconciliationStatus.PENDING,
        isCleared: rec.isCleared ?? false,
      };

      this.ledgerRecords.set(ledgerRec.id, ledgerRec);
      imported.push(ledgerRec);
    }

    return imported;
  }

  /**
   * Auto-match transactions based on amount and date
   */
  autoMatch(toleranceDays: number = 3): number {
    let matchCount = 0;

    const unmatchedBank = Array.from(this.bankTransactions.values())
      .filter(tx => tx.status === ReconciliationStatus.PENDING);
    
    const unmatchedLedger = Array.from(this.ledgerRecords.values())
      .filter(rec => rec.status === ReconciliationStatus.PENDING);

    for (const bankTx of unmatchedBank) {
      // Find matching ledger record
      const match = unmatchedLedger.find(ledgerRec => {
        if (ledgerRec.status !== ReconciliationStatus.PENDING) return false;
        if (ledgerRec.type !== bankTx.type) return false;
        if (!ledgerRec.amount.equals(bankTx.amount)) return false;

        // Check date within tolerance
        const daysDiff = Math.abs(
          (bankTx.date.getTime() - ledgerRec.date.getTime()) / (1000 * 60 * 60 * 24)
        );
        if (daysDiff > toleranceDays) return false;

        // Check number match (if both have it)
        if (bankTx.checkNumber && ledgerRec.checkNumber) {
          return bankTx.checkNumber === ledgerRec.checkNumber;
        }

        return true;
      });

      if (match) {
        bankTx.status = ReconciliationStatus.MATCHED;
        bankTx.matchedRecordId = match.id;
        match.status = ReconciliationStatus.MATCHED;
        match.matchedBankTransactionId = bankTx.id;
        match.isCleared = true;
        matchCount++;
      }
    }

    return matchCount;
  }

  /**
   * Manually match a bank transaction to a ledger record
   */
  manualMatch(bankTransactionId: string, ledgerRecordId: string): boolean {
    const bankTx = this.bankTransactions.get(bankTransactionId);
    const ledgerRec = this.ledgerRecords.get(ledgerRecordId);

    if (!bankTx || !ledgerRec) return false;

    // Check if amounts match
    if (!bankTx.amount.equals(ledgerRec.amount)) {
      // Allow match but mark as discrepancy
      bankTx.status = ReconciliationStatus.DISCREPANCY;
      ledgerRec.status = ReconciliationStatus.DISCREPANCY;
    } else {
      bankTx.status = ReconciliationStatus.MATCHED;
      ledgerRec.status = ReconciliationStatus.MATCHED;
    }

    bankTx.matchedRecordId = ledgerRec.id;
    ledgerRec.matchedBankTransactionId = bankTx.id;
    ledgerRec.isCleared = true;

    return true;
  }

  /**
   * Mark bank transaction as unmatched (bank error, etc.)
   */
  markBankTransactionUnmatched(id: string, reason?: string): void {
    const tx = this.bankTransactions.get(id);
    if (tx) {
      tx.status = ReconciliationStatus.UNMATCHED;
      if (reason) tx.description += ` [${reason}]`;
    }
  }

  /**
   * Mark ledger record as unmatched (outstanding check, etc.)
   */
  markLedgerRecordUnmatched(id: string): void {
    const rec = this.ledgerRecords.get(id);
    if (rec) {
      rec.status = ReconciliationStatus.UNMATCHED;
    }
  }

  /**
   * Generate reconciliation result
   */
  generateReconciliation(
    accountName: string,
    statementDate: Date,
    statementEndingBalance: number | Money,
    bookBeginningBalance: number | Money
  ): ReconciliationResult {
    const stmtBalance = statementEndingBalance instanceof Money
      ? statementEndingBalance
      : new Money(statementEndingBalance, this.currency);

    const bookBeginBal = bookBeginningBalance instanceof Money
      ? bookBeginningBalance
      : new Money(bookBeginningBalance, this.currency);

    // Calculate bank totals
    let bankDeposits = Money.zero(this.currency);
    let bankWithdrawals = Money.zero(this.currency);

    for (const tx of this.bankTransactions.values()) {
      if (tx.type === 'credit') {
        bankDeposits = bankDeposits.add(tx.amount);
      } else {
        bankWithdrawals = bankWithdrawals.add(tx.amount);
      }
    }

    // Calculate book totals
    let bookDeposits = Money.zero(this.currency);
    let bookWithdrawals = Money.zero(this.currency);

    for (const rec of this.ledgerRecords.values()) {
      if (rec.type === 'credit') {
        bookDeposits = bookDeposits.add(rec.amount);
      } else {
        bookWithdrawals = bookWithdrawals.add(rec.amount);
      }
    }

    const bookEndingBalance = bookBeginBal.add(bookDeposits).subtract(bookWithdrawals);

    // Get outstanding items
    const outstandingDeposits = Array.from(this.ledgerRecords.values())
      .filter(rec => rec.type === 'credit' && !rec.isCleared)
      .map(rec => ({
        id: rec.id,
        date: rec.date,
        description: rec.description,
        amount: rec.amount,
        type: 'credit' as const,
        status: ReconciliationStatus.PENDING,
      }));

    const outstandingChecks = Array.from(this.ledgerRecords.values())
      .filter(rec => rec.type === 'debit' && !rec.isCleared);

    const unmatchedBankTransactions = Array.from(this.bankTransactions.values())
      .filter(tx => tx.status === ReconciliationStatus.PENDING || tx.status === ReconciliationStatus.UNMATCHED);

    const unmatchedLedgerRecords = Array.from(this.ledgerRecords.values())
      .filter(rec => rec.status === ReconciliationStatus.PENDING || rec.status === ReconciliationStatus.UNMATCHED);

    // Calculate adjusted balances
    const outstandingDepositsTotal = outstandingDeposits.reduce(
      (sum, d) => sum.add(d.amount),
      Money.zero(this.currency)
    );

    const outstandingChecksTotal = outstandingChecks.reduce(
      (sum, c) => sum.add(c.amount),
      Money.zero(this.currency)
    );

    const adjustedBankBalance = stmtBalance
      .add(outstandingDepositsTotal)
      .subtract(outstandingChecksTotal);

    const adjustedBookBalance = bookEndingBalance;
    const difference = adjustedBankBalance.subtract(adjustedBookBalance);
    const isReconciled = difference.isZero();

    // Count matches
    const matchedCount = Array.from(this.bankTransactions.values())
      .filter(tx => tx.status === ReconciliationStatus.MATCHED).length;

    return {
      accountName,
      statementDate,
      statementEndingBalance: stmtBalance,
      
      bankBeginningBalance: stmtBalance.subtract(bankDeposits).add(bankWithdrawals),
      bankDeposits,
      bankWithdrawals,
      bankEndingBalance: stmtBalance,
      
      bookBeginningBalance: bookBeginBal,
      bookDeposits,
      bookWithdrawals,
      bookEndingBalance,
      
      outstandingDeposits,
      outstandingChecks,
      unmatchedBankTransactions,
      unmatchedLedgerRecords,
      
      adjustedBankBalance,
      adjustedBookBalance,
      difference,
      isReconciled,
      
      matchedCount,
      unmatchedBankCount: unmatchedBankTransactions.length,
      unmatchedBookCount: unmatchedLedgerRecords.length,
      
      generatedAt: new Date(),
    };
  }

  /**
   * Format reconciliation as text report
   */
  formatReconciliation(result: ReconciliationResult): string {
    const lines: string[] = [];
    const width = 70;

    lines.push('═'.repeat(width));
    lines.push('BANK RECONCILIATION'.padStart((width + 19) / 2));
    lines.push(`${result.accountName} - ${this.formatDate(result.statementDate)}`.padStart((width + result.accountName.length + 15) / 2));
    lines.push('═'.repeat(width));
    lines.push('');

    // Bank side
    lines.push('BANK STATEMENT');
    lines.push('─'.repeat(width));
    lines.push('Statement Ending Balance'.padEnd(45) + result.statementEndingBalance.format().padStart(25));
    lines.push('');

    if (result.outstandingDeposits.length > 0) {
      lines.push('Add: Deposits in Transit');
      for (const dep of result.outstandingDeposits) {
        lines.push(`  ${this.formatDate(dep.date)} - ${dep.description.substring(0, 25)}`.padEnd(45) + dep.amount.format().padStart(25));
      }
    }

    if (result.outstandingChecks.length > 0) {
      lines.push('Less: Outstanding Checks');
      for (const chk of result.outstandingChecks) {
        lines.push(`  ${this.formatDate(chk.date)} - ${chk.description.substring(0, 25)}`.padEnd(45) + `(${chk.amount.format()})`.padStart(25));
      }
    }

    lines.push('─'.repeat(width));
    lines.push('Adjusted Bank Balance'.padEnd(45) + result.adjustedBankBalance.format().padStart(25));
    lines.push('');

    // Book side
    lines.push('BOOKS/LEDGER');
    lines.push('─'.repeat(width));
    lines.push('Book Ending Balance'.padEnd(45) + result.bookEndingBalance.format().padStart(25));
    lines.push('─'.repeat(width));
    lines.push('Adjusted Book Balance'.padEnd(45) + result.adjustedBookBalance.format().padStart(25));
    lines.push('');

    // Difference
    lines.push('═'.repeat(width));
    const statusIcon = result.isReconciled ? '✅' : '❌';
    lines.push(`${statusIcon} DIFFERENCE`.padEnd(45) + result.difference.format().padStart(25));
    lines.push('═'.repeat(width));

    if (!result.isReconciled) {
      lines.push('');
      lines.push('⚠️  RECONCILIATION INCOMPLETE - Difference must be resolved');
      
      if (result.unmatchedBankCount > 0) {
        lines.push(`   • ${result.unmatchedBankCount} unmatched bank transaction(s)`);
      }
      if (result.unmatchedBookCount > 0) {
        lines.push(`   • ${result.unmatchedBookCount} unmatched book record(s)`);
      }
    }

    // Summary
    lines.push('');
    lines.push('SUMMARY');
    lines.push('─'.repeat(width));
    lines.push(`Transactions Matched: ${result.matchedCount}`);
    lines.push(`Unmatched Bank Transactions: ${result.unmatchedBankCount}`);
    lines.push(`Unmatched Book Records: ${result.unmatchedBookCount}`);
    lines.push(`Outstanding Deposits: ${result.outstandingDeposits.length}`);
    lines.push(`Outstanding Checks: ${result.outstandingChecks.length}`);

    return lines.join('\n');
  }

  /**
   * Clear all data for new reconciliation
   */
  reset(): void {
    this.bankTransactions.clear();
    this.ledgerRecords.clear();
  }

  /**
   * Get all bank transactions
   */
  getBankTransactions(): BankTransaction[] {
    return Array.from(this.bankTransactions.values());
  }

  /**
   * Get all ledger records
   */
  getLedgerRecords(): LedgerRecord[] {
    return Array.from(this.ledgerRecords.values());
  }

  private formatDate(date: Date): string {
    return date.toISOString().split('T')[0];
  }
}
