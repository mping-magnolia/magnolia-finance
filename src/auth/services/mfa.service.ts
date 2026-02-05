import crypto from 'crypto';
import type { ServiceResult } from '../../shared/interfaces.js';

export interface MfaConfig {
    issuer: string;
    algorithm: string;
    digits: number;
    period: number;
}

export interface MfaSetupResult {
    secret: string;
    qrCodeUrl: string;
    backupCodes: string[];
}

export interface MfaVerificationResult {
    valid: boolean;
    userId?: string;
    error?: string;
}

export class MfaService {
    private readonly config: MfaConfig;
    private readonly mfaTokens: Map<string, { userId: string; expiresAt: Date }> = new Map();
    private readonly usedBackupCodes: Map<string, string> = new Map();

    constructor(config?: Partial<MfaConfig>) {
        this.config = {
            issuer: 'Magnolia Finance',
            algorithm: 'SHA1',
            digits: 6,
            period: 30,
            ...config
        };
    }

    generateSecret(): string {
        return crypto.randomBytes(32).toString('hex' as BufferEncoding).toUpperCase().replace(/(\w{4})/g, '$1 ').trim();
    }

    generateQrCodeUrl(email: string, secret: string): string {
        const encodedSecret = secret.replace(/\s/g, '').toUpperCase();
        const encodedIssuer = encodeURIComponent(this.config.issuer);
        const encodedEmail = encodeURIComponent(email);

        return `otpauth://totp/${encodedIssuer}:${encodedEmail}?secret=${encodedSecret}&issuer=${encodedIssuer}&algorithm=${this.config.algorithm}&digits=${this.config.digits}&period=${this.config.period}`;
    }

    generateBackupCodes(count: number = 10): string[] {
        const codes: string[] = [];
        for (let i = 0; i < count; i++) {
            const code = crypto.randomBytes(4).toString('hex').toUpperCase();
            codes.push(`${code.slice(0, 4)}-${code.slice(4, 8)}`);
        }
        return codes;
    }

    async verifyTotp(secret: string, code: string): Promise<boolean> {
        const decodedSecret = this.base32ToBuffer(secret);
        const epoch = Math.floor(Date.now() / 1000);
        const timeStep = this.config.period;
        const window = 1;

        for (let i = -window; i <= window; i++) {
            const time = epoch + (i * timeStep);
            const expectedCode = this.generateTotp(decodedSecret, time);

            if (this.secureCompare(code.replace(/\s/g, ''), expectedCode)) {
                return true;
            }
        }

        return false;
    }

    private generateTotp(secret: Buffer, time: number): string {
        const timeBuffer = Buffer.alloc(8);
        timeBuffer.writeBigUInt64BE(BigInt(time / this.config.period));

        const hash = crypto.createHmac(this.config.algorithm.toLowerCase(), secret)
            .update(timeBuffer)
            .digest();

        const offset = hash[hash.length - 1] & 0x0f;
        const code = ((hash[offset] & 0x7f) << 24) |
            ((hash[offset + 1] & 0xff) << 16) |
            ((hash[offset + 2] & 0xff) << 8) |
            (hash[offset + 3] & 0xff);

        return (code % Math.pow(10, this.config.digits)).toString().padStart(this.config.digits, '0');
    }

    private base32ToBuffer(base32: string): Buffer {
        const base32Chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
        let bits = '';
        let buffer: number[] = [];

        base32 = base32.toUpperCase().replace(/=+$/, '');

        for (let i = 0; i < base32.length; i++) {
            const val = base32Chars.indexOf(base32[i]);
            if (val === -1) continue;

            bits += val.toString(2).padStart(5, '0');
        }

        for (let i = 0; i + 8 <= bits.length; i += 8) {
            buffer.push(parseInt(bits.slice(i, i + 8), 2));
        }

        return Buffer.from(buffer);
    }

    private secureCompare(a: string, b: string): boolean {
        if (a.length !== b.length) {
            return false;
        }

        try {
            return crypto.timingSafeEqual(Buffer.from(a), Buffer.from(b)) === undefined;
        } catch {
            return false;
        }
    }

    async createMfaToken(userId: string, expiresInMinutes: number = 5): Promise<string> {
        const token = crypto.randomUUID();
        const expiresAt = new Date(Date.now() + expiresInMinutes * 60 * 1000);

        this.mfaTokens.set(token, { userId, expiresAt });

        setTimeout(() => {
            this.mfaTokens.delete(token);
        }, expiresInMinutes * 60 * 1000);

        return token;
    }

    async verifyMfaToken(token: string, code: string): Promise<MfaVerificationResult> {
        const mfaData = this.mfaTokens.get(token);

        if (!mfaData) {
            return { valid: false, error: 'Invalid or expired MFA token' };
        }

        if (new Date() > mfaData.expiresAt) {
            this.mfaTokens.delete(token);
            return { valid: false, error: 'MFA token expired' };
        }

        return { valid: true, userId: mfaData.userId };
    }

    async verifyBackupCode(userId: string, code: string): Promise<boolean> {
        const normalizedCode = code.replace(/\s/g, '').toUpperCase();
        const storedCode = this.usedBackupCodes.get(`${userId}:${normalizedCode}`);

        if (storedCode) {
            return false;
        }

        this.usedBackupCodes.set(`${userId}:${normalizedCode}`, userId);

        setTimeout(() => {
            this.usedBackupCodes.delete(`${userId}:${normalizedCode}`);
        }, 24 * 60 * 60 * 1000);

        return true;
    }

    hashBackupCode(code: string): string {
        return crypto.createHash('sha256').update(code.toUpperCase().replace(/\s/g, '')).digest('hex');
    }
}
