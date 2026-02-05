export interface TaxDocument {
    documentType: TaxDocumentType;
    taxYear: number;
    payerInfo: PayerInfo;
    recipientInfo: RecipientInfo;
    amounts: TaxAmounts;
    rawData: Record<string, string>;
    confidence: number;
}

export type TaxDocumentType = 
    | 'W2' 
    | 'W2G' 
    | '1099_INT' 
    | '1099_DIV' 
    | '1099_R' 
    | '1099_MISC' 
    | '1099_B' 
    | '1099_SSA' 
    | 'K1';

export interface PayerInfo {
    name: string;
    address?: string;
    federalId?: string;
    stateId?: string;
}

export interface RecipientInfo {
    name: string;
    address?: string;
    ssn?: string;
    accountNumber?: string;
}

export interface TaxAmounts {
    wages?: number;
    federalWithholding?: number;
    socialSecurityWages?: number;
    socialSecurityWithholding?: number;
    medicareWages?: number;
    medicareWithholding?: number;
    stateWithholding?: number;
    localWithholding?: number;
    boxes: TaxBoxValues;
}

export interface TaxBoxValues {
    box1?: number;
    box2?: number;
    box3?: number;
    box4?: number;
    box5?: number;
    box6?: number;
    box7?: number;
    box8?: number;
    box9?: number;
    box10?: number;
    box11?: number;
    box12?: number;
    box13?: number;
    box14?: number;
    box15?: number;
    box16?: number;
    box17?: number;
    box18?: number;
    box19?: number;
    box20?: number;
}

export interface TaxDocumentParsingResult {
    success: boolean;
    document?: TaxDocument;
    errors: string[];
    confidence: number;
}

export class TaxDocumentParser {
    private readonly documentPatterns: Record<TaxDocumentType, RegExp[]> = {
        W2: [
            /\bW-?2\b.*?(\d{4})/i,
            /\bWage and Tax Statement\b/i
        ],
        W2G: [
            /\bW-?2G\b.*?(\d{4})/i,
            /\bCertain Gambling Winnings\b/i
        ],
        '1099_INT': [
            /\b1099-?INT\b.*?(\d{4})/i,
            /\bInterest Income\b/i
        ],
        '1099_DIV': [
            /\b1099-?DIV\b.*?(\d{4})/i,
            /\bDividends and Distributions\b/i
        ],
        '1099_R': [
            /\b1099-?R\b.*?(\d{4})/i,
            /\bDistributions From Pensions\b/i
        ],
        '1099_MISC': [
            /\b1099-?MISC\b.*?(\d{4})/i,
            /\bMiscellaneous Income\b/i
        ],
        '1099_B': [
            /\b1099-?B\b.*?(\d{4})/i,
            /\bProceeds From Broker\b/i
        ],
        '1099_SSA': [
            /\b1099-?SSA\b.*?(\d{4})/i,
            /\bSocial Security Benefits\b/i
        ],
        K1: [
            /\bSchedule K-?1\b.*?(\d{4})/i,
            /\bPartner.*?Share of Income\b/i
        ]
    };

    parse(documentText: string): TaxDocumentParsingResult {
        const errors: string[] = [];

        try {
            const documentType = this.detectDocumentType(documentText);
            
            if (!documentType) {
                return {
                    success: false,
                    errors: ['Could not detect tax document type'],
                    confidence: 0
                };
            }

            const taxYear = this.extractTaxYear(documentText, documentType);
            const payerInfo = this.extractPayerInfo(documentText);
            const recipientInfo = this.extractRecipientInfo(documentText);
            const amounts = this.extractAmounts(documentText, documentType);

            const confidence = this.calculateConfidence(documentText, documentType, payerInfo, recipientInfo, amounts);

            return {
                success: true,
                document: {
                    documentType,
                    taxYear,
                    payerInfo,
                    recipientInfo,
                    amounts,
                    rawData: this.extractAllFields(documentText),
                    confidence
                },
                errors,
                confidence
            };
        } catch (err) {
            return {
                success: false,
                errors: [(err as Error).message],
                confidence: 0
            };
        }
    }

    private detectDocumentType(text: string): TaxDocumentType | null {
        for (const [type, patterns] of Object.entries(this.documentPatterns)) {
            for (const pattern of patterns) {
                if (pattern.test(text)) {
                    return type as TaxDocumentType;
                }
            }
        }
        return null;
    }

    private extractTaxYear(text: string, documentType: TaxDocumentType): number {
        const yearPatterns = [
            /Tax Year\s*:?\s*(\d{4})/i,
            /Calendar Year\s*:?\s*(\d{4})/i,
            /Year\s*:?\s*(\d{4})/i,
            /\b(\d{4})\b.*?(?:W-?2|1099|K-?1)/i
        ];

        for (const pattern of yearPatterns) {
            const match = text.match(pattern);
            if (match) {
                const year = parseInt(match[1]);
                if (year >= 2015 && year <= 2030) {
                    return year;
                }
            }
        }

        return new Date().getFullYear();
    }

    private extractPayerInfo(text: string): PayerInfo {
        const payerPatterns = [
            /Payer['s]?\s*(?:Name|Company)[:\s]+([A-Z][A-Z\s&']+(?:[A-Z][A-Z\s&']+)*)/im,
            /([A-Z][A-Z\s&']+(?:[A-Z][A-Z\s&']+)*)[\s,]*\d{3}[-\s]?\d{2}[-\s]?\d{4}/m,
            /Employer['s]?\s*Name[:\s]+([A-Z][A-Z\s&']+(?:[A-Z][A-Z\s&']+)*)/im
        ];

        for (const pattern of payerPatterns) {
            const match = text.match(pattern);
            if (match) {
                return {
                    name: match[1].trim()
                };
            }
        }

        return { name: '' };
    }

    private extractRecipientInfo(text: string): RecipientInfo {
        const ssnPattern = /\b(\d{3}[-\s]?\d{2}[-\s]?\d{4})\b/;
        const ssnMatch = text.match(ssnPattern);

        const namePatterns = [
            /Recipient['s]?\s*Name[:\s]+([A-Z][A-Z\s&']+\s*,?\s*[A-Z][A-Z\s&']+)/im,
            /([A-Z][A-Z\s&']+\s*,?\s*[A-Z][A-Z\s&']+)[\s,]*\d{3}[-\s]?\d{2}[-\s]?\d{4}/m
        ];

        let name = '';
        for (const pattern of namePatterns) {
            const match = text.match(pattern);
            if (match) {
                name = match[1].trim();
                break;
            }
        }

        return {
            name,
            ssn: ssnMatch ? ssnMatch[1] : undefined
        };
    }

    private extractAmounts(text: string, documentType: TaxDocumentType): TaxAmounts {
        const amounts: TaxAmounts = {
            boxes: {}
        };

        const amountPatterns: Record<string, RegExp[]> = {
            wages: [
                /Wages, tips, other compensation[:\s]*\$?([\d,]+\.?\d*)/i,
                /Box\s*1[:\s]*\$?([\d,]+\.?\d*)/i
            ],
            federalWithholding: [
                /Federal income tax withheld[:\s]*\$?([\d,]+\.?\d*)/i,
                /Box\s*2[:\s]*\$?([\d,]+\.?\d*)/i
            ],
            socialSecurityWages: [
                /Social security wages[:\s]*\$?([\d,]+\.?\d*)/i,
                /Box\s*3[:\s]*\$?([\d,]+\.?\d*)/i
            ],
            socialSecurityWithholding: [
                /Social security tax withheld[:\s]*\$?([\d,]+\.?\d*)/i,
                /Box\s*4[:\s]*\$?([\d,]+\.?\d*)/i
            ],
            medicareWages: [
                /Medicare wages and tips[:\s]*\$?([\d,]+\.?\d*)/i,
                /Box\s*5[:\s]*\$?([\d,]+\.?\d*)/i
            ],
            medicareWithholding: [
                /Medicare tax withheld[:\s]*\$?([\d,]+\.?\d*)/i,
                /Box\s*6[:\s]*\$?([\d,]+\.?\d*)/i
            ],
            stateWithholding: [
                /State income tax[:\s]*\$?([\d,]+\.?\d*)/i,
                /Box\s*17[:\s]*\$?([\d,]+\.?\d*)/i
            ]
        };

        for (const [field, patterns] of Object.entries(amountPatterns)) {
            for (const pattern of patterns) {
                const match = text.match(pattern);
                if (match) {
                    (amounts as any)[field] = parseFloat(match[1].replace(/,/g, ''));
                    break;
                }
            }
        }

        for (let i = 1; i <= 20; i++) {
            const boxPattern = new RegExp(`Box\\s*${i}[:\\s]*\\$?([\\d,]+\\.?\\d*)`, 'i');
            const boxMatch = text.match(boxPattern);
            if (boxMatch) {
                amounts.boxes[`box${i}`] = parseFloat(boxMatch[1].replace(/,/g, ''));
            }
        }

        return amounts;
    }

    private extractAllFields(text: string): Record<string, string> {
        const fields: Record<string, string> = {};
        const fieldPatterns: [string, RegExp][] = [
            ['employer_name', /Employer['s]? Name[:\s]+([^\n]+)/i],
            ['employer_address', /Employer['s]? Address[:\s]+([^\n]+)/i],
            ['employer_id', /Employer['s]? ID[:\s]+([^\n]+)/i],
            ['employee_name', /Employee['s]? Name[:\s]+([^\n]+)/i],
            ['employee_address', /Employee['s]? Address[:\s]+([^\n]+)/i],
            ['ssn', /SSN[:\s]+([^\n]+)/i],
            ['wages', /Wages[:\s]*\$?([^\n]+)/i],
            ['federal_tax', /Federal tax withheld[:\s]*\$?([^\n]+)/i],
            ['social_security_wages', /Social security wages[:\s]*\$?([^\n]+)/i],
            ['social_security_tax', /Social security tax[:\s]*\$?([^\n]+)/i],
            ['medicare_wages', /Medicare wages[:\s]*\$?([^\n]+)/i],
            ['medicare_tax', /Medicare tax[:\s]*\$?([^\n]+)/i],
            ['state_tax', /State tax[:\s]*\$?([^\n]+)/i]
        ];

        for (const [field, pattern] of fieldPatterns) {
            const match = text.match(pattern);
            if (match) {
                fields[field] = match[1].trim();
            }
        }

        return fields;
    }

    private calculateConfidence(
        text: string,
        documentType: TaxDocumentType,
        payer: PayerInfo,
        recipient: RecipientInfo,
        amounts: TaxAmounts
    ): number {
        let score = 0;
        const maxScore = 100;

        if (payer.name) score += 15;
        if (recipient.name) score += 15;
        if (recipient.ssn) score += 10;
        if (amounts.wages !== undefined) score += 15;
        if (amounts.federalWithholding !== undefined) score += 15;
        if (amounts.socialSecurityWages !== undefined) score += 10;
        if (amounts.medicareWages !== undefined) score += 10;
        if (text.length > 500) score += 10;

        return score / maxScore;
    }
}

export const taxDocumentParser = new TaxDocumentParser();
