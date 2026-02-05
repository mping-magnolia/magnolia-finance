export interface DataMaskingOptions {
    preserveLength?: boolean;
    maskChar?: string;
    showFirst?: number;
    showLast?: number;
}

export interface PiiPatterns {
    ssn: RegExp;
    email: RegExp;
    phone: RegExp;
    creditCard: RegExp;
    bankAccount: RegExp;
    routingNumber: RegExp;
    dateOfBirth: RegExp;
    ipAddress: RegExp;
}

export const DEFAULT_PII_PATTERNS: PiiPatterns = {
    ssn: /\b\d{3}-\d{2}-\d{4}\b/g,
    email: /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g,
    phone: /\b(?:\+?1[-.\s]?)?\(?[0-9]{3}\)?[-.\s]?[0-9]{3}[-.\s]?[0-9]{4}\b/g,
    creditCard: /\b(?:\d{4}[-\s]?){3}\d{4}\b/g,
    bankAccount: /\b\d{8,17}\b/g,
    routingNumber: /\b\d{9}\b/g,
    dateOfBirth: /\b(?:0?[1-9]|1[0-2])[-\/](?:0?[1-9]|[12][0-9]|3[01])[-\/](?:19|20)\d{2}\b/g,
    ipAddress: /\b(?:(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.){3}(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\b/g
};

export class DataMaskingService {
    private readonly options: DataMaskingOptions;
    private readonly patterns: PiiPatterns;

    constructor(options?: Partial<DataMaskingOptions>) {
        this.options = {
            preserveLength: true,
            maskChar: '*',
            showFirst: 0,
            showLast: 4,
            ...options
        };
        this.patterns = { ...DEFAULT_PII_PATTERNS };
    }

    maskValue(value: string, showFirst: number = this.options.showFirst!, showLast: number = this.options.showLast!): string {
        if (!value) return value;
        const length = value.length;
        if (length <= showFirst + showLast) return this.options.maskChar!.repeat(length);
        const visibleStart = value.substring(0, showFirst);
        const visibleEnd = value.substring(length - showLast);
        const maskedMiddle = this.options.maskChar!.repeat(length - showFirst - showLast);
        return `${visibleStart}${maskedMiddle}${visibleEnd}`;
    }

    maskEmail(email: string): string {
        const [localPart, domain] = email.split('@');
        if (!domain) return this.maskValue(email);
        const maskedLocal = this.maskValue(localPart, 1, 0);
        return `${maskedLocal}@${domain}`;
    }

    maskPhone(phone: string): string {
        const digits = phone.replace(/\D/g, '');
        if (digits.length < 4) return this.maskValue(phone);
        return `***-***-${digits.slice(-4)}`;
    }

    maskSSN(ssn: string): string {
        return `***-**-${ssn.slice(-4)}`;
    }

    maskCreditCard(card: string): string {
        const digits = card.replace(/\D/g, '');
        return `****-****-****-${digits.slice(-4)}`;
    }

    maskBankAccount(account: string): string {
        const digits = account.replace(/\D/g, '');
        if (digits.length <= 4) return this.maskValue(account);
        return `****${digits.slice(-4)}`;
    }

    maskDateOfBirth(dob: string): string {
        return '**/**/****';
    }

    maskIPAddress(ip: string): string {
        return '***.***.***.***';
    }

    scanAndMask(text: string): string {
        let masked = text;

        masked = masked.replace(this.patterns.ssn, this.maskSSN);
        masked = masked.replace(this.patterns.email, this.maskEmail);
        masked = masked.replace(this.patterns.phone, this.maskPhone);
        masked = masked.replace(this.patterns.creditCard, this.maskCreditCard);
        masked = masked.replace(this.patterns.bankAccount, this.maskBankAccount);
        masked = masked.replace(this.patterns.dateOfBirth, this.maskDateOfBirth);
        masked = masked.replace(this.patterns.ipAddress, this.maskIPAddress);

        return masked;
    }

    maskObject<T extends Record<string, any>>(obj: T, sensitiveFields: (keyof T)[]): T {
        const masked = { ...obj };
        for (const field of sensitiveFields) {
            const value = masked[field];
            if (value !== undefined && value !== null) {
                if (typeof value === 'string') {
                    (masked as any)[field] = this.scanAndMask(value);
                }
            }
        }
        return masked;
    }

    maskUserResponse(user: Record<string, any>): Record<string, any> {
        const sensitiveFields = ['ssn', 'taxId', 'bankAccount', 'routingNumber', 'creditCard', 'password', 'apiKey'];
        const masked = { ...user };
        for (const field of sensitiveFields) {
            if (masked[field]) {
                masked[field] = '[MASKED]';
            }
        }
        return masked;
    }

    getConfig(): DataMaskingOptions {
        return { ...this.options };
    }
}

export const dataMaskingService = new DataMaskingService();
