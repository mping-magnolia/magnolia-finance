import { describe, it, expect, beforeEach } from 'vitest';
import { DataMaskingService, dataMaskingService } from '../../src/security/data-masking.service.js';

describe('DataMaskingService', () => {
    let service: DataMaskingService;

    beforeEach(() => {
        service = new DataMaskingService();
    });

    describe('maskValue', () => {
        it('should mask value preserving length', () => {
            const result = service.maskValue('1234567890', 0, 4);
            expect(result).toBe('******7890');
        });

        it('should show first and last characters', () => {
            const result = service.maskValue('1234567890', 2, 2);
            expect(result).toBe('12****90');
        });

        it('should handle empty value', () => {
            const result = service.maskValue('');
            expect(result).toBe('');
        });

        it('should handle null/undefined', () => {
            expect(service.maskValue(null as any)).toBe(null);
            expect(service.maskValue(undefined as any)).toBe(undefined);
        });
    });

    describe('maskEmail', () => {
        it('should mask email correctly', () => {
            const result = service.maskEmail('john.doe@example.com');
            expect(result).toBe('j**********@example.com');
        });

        it('should handle short email', () => {
            const result = service.maskEmail('a@b.com');
            expect(result).toBe('a@b.com');
        });
    });

    describe('maskPhone', () => {
        it('should mask full phone number', () => {
            const result = service.maskPhone('555-123-4567');
            expect(result).toBe('***-***-4567');
        });

        it('should handle phone without dashes', () => {
            const result = service.maskPhone('5551234567');
            expect(result).toBe('***-***-4567');
        });
    });

    describe('maskSSN', () => {
        it('should mask SSN', () => {
            const result = service.maskSSN('123-45-6789');
            expect(result).toBe('***-**-6789');
        });
    });

    describe('maskCreditCard', () => {
        it('should mask credit card', () => {
            const result = service.maskCreditCard('4111-1111-1111-1111');
            expect(result).toBe('****-****-****-1111');
        });
    });

    describe('maskBankAccount', () => {
        it('should mask bank account', () => {
            const result = service.maskBankAccount('1234567890');
            expect(result).toBe('****67890');
        });
    });

    describe('scanAndMask', () => {
        it('should mask all PII in text', () => {
            const text = 'Contact john@example.com, SSN: 123-45-6789, Phone: 555-123-4567';
            const result = service.scanAndMask(text);

            expect(result).not.toContain('john@example.com');
            expect(result).not.toContain('123-45-6789');
            expect(result).not.toContain('555-123-4567');
        });

        it('should mask credit card in text', () => {
            const text = 'Card: 4111-1111-1111-1111';
            const result = service.scanAndMask(text);

            expect(result).not.toContain('4111-1111-1111-1111');
            expect(result).toContain('****');
        });
    });

    describe('maskObject', () => {
        it('should mask sensitive fields', () => {
            const obj = {
                name: 'John',
                ssn: '123-45-6789',
                email: 'john@example.com'
            };

            const result = service.maskObject(obj, ['ssn', 'email'] as any);

            expect(result.name).toBe('John');
            expect(result.ssn).toBe('***-**-6789');
            expect(result.email).toBe('j**********@example.com');
        });
    });

    describe('maskUserResponse', () => {
        it('should mask user fields', () => {
            const user = {
                id: '123',
                name: 'John',
                ssn: '123-45-6789',
                bankAccount: '1234567890',
                password: 'secret'
            };

            const result = service.maskUserResponse(user);

            expect(result.id).toBe('123');
            expect(result.name).toBe('John');
            expect(result.ssn).toBe('[MASKED]');
            expect(result.bankAccount).toBe('[MASKED]');
            expect(result.password).toBe('[MASKED]');
        });
    });
});

describe('dataMaskingService singleton', () => {
    it('should be exported', () => {
        expect(dataMaskingService).toBeDefined();
        expect(dataMaskingService).instanceOf(DataMaskingService);
    });
});
