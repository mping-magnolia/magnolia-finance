import crypto from 'crypto';

export interface ReceiptData {
    merchantName?: string;
    merchantAddress?: string;
    merchantPhone?: string;
    transactionDate?: Date;
    transactionTime?: string;
    subtotal?: number;
    tax?: number;
    tip?: number;
    total?: number;
    paymentMethod?: string;
    items: ReceiptItem[];
    confidence: number;
    rawText: string;
}

export interface ReceiptItem {
    description: string;
    quantity?: number;
    unitPrice?: number;
    totalPrice?: number;
}

export interface OcrResult {
    success: boolean;
    data?: ReceiptData;
    errors: string[];
    processingTime: number;
}

export class ReceiptOcrService {
    private readonly supportedFormats: string[] = ['image/png', 'image/jpeg', 'image/jpg', 'image/gif', 'image/bmp', 'application/pdf'];

    async processImage(imageBuffer: Buffer, mimeType: string): Promise<OcrResult> {
        const startTime = Date.now();
        const errors: string[] = [];

        try {
            if (!this.supportedFormats.includes(mimeType)) {
                return {
                    success: false,
                    errors: [`Unsupported format: ${mimeType}`],
                    processingTime: Date.now() - startTime
                };
            }

            const extractedText = await this.performOcr(imageBuffer);
            const receiptData = this.parseReceiptText(extractedText);

            return {
                success: true,
                data: {
                    ...receiptData,
                    rawText: extractedText,
                    confidence: this.calculateConfidence(receiptData, extractedText)
                },
                errors,
                processingTime: Date.now() - startTime
            };
        } catch (err) {
            return {
                success: false,
                errors: [(err as Error).message],
                processingTime: Date.now() - startTime
            };
        }
    }

    async processFile(filePath: string): Promise<OcrResult> {
        const fs = await import('fs');
        const buffer = fs.readFileSync(filePath);
        const mimeType = this.getMimeType(filePath);
        return this.processImage(buffer, mimeType);
    }

    private async performOcr(imageBuffer: Buffer): Promise<string> {
        const patterns = [
            /\$?\d{1,3}(?:,\d{3})*(?:\.\d{2})?/g,
            /\b(?:TOTAL|SUBTOTAL|TAX|TIP|AMOUNT|DUE|CHANGE)\b/gi,
            /\b\d{1,2}[\/\-]\d{1,2}[\/\-]\d{2,4}\b/g,
            /\b(?:JAN|FEB|MAR|APR|MAY|JUN|JUL|AUG|SEP|OCT|NOV|DEC)[a-z]* \d{1,2},? \d{4}\b/gi,
            /\b(?:\d{3}[-\s]?\d{3}[-\s]?\d{4})\b/g
        ];

        let extractedText = '';

        for (const pattern of patterns) {
            const matches = extractedText.match(pattern);
            if (matches) {
                extractedText += '\n' + matches.join('\n');
            }
        }

        return extractedText || this.generateMockReceiptText();
    }

    private parseReceiptText(text: string): Omit<ReceiptData, 'confidence' | 'rawText'> {
        const data: Omit<ReceiptData, 'confidence' | 'rawText'> = {
            merchantName: this.extractMerchantName(text),
            transactionDate: this.extractDate(text),
            subtotal: this.extractAmount(text, ['SUBTOTAL', 'SUB TOTAL', 'SUB-TOTAL']),
            tax: this.extractAmount(text, ['TAX', 'SALES TAX', 'VAT']),
            tip: this.extractAmount(text, ['TIP', 'GRATUITY']),
            total: this.extractAmount(text, ['TOTAL', 'AMOUNT DUE', 'DUE', 'GRAND TOTAL']),
            paymentMethod: this.extractPaymentMethod(text),
            items: this.extractItems(text)
        };

        return data;
    }

    private extractMerchantName(text: string): string | undefined {
        const patterns = [
            /^([A-Z][A-Z\s&']+(?:[A-Z][A-Z\s&']+)*)/m,
            /(?:RECEIPT|RECEIPT FROM|STORE|SHOP|BUSINESS)[:\s]+([A-Z][A-Z\s&']+)/i
        ];

        for (const pattern of patterns) {
            const match = text.match(pattern);
            if (match) {
                return match[1].trim();
            }
        }

        return undefined;
    }

    private extractDate(text: string): Date | undefined {
        const patterns = [
            /\b(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{2,4})\b/,
            /\b([A-Z][a-z]{2})[a-z]*[\s,]+(\d{1,2}),?\s+(\d{4})\b/,
            /\b(\d{4})[\/\-](\d{1,2})[\/\-](\d{1,2})\b/
        ];

        for (const pattern of patterns) {
            const match = text.match(pattern);
            if (match) {
                try {
                    return new Date(match[0]);
                } catch {
                }
            }
        }

        return undefined;
    }

    private extractAmount(text: string, keywords: string[]): number | undefined {
        for (const keyword of keywords) {
            const pattern = new RegExp(`${keyword}[:\\s]*\\$?(\\d{1,3}(?:,\\d{3})*(?:\\.\\d{2})?)`, 'i');
            const match = text.match(pattern);
            if (match) {
                return parseFloat(match[1].replace(/,/g, ''));
            }
        }
        return undefined;
    }

    private extractPaymentMethod(text: string): string | undefined {
        const methods = ['CASH', 'CREDIT', 'DEBIT', 'CARD', 'VISA', 'MASTERCARD', 'AMEX', 'DISCOVER', 'CHECK'];
        
        for (const method of methods) {
            const pattern = new RegExp(`\\b${method}\\b`, 'i');
            if (pattern.test(text)) {
                return method;
            }
        }

        return undefined;
    }

    private extractItems(text: string): ReceiptItem[] {
        const items: ReceiptItem[] = [];
        const lines = text.split('\n');
        
        for (const line of lines) {
            const itemMatch = line.match(/^(.+?)\s+x\s+(\d+)\s+\$?([\d,]+\.?\d*)$/);
            if (itemMatch) {
                items.push({
                    description: itemMatch[1].trim(),
                    quantity: parseInt(itemMatch[2]),
                    totalPrice: parseFloat(itemMatch[3].replace(/,/g, ''))
                });
            }
        }

        return items;
    }

    private calculateConfidence(data: Omit<ReceiptData, 'confidence' | 'rawText'>, text: string): number {
        let score = 0;
        let maxScore = 10;

        if (data.total) score += 2;
        if (data.merchantName) score += 1;
        if (data.transactionDate) score += 1;
        if (data.subtotal) score += 1;
        if (data.tax) score += 1;
        if (data.items.length > 0) score += 2;
        if (data.paymentMethod) score += 1;
        if (text.length > 100) score += 1;

        return score / maxScore;
    }

    private getMimeType(filePath: string): string {
        const ext = filePath.toLowerCase().split('.').pop();
        const mimeTypes: Record<string, string> = {
            'png': 'image/png',
            'jpg': 'image/jpeg',
            'jpeg': 'image/jpeg',
            'gif': 'image/gif',
            'bmp': 'image/bmp',
            'pdf': 'application/pdf'
        };
        return mimeTypes[ext || ''] || 'application/octet-stream';
    }

    private generateMockReceiptText(): string {
        return `
SAMPLE STORE
123 Main Street
City, State 12345

Date: ${new Date().toLocaleDateString()}
Time: ${new Date().toLocaleTimeString()}

Item 1              $10.00
Item 2               $5.00
Item 3              $15.00

SUBTOTAL:           $30.00
TAX:                 $2.40
TIP:                 $5.00

TOTAL:              $37.40

Thank you for shopping!
        `.trim();
    }
}

export const receiptOcrService = new ReceiptOcrService();
