import fs from 'fs';

export interface CsvColumnMapping {
    date?: string;
    description?: string;
    amount?: string;
    debit?: string;
    credit?: string;
    balance?: string;
    type?: string;
    category?: string;
    reference?: string;
}

export interface CsvParseOptions {
    delimiter?: string;
    hasHeader?: boolean;
    encoding?: BufferEncoding;
    skipEmptyLines?: boolean;
    columnMapping?: CsvColumnMapping;
}

export interface BankTransaction {
    date: Date;
    description: string;
    amount: number;
    type: 'debit' | 'credit' | 'transfer';
    balance?: number;
    category?: string;
    reference?: string;
    rawRow: Record<string, string>;
}

export interface CsvParsingResult {
    success: boolean;
    transactions: BankTransaction[];
    errors: string[];
    metadata: {
        totalRows: number;
        parsedRows: number;
        columnMapping: CsvColumnMapping;
        detectedColumns: string[];
    };
}

export class CsvBankStatementParser {
    private readonly defaultColumnMapping: Record<keyof CsvColumnMapping, string[]> = {
        date: ['date', 'transaction date', 'post date', 'posting date', 'txn date'],
        description: ['description', 'memo', 'narrative', 'details', 'merchant', 'payee'],
        amount: ['amount', 'transaction amount', 'value', 'txn amount'],
        debit: ['debit', 'debits', 'withdrawal', 'paid out'],
        credit: ['credit', 'credits', 'deposit', 'paid in'],
        balance: ['balance', 'running balance', 'closing balance', 'available balance'],
        type: ['type', 'transaction type', 'txn type'],
        category: ['category', 'expense category', 'spending category'],
        reference: ['reference', 'ref', 'transaction id', 'txn id', 'check number']
    };

    async parseFile(filePath: string, options: CsvParseOptions = {}): Promise<CsvParsingResult> {
        try {
            const encoding = options.encoding || 'utf-8';
            const fileContent = fs.readFileSync(filePath, { encoding });
            return this.parseContent(fileContent, options);
        } catch (err) {
            return this.createErrorResult((err as Error).message);
        }
    }

    async parseBuffer(buffer: Buffer, options: CsvParseOptions = {}): Promise<CsvParsingResult> {
        try {
            const fileContent = buffer.toString(options.encoding || 'utf-8');
            return this.parseContent(fileContent, options);
        } catch (err) {
            return this.createErrorResult((err as Error).message);
        }
    }

    parseContent(content: string, options: CsvParseOptions = {}): CsvParsingResult {
        const errors: string[] = [];
        const transactions: BankTransaction[] = [];

        try {
            const delimiter = options.delimiter || ',';
            const lines = content.split(/\r?\n/).filter(l => l.trim());

            if (lines.length === 0) {
                return this.createEmptyResult();
            }

            const hasHeader = options.hasHeader !== false;
            const startRow = hasHeader ? 1 : 0;
            const headers = hasHeader ? this.parseCSVLine(lines[0], delimiter) : [];

            const detectedColumns = hasHeader ? headers : this.parseCSVLine(lines[0], delimiter);
            const columnMapping = this.detectColumnMapping(detectedColumns, options.columnMapping);

            let parsedCount = 0;

            for (let i = startRow; i < lines.length; i++) {
                try {
                    const values = this.parseCSVLine(lines[i], delimiter);
                    const row: Record<string, string> = {};
                    
                    if (hasHeader) {
                        headers.forEach((header, idx) => {
                            row[header] = values[idx] || '';
                        });
                    } else {
                        detectedColumns.forEach((col, idx) => {
                            row[`col_${idx}`] = values[idx] || '';
                        });
                    }

                    const transaction = this.parseRow(row, columnMapping);
                    if (transaction) {
                        transactions.push(transaction);
                        parsedCount++;
                    }
                } catch (err) {
                    errors.push(`Row ${i + 1}: ${(err as Error).message}`);
                }
            }

            return {
                success: true,
                transactions,
                errors,
                metadata: {
                    totalRows: lines.length - startRow,
                    parsedRows: parsedCount,
                    columnMapping,
                    detectedColumns
                }
            };
        } catch (err) {
            return this.createErrorResult((err as Error).message);
        }
    }

    private parseCSVLine(line: string, delimiter: string): string[] {
        const result: string[] = [];
        let current = '';
        let inQuotes = false;

        for (let i = 0; i < line.length; i++) {
            const char = line[i];
            if (char === '"') {
                inQuotes = !inQuotes;
            } else if (char === delimiter && !inQuotes) {
                result.push(current.trim());
                current = '';
            } else {
                current += char;
            }
        }
        result.push(current.trim());

        return result;
    }

    private detectColumnMapping(columns: string[], customMapping?: CsvColumnMapping): CsvColumnMapping {
        const mapping: CsvColumnMapping = {};
        const normalizedColumns = columns.map(c => c.toLowerCase().trim());

        for (const [field, possibleNames] of Object.entries(this.defaultColumnMapping)) {
            for (const name of possibleNames) {
                const index = normalizedColumns.findIndex(c => c === name || c.includes(name));
                if (index !== -1) {
                    (mapping as any)[field] = columns[index];
                    break;
                }
            }
        }

        if (customMapping) {
            for (const [key, value] of Object.entries(customMapping)) {
                if (value) {
                    (mapping as any)[key] = value;
                }
            }
        }

        return mapping;
    }

    private parseRow(row: Record<string, string>, mapping: CsvColumnMapping): BankTransaction | null {
        const dateStr = row[mapping.date!];
        const description = row[mapping.description!] || row[mapping.reference!] || '';
        const amountStr = row[mapping.amount!];
        const debitStr = row[mapping.debit!];
        const creditStr = row[mapping.credit!];
        const balanceStr = row[mapping.balance!];

        if (!dateStr || (!amountStr && !debitStr && !creditStr)) {
            return null;
        }

        const date = this.parseDate(dateStr);
        if (!date || isNaN(date.getTime())) {
            return null;
        }

        let amount = 0;
        let type: 'debit' | 'credit' | 'transfer' = 'debit';

        if (amountStr) {
            amount = this.parseAmount(amountStr);
            type = amount < 0 ? 'debit' : 'credit';
            amount = Math.abs(amount);
        } else {
            const debit = debitStr ? this.parseAmount(debitStr) : 0;
            const credit = creditStr ? this.parseAmount(creditStr) : 0;

            if (debit > 0) {
                amount = debit;
                type = 'debit';
            } else if (credit > 0) {
                amount = credit;
                type = 'credit';
            }
        }

        return {
            date,
            description,
            amount,
            type,
            balance: balanceStr ? this.parseAmount(balanceStr) : undefined,
            category: row[mapping.category!],
            reference: row[mapping.reference!],
            rawRow: { ...row }
        };
    }

    private parseDate(dateStr: string): Date | null {
        const cleaned = dateStr.trim();
        
        const formats = [
            { regex: /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/, parse: (m: RegExpMatchArray) => new Date(parseInt(m[3]), parseInt(m[1]) - 1, parseInt(m[2])) },
            { regex: /^(\d{1,2})-(\d{1,2})-(\d{4})$/, parse: (m: RegExpMatchArray) => new Date(parseInt(m[3]), parseInt(m[1]) - 1, parseInt(m[2])) },
            { regex: /^(\d{4})-(\d{1,2})-(\d{1,2})$/, parse: (m: RegExpMatchArray) => new Date(parseInt(m[1]), parseInt(m[2]) - 1, parseInt(m[3])) },
        ];

        for (const { regex, parse } of formats) {
            const match = cleaned.match(regex);
            if (match) {
                return parse(match);
            }
        }

        const date = new Date(cleaned);
        return isNaN(date.getTime()) ? null : date;
    }

    private parseAmount(amountStr: string): number {
        if (!amountStr) return 0;

        const cleaned = amountStr.replace(/[$,\s]/g, '').replace(/[()]/g, '').trim();
        const isNegative = cleaned.startsWith('-') || cleaned.includes('(');
        const numericStr = cleaned.replace(/[$-]/g, '').replace(/[()]/g, '');

        const num = parseFloat(numericStr);
        return isNegative ? -Math.abs(num) : Math.abs(num);
    }

    private createErrorResult(error: string): CsvParsingResult {
        return {
            success: false,
            transactions: [],
            errors: [error],
            metadata: {
                totalRows: 0,
                parsedRows: 0,
                columnMapping: {},
                detectedColumns: []
            }
        };
    }

    private createEmptyResult(): CsvParsingResult {
        return {
            success: true,
            transactions: [],
            errors: [],
            metadata: {
                totalRows: 0,
                parsedRows: 0,
                columnMapping: {},
                detectedColumns: []
            }
        };
    }
}

export const csvBankStatementParser = new CsvBankStatementParser();
