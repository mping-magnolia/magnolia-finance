import { User } from './auth.interface.js';

export interface IMfaService {
    generateSecret(): string;
    generateQrCodeUrl(email: string, secret: string): string;
    generateBackupCodes(count?: number): string[];
    verifyTotp(secret: string, code: string): Promise<boolean>;
    createMfaToken(userId: string, expiresInMinutes?: number): Promise<string>;
    verifyMfaToken(token: string, code: string): Promise<{ valid: boolean; userId?: string; error?: string }>;
    verifyBackupCode(userId: string, code: string): Promise<boolean>;
    hashBackupCode(code: string): string;
}
