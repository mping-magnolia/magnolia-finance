export interface OfxHeader {
    version: string;
    application: string;
    userAgent?: string;
    language: string;
    dateFormat: string;
    decimalFormat: string;
    thousandsSeparator?: string;
    dateOfStatement: Date;
}

export interface OfxTransaction {
    transactionId: string;
    type: OfxTransactionType;
    datePosted: Date;
    amount: number;
    fiId?: string;
    name: string;
    memo?: string;
    checkNumber?: string;
    correctFiId?: string;
    correctAction?: OfxCorrectAction;
    serverTransactionId?: string;
    availableBalance?: number;
    ledgerBalance?: number;
}

export type OfxTransactionType =
    | 'credit'
    | 'debit'
    | 'int'
    | 'div'
    | 'fee'
    | 'svcchg'
    | 'dep'
    | 'atm'
    | 'pos'
    | 'transfer'
    | 'check'
    | 'payment'
    | 'cash'
    | 'directdebit'
    | 'directdeposit'
    | 'repeatpayment'
    | 'other';

export type OfxCorrectAction = 'void' | 'replace' | 'danger';

export interface OfxStatementResponse {
    accountInfo: {
        accountId: string;
        accountType: string;
        bankId: string;
        branchId?: string;
        fiId?: string;
    };
    transactions: OfxTransaction[];
    availableBalance?: number;
    ledgerBalance?: number;
    currency: string;
    dateOfStatement: Date;
    header: OfxHeader;
}

export interface OfxParsingResult {
    success: boolean;
    statement?: OfxStatementResponse;
    errors: string[];
}

export class OfxParser {
    private readonly ofxDateRegex = /(\d{4})(\d{2})(\d{2})/;

    parse(ofxContent: string): OfxParsingResult {
        const errors: string[] = [];

        try {
            const sections = this.splitSections(ofxContent);
            const header = this.parseHeader(sections.header);
            const signon = this.parseSignon(sections.signon);
            const bankResponse = this.parseBankResponse(sections.bankResponse);

            if (!bankResponse) {
                return {
                    success: false,
                    errors: ['Failed to parse bank response section']
                };
            }

            return {
                success: true,
                statement: {
                    ...bankResponse,
                    header
                },
                errors
            };
        } catch (err) {
            return {
                success: false,
                errors: [(err as Error).message]
            };
        }
    }

    private splitSections(ofxContent: string): { header: string; signon: string; bankResponse: string } {
        const lines = ofxContent.split('\n');
        const sections: { header: string; signon: string; bankResponse: string } = {
            header: '',
            signon: '',
            bankResponse: ''
        };

        let currentSection = '';

        for (const line of lines) {
            const trimmed = line.trim();
            if (trimmed.startsWith('<')) {
                const sectionMatch = trimmed.match(/<(\w+)>/);
                if (sectionMatch) {
                    currentSection = sectionMatch[1].toLowerCase();
                    continue;
                }
            }

            if (currentSection === 'ofxheader') {
                sections.header += line + '\n';
            } else if (currentSection === 'signonmsg' || currentSection === 'signonmsgsrsv1') {
                sections.signon += line + '\n';
            } else if (currentSection === 'bankmsgsrsv1' || currentSection === 'stmtrs') {
                sections.bankResponse += line + '\n';
            }
        }

        return sections;
    }

    private parseHeader(headerContent: string): OfxHeader {
        const header: Partial<OfxHeader> = {
            version: '2',
            application: 'QWIN',
            language: 'ENG',
            dateFormat: 'MDY',
            decimalFormat: '.',
            dateOfStatement: new Date()
        };

        const versionMatch = headerContent.match(/OFXHEADER:(\d+)/);
        if (versionMatch) header.version = versionMatch[1];

        const appMatch = headerContent.match(/APPID:(\w+)/);
        if (appMatch) header.application = appMatch[1];

        const userAgentMatch = headerContent.match(/USERAGENT:(\w+)/);
        if (userAgentMatch) header.userAgent = userAgentMatch[1];

        const langMatch = headerContent.match(/LANGUAGE:(\w+)/);
        if (langMatch) header.language = langMatch[1];

        const dateFormatMatch = headerContent.match(/DATEFORMAT:(\w+)/);
        if (dateFormatMatch) header.dateFormat = dateFormatMatch[1];

        return header as OfxHeader;
    }

    private parseSignon(signonContent: string): void {
    }

    private parseBankResponse(bankContent: string): Omit<OfxStatementResponse, 'header'> | null {
        const accountInfo = this.parseAccountInfo(bankContent);
        const transactions = this.parseTransactions(bankContent);
        const balances = this.parseBalances(bankContent);

        if (!accountInfo) {
            return null;
        }

        const currencyMatch = bankContent.match(/CURRENCY>(\w{3})</);
        const dateMatch = bankContent.match(/DTASOF>(\d{8})/);

        return {
            accountInfo,
            transactions,
            ...balances,
            currency: currencyMatch ? currencyMatch[1] : 'USD',
            dateOfStatement: dateMatch ? this.parseOfxDate(dateMatch[1]) : new Date()
        };
    }

    private parseAccountInfo(bankContent: string): OfxStatementResponse['accountInfo'] | null {
        const accountIdMatch = bankContent.match(/ACCTID>([^<]+)/);
        const accountTypeMatch = bankContent.match(/ACCTTYPE>(\w+)/);
        const bankIdMatch = bankContent.match(/BANKID>(\d+)/);
        const branchIdMatch = bankContent.match(/BRANCHID>(\d+)/);
        const fiIdMatch = bankContent.match(/FIID>(\d+)/);

        if (!accountIdMatch) {
            return null;
        }

        return {
            accountId: accountIdMatch[1].trim(),
            accountType: accountTypeMatch ? accountTypeMatch[1].trim() : 'CHECKING',
            bankId: bankIdMatch ? bankIdMatch[1].trim() : '',
            branchId: branchIdMatch ? branchIdMatch[1].trim() : undefined,
            fiId: fiIdMatch ? fiIdMatch[1].trim() : undefined
        };
    }

    private parseTransactions(bankContent: string): OfxTransaction[] {
        const transactions: OfxTransaction[] = [];
        const transactionMatches = bankContent.matchAll(/<STMTTRN>([\s\S]*?)<\/STMTTRN>/g);

        for (const match of transactionMatches) {
            const trxContent = match[1];

            const typeMap: Record<string, OfxTransactionType> = {
                'CREDIT': 'credit',
                'DEBIT': 'debit',
                'INT': 'int',
                'DIV': 'div',
                'FEE': 'fee',
                'DEP': 'dep',
                'ATM': 'atm',
                'POS': 'pos',
                'CHECK': 'check'
            };

            const typeMatch = trxContent.match(/TRNTYPE>(\w+)/);
            const amountMatch = trxContent.match(/TRNAMT>([+-]?[\d.]+)/);
            const dateMatch = trxContent.match(/DTPOSTED>(\d{8})/);
            const nameMatch = trxContent.match(/NAME>([^<]+)/);
            const memoMatch = trxContent.match(/MEMO>([^<]+)/);
            const idMatch = trxContent.match(/FITID>([^<]+)/);
            const checkNumMatch = trxContent.match(/CHECKNUM>(\w+)/);

            if (typeMatch && amountMatch && dateMatch) {
                const type = typeMap[typeMatch[1]] || 'other';
                const amount = parseFloat(amountMatch[1]);

                transactions.push({
                    transactionId: idMatch ? idMatch[1].trim() : '',
                    type,
                    datePosted: this.parseOfxDate(dateMatch[1]),
                    amount,
                    name: nameMatch ? nameMatch[1].trim() : '',
                    memo: memoMatch ? memoMatch[1].trim() : undefined,
                    checkNumber: checkNumMatch ? checkNumMatch[1].trim() : undefined
                });
            }
        }

        return transactions;
    }

    private parseBalances(bankContent: string): { availableBalance?: number; ledgerBalance?: number } {
        const ledgerMatch = bankContent.match(/LEDGERBAL>(\d+\.?\d*)/);
        const availableMatch = bankContent.match(/AVAILBAL>(\d+\.?\d*)/);

        return {
            ledgerBalance: ledgerMatch ? parseFloat(ledgerMatch[1]) : undefined,
            availableBalance: availableMatch ? parseFloat(availableMatch[1]) : undefined
        };
    }

    private parseOfxDate(dateStr: string): Date {
        const match = dateStr.match(this.ofxDateRegex);
        if (match) {
            const [, year, month, day] = match;
            return new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
        }
        return new Date();
    }
}

export const ofxParser = new OfxParser();
