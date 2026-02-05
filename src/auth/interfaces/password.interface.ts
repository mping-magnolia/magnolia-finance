export interface IPasswordService {
    hashPassword(password: string): Promise<string>;
    verifyPassword(password: string, hashedPassword: string): Promise<boolean>;
    validatePasswordStrength(password: string): { valid: boolean; score: number; feedback: string[] };
    generateSecurePassword(length?: number): Promise<string>;
}
