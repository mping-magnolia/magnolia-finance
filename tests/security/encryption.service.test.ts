import { describe, it, expect, beforeEach } from 'vitest';
import { EncryptionService, encryptionService } from '../../src/security/encryption.service.js';

describe('EncryptionService', () => {
    let service: EncryptionService;

    beforeEach(() => {
        service = new EncryptionService('test-master-key-32-chars!', { iterations: 1000 });
    });

    describe('encrypt/decrypt', () => {
        it('should encrypt and decrypt text', () => {
            const plaintext = 'Sensitive financial data';
            const result = service.encrypt(plaintext);

            expect(result.success).toBe(true);
            expect(result.data).toBeDefined();

            const decryptResult = service.decrypt(result.data!);
            expect(decryptResult.success).toBe(true);
            expect(decryptResult.data).toBe(plaintext);
        });

        it('should produce different ciphertext for same plaintext', () => {
            const plaintext = 'Test data';
            const result1 = service.encrypt(plaintext);
            const result2 = service.encrypt(plaintext);

            expect(result1.data!.encryptedData).not.toBe(result2.data!.encryptedData);
            expect(result1.data!.iv).not.toBe(result2.data!.iv);
        });

        it('should include required fields', () => {
            const result = service.encrypt('test');

            expect(result.data!.iv).toBeDefined();
            expect(result.data!.authTag).toBeDefined();
            expect(result.data!.salt).toBeDefined();
            expect(result.data!.encryptedData).toBeDefined();
            expect(result.data!.version).toBe(1);
        });
    });

    describe('encryptFields/decryptFields', () => {
        it('should encrypt and decrypt object fields', () => {
            const data = {
                name: 'John Doe',
                ssn: '123-45-6789',
                email: 'john@example.com'
            };

            const { encrypted, encryptedFields } = service.encryptFields(
                data,
                ['ssn', 'email'] as any
            );

            expect(encrypted.ssn).toBe('[ENCRYPTED]');
            expect(encrypted.email).toBe('[ENCRYPTED]');
            expect(encrypted.name).toBe('John Doe');

            const decrypted = service.decryptFields(encrypted, encryptedFields);
            expect(decrypted.ssn).toBe('123-45-6789');
            expect(decrypted.email).toBe('john@example.com');
        });
    });

    describe('hash functions', () => {
        it('should hash data consistently', () => {
            const data = 'test data';
            const hash1 = service.hash(data);
            const hash2 = service.hash(data);

            expect(hash1).toBe(hash2);
            expect(hash1).not.toBe(data);
        });

        it('should hash with salt and verify', () => {
            const data = 'test data';
            const { hash, salt } = service.hashWithSalt(data);

            expect(service.verifyHash(data, hash, salt)).toBe(true);
            expect(service.verifyHash('wrong data', hash, salt)).toBe(false);
        });

        it('should produce different hashes with different salts', () => {
            const data = 'test data';
            const { hash: hash1, salt: salt1 } = service.hashWithSalt(data);
            const { hash: hash2, salt: salt2 } = service.hashWithSalt(data);

            expect(hash1).not.toBe(hash2);
            expect(salt1).not.toBe(salt2);
        });
    });

    describe('generateSecureToken', () => {
        it('should generate tokens of specified length', () => {
            const token = service.generateSecureToken(32);
            expect(token.length).toBe(64);
        });

        it('should generate unique tokens', () => {
            const token1 = service.generateSecureToken();
            const token2 = service.generateSecureToken();

            expect(token1).not.toBe(token2);
        });
    });

    describe('error handling', () => {
        it('should handle invalid decryption', () => {
            const invalidData = {
                iv: 'invalid',
                authTag: 'invalid',
                salt: 'invalid',
                encryptedData: 'invalid',
                version: 1
            };

            const result = service.decrypt(invalidData);
            expect(result.success).toBe(false);
            expect(result.error).toBeDefined();
        });
    });
});

describe('encryptionService singleton', () => {
    it('should be exported', () => {
        expect(encryptionService).toBeDefined();
        expect(encryptionService).instanceOf(EncryptionService);
    });
});
