import crypto, { CipherGCM, DecipherGCM } from 'crypto';

export interface EncryptionConfig {
    algorithm: 'aes-256-gcm' | 'aes-256-cbc';
    keyDerivation: 'pbkdf2' | 'scrypt' | 'argon2';
    iterations: number;
    saltLength: number;
    ivLength: number;
    authTagLength: number;
    keyLength: number;
}

export interface EncryptedData {
    iv: string;
    authTag: string;
    salt: string;
    encryptedData: string;
    version: number;
}

export interface EncryptionResult {
    success: boolean;
    data?: EncryptedData;
    error?: string;
}

export interface DecryptionResult {
    success: boolean;
    data?: string;
    error?: string;
}

const DEFAULT_CONFIG: EncryptionConfig = {
    algorithm: 'aes-256-gcm',
    keyDerivation: 'pbkdf2',
    iterations: 100000,
    saltLength: 32,
    ivLength: 16,
    authTagLength: 16,
    keyLength: 32
};

export class EncryptionService {
    private readonly config: EncryptionConfig;
    private readonly masterKey: string;

    constructor(masterKey?: string, config?: Partial<EncryptionConfig>) {
        this.masterKey = masterKey || process.env.ENCRYPTION_KEY || this.generateFallbackKey();
        this.config = { ...DEFAULT_CONFIG, ...config };
    }

    private generateFallbackKey(): string {
        return crypto.randomBytes(32).toString('hex');
    }

    encrypt(plaintext: string): EncryptionResult {
        try {
            const salt = crypto.randomBytes(this.config.saltLength);
            const key = this.deriveKey(salt);
            const iv = crypto.randomBytes(this.config.ivLength);

            const cipher = crypto.createCipheriv(this.config.algorithm, key, iv) as CipherGCM;

            let encrypted = cipher.update(plaintext, 'utf8', 'hex');
            encrypted += cipher.final('hex');

            const authTag = cipher.getAuthTag();

            return {
                success: true,
                data: {
                    iv: iv.toString('hex'),
                    authTag: authTag.toString('hex'),
                    salt: salt.toString('hex'),
                    encryptedData: encrypted,
                    version: 1
                }
            };
        } catch (error) {
            return { success: false, error: (error as Error).message };
        }
    }

    decrypt(encryptedData: EncryptedData): DecryptionResult {
        try {
            const salt = Buffer.from(encryptedData.salt, 'hex');
            const key = this.deriveKey(salt);
            const iv = Buffer.from(encryptedData.iv, 'hex');
            const authTag = Buffer.from(encryptedData.authTag, 'hex');

            const decipher = crypto.createDecipheriv(this.config.algorithm, key, iv) as DecipherGCM;
            decipher.setAuthTag(authTag);

            let decrypted = decipher.update(encryptedData.encryptedData, 'hex', 'utf8');
            decrypted += decipher.final('utf8');

            return { success: true, data: decrypted };
        } catch (error) {
            return { success: false, error: (error as Error).message };
        }
    }

    private deriveKey(salt: Buffer): Buffer {
        switch (this.config.keyDerivation) {
            case 'pbkdf2':
                return crypto.pbkdf2Sync(
                    this.masterKey,
                    salt,
                    this.config.iterations,
                    this.config.keyLength,
                    'sha512'
                );
            case 'scrypt':
                return crypto.scryptSync(
                    this.masterKey,
                    salt,
                    this.config.keyLength
                );
            default:
                throw new Error(`Unsupported key derivation: ${this.config.keyDerivation}`);
        }
    }

    encryptBuffer(buffer: Buffer): EncryptionResult {
        const plaintext = buffer.toString('base64');
        return this.encrypt(plaintext);
    }

    encryptFields<T extends Record<string, any>>(
        data: T,
        fieldsToEncrypt: (keyof T)[]
    ): { encrypted: T; encryptedFields: Map<keyof T, EncryptedData> } {
        const encryptedFields = new Map<keyof T, EncryptedData>();

        const encrypted = { ...data };

        for (const field of fieldsToEncrypt) {
            const value = encrypted[field];
            if (value !== undefined && value !== null) {
                const result = this.encrypt(String(value));
                if (result.success && result.data) {
                    encrypted[field] = '[ENCRYPTED]' as any;
                    encryptedFields.set(field, result.data);
                }
            }
        }

        return { encrypted, encryptedFields };
    }

    decryptFields<T extends Record<string, any>>(
        data: T,
        encryptedFields: Map<keyof T, EncryptedData>
    ): T {
        const decrypted = { ...data };

        for (const [field, encryptedData] of encryptedFields) {
            const result = this.decrypt(encryptedData);
            if (result.success && result.data) {
                (decrypted as any)[field] = result.data;
            }
        }

        return decrypted;
    }

    hash(data: string): string {
        return crypto.createHash('sha256').update(data).digest('hex');
    }

    hashWithSalt(data: string, salt?: string): { hash: string; salt: string } {
        const useSalt = salt || crypto.randomBytes(32).toString('hex');
        const hash = crypto.pbkdf2Sync(data, useSalt, this.config.iterations, 64, 'sha512').toString('hex');
        return { hash, salt: useSalt };
    }

    verifyHash(data: string, hash: string, salt: string): boolean {
        const { hash: computedHash } = this.hashWithSalt(data, salt);
        return crypto.timingSafeEqual(Buffer.from(hash), Buffer.from(computedHash));
    }

    generateSecureToken(length: number = 32): string {
        return crypto.randomBytes(length).toString('hex');
    }

    getConfig(): EncryptionConfig {
        return { ...this.config };
    }
}

export const encryptionService = new EncryptionService();
