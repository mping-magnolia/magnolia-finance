export interface InvoiceData {
    invoiceNumber?: string;
    invoiceDate?: Date;
    dueDate?: Date;
    vendorInfo: VendorInfo;
    customerInfo: CustomerInfo;
    lineItems: InvoiceLineItem[];
    subtotal: number;
    taxAmount: number;
    shippingAmount: number;
    discountAmount: number;
    total: number;
    amountPaid: number;
    amountDue: number;
    currency: string;
    paymentTerms?: string;
    notes?: string;
    confidence: number;
    rawText: string;
}

export interface VendorInfo {
    name?: string;
    address?: string;
    phone?: string;
    email?: string;
    taxId?: string;
    accountNumber?: string;
}

export interface CustomerInfo {
    name?: string;
    address?: string;
    phone?: string;
    email?: string;
    accountNumber?: string;
    purchaseOrderNumber?: string;
}

export interface InvoiceLineItem {
    description: string;
    quantity: number;
    unitPrice: number;
    discount?: number;
    tax?: number;
    totalPrice: number;
    sku?: string;
    category?: string;
}

export interface InvoiceParsingResult {
    success: boolean;
    data?: InvoiceData;
    errors: string[];
    confidence: number;
}

export class InvoiceParser {
    parse(invoiceText: string): InvoiceParsingResult {
        const errors: string[] = [];

        try {
            const invoiceNumber = this.extractInvoiceNumber(invoiceText);
            const invoiceDate = this.extractDate(invoiceText, 'invoice');
            const dueDate = this.extractDate(invoiceText, 'due');
            const vendorInfo = this.extractVendorInfo(invoiceText);
            const customerInfo = this.extractCustomerInfo(invoiceText);
            const lineItems = this.extractLineItems(invoiceText);
            const amounts = this.extractAmounts(invoiceText);
            const paymentTerms = this.extractPaymentTerms(invoiceText);

            const confidence = this.calculateConfidence(invoiceText, vendorInfo, customerInfo, amounts, lineItems);

            return {
                success: true,
                data: {
                    invoiceNumber,
                    invoiceDate,
                    dueDate,
                    vendorInfo,
                    customerInfo,
                    lineItems,
                    ...amounts,
                    paymentTerms,
                    rawText: invoiceText,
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

    private extractInvoiceNumber(text: string): string | undefined {
        const patterns = [
            /INVOICE\s*#?\s*:?\s*([A-Z0-9-]+)/i,
            /INV\s*[:#]?\s*([A-Z0-9-]+)/i,
            /Invoice\s*Number[:\s]*([A-Z0-9-]+)/i,
            /Invoice\s*#[:\s]*([A-Z0-9-]+)/i
        ];

        for (const pattern of patterns) {
            const match = text.match(pattern);
            if (match) {
                return match[1].trim();
            }
        }

        return undefined;
    }

    private extractDate(text: string, type: 'invoice' | 'due'): Date | undefined {
        const patterns = type === 'invoice' ? [
            /Invoice\s*Date[:\s]*(\d{1,2}[\/\-]\d{1,2}[\/\-]\d{2,4})/i,
            /Date[:\s]*(\d{1,2}[\/\-]\d{1,2}[\/\-]\d{2,4})/i,
            /(\d{1,2}\s+(?:JAN|FEB|MAR|APR|MAY|JUN|JUL|AUG|SEP|OCT|NOV|DEC)[a-z]*\s+\d{2,4})/i
        ] : [
            /Due\s*Date[:\s]*(\d{1,2}[\/\-]\d{1,2}[\/\-]\d{2,4})/i,
            /Payment\s*Due[:\s]*(\d{1,2}[\/\-]\d{1,2}[\/\-]\d{2,4})/i,
            /Due\s+By[:\s]*(\d{1,2}[\/\-]\d{1,2}[\/\-]\d{2,4})/i
        ];

        for (const pattern of patterns) {
            const match = text.match(pattern);
            if (match) {
                const date = new Date(match[1]);
                if (!isNaN(date.getTime())) {
                    return date;
                }
            }
        }

        return undefined;
    }

    private extractVendorInfo(text: string): VendorInfo {
        const info: VendorInfo = { address: '' };

        const namePatterns = [
            /FROM[:\s]*([A-Z][A-Z\s&']+(?:[A-Z][A-Z\s&']+)*)/m,
            /BILL\s*FROM[:\s]*([A-Z][A-Z\s&']+(?:[A-Z][A-Z\s&']+)*)/mi,
            /VENDOR[:\s]*([A-Z][A-Z\s&']+(?:[A-Z][A-Z\s&']+)*)/mi
        ];

        for (const pattern of namePatterns) {
            const match = text.match(pattern);
            if (match) {
                info.name = match[1].trim();
                break;
            }
        }

        const phonePattern = /(?:\+?1[-.\s]?)?\(?[0-9]{3}\)?[-.\s]?[0-9]{3}[-.\s]?[0-9]{4}/;
        const phoneMatch = text.match(phonePattern);
        if (phoneMatch) {
            info.phone = phoneMatch[0];
        }

        const emailPattern = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/;
        const emailMatch = text.match(emailPattern);
        if (emailMatch) {
            info.email = emailMatch[0];
        }

        const taxIdPattern = /Tax\s*ID[:\s]*(\d{2}[-\s]?\d{7})/i;
        const taxIdMatch = text.match(taxIdPattern);
        if (taxIdMatch) {
            info.taxId = taxIdMatch[1];
        }

        return info;
    }

    private extractCustomerInfo(text: string): CustomerInfo {
        const info: CustomerInfo = { address: '' };

        const namePatterns = [
            /BILL\s*TO[:\s]*([A-Z][A-Z\s&']+(?:[A-Z][A-Z\s&']+)*)/mi,
            /SHIP\s*TO[:\s]*([A-Z][A-Z\s&']+(?:[A-Z][A-Z\s&']+)*)/mi,
            /TO[:\s]*([A-Z][A-Z\s&']+(?:[A-Z][A-Z\s&']+)*)/m
        ];

        for (const pattern of namePatterns) {
            const match = text.match(pattern);
            if (match) {
                info.name = match[1].trim();
                break;
            }
        }

        const poPattern = /PO\s*#?\s*:?\s*([A-Z0-9-]+)/i;
        const poMatch = text.match(poPattern);
        if (poMatch) {
            info.purchaseOrderNumber = poMatch[1];
        }

        return info;
    }

    private extractLineItems(text: string): InvoiceLineItem[] {
        const items: InvoiceLineItem[] = [];

        const lines = text.split('\n');
        let foundItemSection = false;

        for (const line of lines) {
            if (/(?:Description|Qty|Quantity|Unit|Amount|Total)/i.test(line)) {
                foundItemSection = true;
                continue;
            }

            if (!foundItemSection) continue;

            const itemMatch = line.match(/^(.+?)\s+(\d+(?:\.\d+)?)\s+\$?([\d,]+\.?\d*)\s+\$?([\d,]+\.?\d*)$/);
            if (itemMatch) {
                items.push({
                    description: itemMatch[1].trim(),
                    quantity: parseFloat(itemMatch[2]),
                    unitPrice: parseFloat(itemMatch[3].replace(/,/g, '')),
                    totalPrice: parseFloat(itemMatch[4].replace(/,/g, ''))
                });
            }
        }

        return items;
    }

    private extractAmounts(text: string): Omit<InvoiceData, 'vendorInfo' | 'customerInfo' | 'lineItems' | 'invoiceNumber' | 'invoiceDate' | 'dueDate' | 'paymentNotes' | 'rawText' | 'confidence'> {
        const subtotal = this.extractAmount(text, ['SUBTOTAL', 'SUB TOTAL', 'MERCHANDISE', 'Goods']);
        const taxAmount = this.extractAmount(text, ['TAX', 'SALES TAX', 'VAT', 'GST']);
        const shippingAmount = this.extractAmount(text, ['SHIPPING', 'FREIGHT', 'DELIVERY', 'HANDLING']);
        const discountAmount = this.extractAmount(text, ['DISCOUNT', 'REBATE']);
        const total = this.extractAmount(text, ['TOTAL', 'AMOUNT DUE', 'GRAND TOTAL', 'BALANCE DUE']);
        const amountPaid = this.extractAmount(text, ['PAID', 'PAYMENT']);
        const amountDue = this.extractAmount(text, ['DUE', 'BALANCE', 'REMAINING']);

        return {
            subtotal: subtotal || 0,
            taxAmount: taxAmount || 0,
            shippingAmount: shippingAmount || 0,
            discountAmount: discountAmount || 0,
            total: total || 0,
            amountPaid: amountPaid || 0,
            amountDue: amountDue || 0,
            currency: this.extractCurrency(text)
        };
    }

    private extractAmount(text: string, keywords: string[]): number | undefined {
        for (const keyword of keywords) {
            const pattern = new RegExp(`${keyword}[:\\s]*\\$?([\\d,]+\\.?\\d*)`, 'i');
            const match = text.match(pattern);
            if (match) {
                return parseFloat(match[1].replace(/,/g, ''));
            }
        }
        return undefined;
    }

    private extractCurrency(text: string): string {
        const currencyPatterns = [
            /\$\s*([A-Z]{3})/,
            /Currency[:\s]*([A-Z]{3})/i,
            /USD|EUR|GBP|CAD/
        ];

        for (const pattern of currencyPatterns) {
            const match = text.match(pattern);
            if (match) {
                const currency = match[1] || match[0];
                if (currency === 'USD' || currency === 'EUR' || currency === 'GBP' || currency === 'CAD') {
                    return currency;
                }
            }
        }

        return 'USD';
    }

    private extractPaymentTerms(text: string): string | undefined {
        const termsPatterns = [
            /Payment\s*Terms?[:\s]*([^\n]+)/i,
            /Terms[:\s]*([^\n]+)/i,
            /(Net\s*\d+)/i,
            /(Due\s+on\s+Receipt)/i
        ];

        for (const pattern of termsPatterns) {
            const match = text.match(pattern);
            if (match) {
                return match[1].trim();
            }
        }

        return undefined;
    }

    private calculateConfidence(text: string, vendor: VendorInfo, customer: CustomerInfo, amounts: any, items: InvoiceLineItem[]): number {
        let score = 0;
        const maxScore = 100;

        if (vendor.name) score += 15;
        if (customer.name) score += 10;
        if (amounts.total) score += 20;
        if (items.length > 0) score += items.length * 5;
        if (amounts.subtotal) score += 10;
        if (amounts.taxAmount) score += 5;
        if (text.length > 500) score += 10;
        if (this.hasInvoiceNumberFormat(text)) score += 10;

        return Math.min(score / maxScore, 1);
    }

    private hasInvoiceNumberFormat(text: string): boolean {
        return /INVOICE|INV\s*#/i.test(text);
    }
}

export const invoiceParser = new InvoiceParser();
