import { describe, it, expect, beforeEach, vi } from 'vitest';
import { PasswordService } from '../../src/auth/services/password.service.js';

describe('PasswordService', () => {
    let service: PasswordService;

    beforeEach(() => {
        service = new PasswordService(10);
    });

    describe('hashPassword', () => {
        it('should hash a password', async () => {
            const password = 'TestPassword123!';
            const hash = await service.hashPassword(password);

            expect(hash).toBeDefined();
            expect(hash).not.toBe(password);
            expect(hash.length).toBeGreaterThan(50);
        });

        it('should generate different hashes for same password', async () => {
            const password = 'TestPassword123!';
            const hash1 = await service.hashPassword(password);
            const hash2 = await service.hashPassword(password);

            expect(hash1).not.toBe(hash2);
        });
    });

    describe('verifyPassword', () => {
        it('should verify correct password', async () => {
            const password = 'TestPassword123!';
            const hash = await service.hashPassword(password);

            const result = await service.verifyPassword(password, hash);
            expect(result).toBe(true);
        });

        it('should reject incorrect password', async () => {
            const password = 'TestPassword123!';
            const wrongPassword = 'WrongPassword456!';
            const hash = await service.hashPassword(password);

            const result = await service.verifyPassword(wrongPassword, hash);
            expect(result).toBe(false);
        });
    });

    describe('validatePasswordStrength', () => {
        it('should reject weak passwords', () => {
            const result = service.validatePasswordStrength('weak');
            expect(result.valid).toBe(false);
            expect(result.feedback.length).toBeGreaterThan(0);
        });

        it('should accept strong passwords', () => {
            const result = service.validatePasswordStrength('StrongP@ssw0rd123');
            expect(result.valid).toBe(true);
            expect(result.feedback.length).toBe(0);
        });

        it('should require uppercase letters', () => {
            const result = service.validatePasswordStrength('lowercase123!');
            expect(result.valid).toBe(false);
            expect(result.feedback).toContain('Add uppercase letters');
        });

        it('should require lowercase letters', () => {
            const result = service.validatePasswordStrength('UPPERCASE123!');
            expect(result.valid).toBe(false);
            expect(result.feedback).toContain('Add lowercase letters');
        });

        it('should require numbers', () => {
            const result = service.validatePasswordStrength('NoNumbers!@#');
            expect(result.valid).toBe(false);
            expect(result.feedback).toContain('Add numbers');
        });

        it('should require special characters', () => {
            const result = service.validatePasswordStrength('NoSpecialChars123');
            expect(result.valid).toBe(false);
            expect(result.feedback).toContain('Add special characters');
        });

        it('should reject common patterns', () => {
            const result = service.validatePasswordStrength('Password123!');
            expect(result.valid).toBe(false);
            expect(result.feedback).toContain('Avoid common patterns');
        });
    });

    describe('generateSecurePassword', () => {
        it('should generate a password of specified length', async () => {
            const password = await service.generateSecurePassword(20);
            expect(password.length).toBe(20);
        });

        it('should contain all character types', async () => {
            const password = await service.generateSecurePassword(20);
            expect(/[A-Z]/.test(password)).toBe(true);
            expect(/[a-z]/.test(password)).toBe(true);
            expect(/\d/.test(password)).toBe(true);
            expect(/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)).toBe(true);
        });

        it('should generate unique passwords', async () => {
            const password1 = await service.generateSecurePassword();
            const password2 = await service.generateSecurePassword();
            expect(password1).not.toBe(password2);
        });
    });
});
