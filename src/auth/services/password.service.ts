import crypto from 'crypto';
import bcrypt from 'bcrypt';

export interface PasswordHash {
    hash: string;
    salt: string;
}

export class PasswordService {
    private readonly saltRounds: number;

    constructor(saltRounds: number = 12) {
        this.saltRounds = saltRounds;
    }

    async hashPassword(password: string): Promise<string> {
        const salt = await bcrypt.genSalt(this.saltRounds);
        return bcrypt.hash(password, salt);
    }

    async verifyPassword(password: string, hashedPassword: string): Promise<boolean> {
        return bcrypt.compare(password, hashedPassword);
    }

    validatePasswordStrength(password: string): {
        valid: boolean;
        score: number;
        feedback: string[];
    } {
        const feedback: string[] = [];
        let score = 0;

        if (password.length >= 12) score += 1;
        else feedback.push('Use at least 12 characters');

        if (password.length >= 16) score += 1;

        if (/[A-Z]/.test(password)) score += 1;
        else feedback.push('Add uppercase letters');

        if (/[a-z]/.test(password)) score += 1;
        else feedback.push('Add lowercase letters');

        if (/\d/.test(password)) score += 1;
        else feedback.push('Add numbers');

        if (/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) score += 1;
        else feedback.push('Add special characters');

        if (password.length >= 20) score += 1;

        const hasNoCommonPatterns = !this.containsCommonPatterns(password);
        if (hasNoCommonPatterns) score += 1;
        else feedback.push('Avoid common patterns');

        return {
            valid: score >= 5,
            score: Math.min(score, 7),
            feedback
        };
    }

    private containsCommonPatterns(password: string): boolean {
        const commonPatterns = [
            'password',
            '123456',
            'qwerty',
            'abc123',
            'letmein',
            'welcome',
            'admin',
            'login',
            'magnolia',
            'finance'
        ];

        const lowerPassword = password.toLowerCase();
        return commonPatterns.some(pattern => lowerPassword.includes(pattern));
    }

    async generateSecurePassword(length: number = 16): Promise<string> {
        const uppercase = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
        const lowercase = 'abcdefghijklmnopqrstuvwxyz';
        const numbers = '0123456789';
        const special = '!@#$%^&*()_+-=[]{}|;:,.<>?';
        const allChars = uppercase + lowercase + numbers + special;

        let password = '';

        password += uppercase[crypto.randomInt(uppercase.length)];
        password += lowercase[crypto.randomInt(lowercase.length)];
        password += numbers[crypto.randomInt(numbers.length)];
        password += special[crypto.randomInt(special.length)];

        for (let i = password.length; i < length; i++) {
            password += allChars[crypto.randomInt(allChars.length)];
        }

        const chars = password.split('');
        for (let i = chars.length - 1; i > 0; i--) {
            const j = crypto.randomInt(i + 1);
            [chars[i], chars[j]] = [chars[j], chars[i]];
        }
        return chars.join('');
    }

    async hashWithSalt(password: string): Promise<PasswordHash> {
        const salt = crypto.randomBytes(32).toString('hex');
        const hash = crypto.pbkdf2Sync(password, salt, 100000, 64, 'sha512').toString('hex');
        return { hash, salt };
    }

    verifyWithSalt(password: string, salt: string, hash: string): boolean {
        const computedHash = crypto.pbkdf2Sync(password, salt, 100000, 64, 'sha512').toString('hex');
        return crypto.timingSafeEqual(Buffer.from(hash), Buffer.from(computedHash));
    }
}
