import jwt, { SignOptions } from 'jsonwebtoken';
import crypto from 'crypto';
import {
    TokenPayload,
    RefreshTokenPayload,
    User,
    UserRole,
    AuthConfig,
    DEFAULT_AUTH_CONFIG,
    LoginCredentials,
    RegisterRequest,
    MfaVerifyRequest
} from '../interfaces/auth.interface.js';
import { IUserRepository } from '../repositories/user.repository.js';
import { PasswordService } from './password.service.js';
import { MfaService } from './mfa.service.js';
import { AuditService } from './audit.service.js';

interface AuthResult {
    success: boolean;
    accessToken?: string;
    refreshToken?: string;
    user?: User;
    error?: string;
    requiresMfa?: boolean;
    mfaToken?: string;
}

export class AuthenticationService {
    private readonly config: AuthConfig;
    private readonly refreshTokenBlacklist: Set<string> = new Set();
    private passwordService: PasswordService;
    private mfaService: MfaService;

    constructor(
        private readonly userRepository: IUserRepository,
        private readonly auditService: AuditService
    ) {
        this.config = { ...DEFAULT_AUTH_CONFIG };
        this.passwordService = new PasswordService();
        this.mfaService = new MfaService();
    }

    async login(credentials: LoginCredentials, ipAddress: string, userAgent: string): Promise<AuthResult> {
        try {
            const user = await this.userRepository.findByEmail(credentials.email);
            if (!user) {
                return { success: false, error: 'Invalid credentials' };
            }
            if (!user.isActive) {
                return { success: false, error: 'Account is deactivated' };
            }
            const isPasswordValid = await this.passwordService.verifyPassword(credentials.password, user.passwordHash || '');
            if (!isPasswordValid) {
                return { success: false, error: 'Invalid credentials' };
            }
            if (user.mfaEnabled) {
                const mfaToken = await this.mfaService.createMfaToken(user.id);
                return { success: true, requiresMfa: true, mfaToken };
            }
            const tokens = await this.createTokens(user);
            await this.updateLastLogin(user.id, ipAddress);
            return { success: true, accessToken: tokens.accessToken, refreshToken: tokens.refreshToken, user };
        } catch (error) {
            return { success: false, error: 'Authentication failed' };
        }
    }

    async verifyMfa(request: MfaVerifyRequest, ipAddress: string, userAgent: string): Promise<AuthResult> {
        try {
            const mfaResult = await this.mfaService.verifyMfaToken(request.mfaToken, request.code);
            if (!mfaResult.valid || !mfaResult.userId) {
                return { success: false, error: mfaResult.error || 'Invalid MFA code' };
            }
            const user = await this.userRepository.findById(mfaResult.userId);
            if (!user) return { success: false, error: 'User not found' };
            const tokens = await this.createTokens(user);
            return { success: true, accessToken: tokens.accessToken, refreshToken: tokens.refreshToken, user };
        } catch {
            return { success: false, error: 'MFA verification failed' };
        }
    }

    async register(request: RegisterRequest, ipAddress: string, userAgent: string): Promise<AuthResult> {
        try {
            const existingUser = await this.userRepository.findByEmail(request.email);
            if (existingUser) return { success: false, error: 'Email already registered' };
            const passwordHash = await this.passwordService.hashPassword(request.password);
            const organizationId = request.organizationId || crypto.randomUUID();
            const user = await this.userRepository.create({
                email: request.email, passwordHash, firstName: request.firstName, lastName: request.lastName,
                role: request.role || UserRole.EMPLOYEE, organizationId, mfaEnabled: false, mfaVerified: false,
                isActive: true, lastLoginAt: null, lastLoginIp: null
            });
            const tokens = await this.createTokens(user);
            return { success: true, accessToken: tokens.accessToken, refreshToken: tokens.refreshToken, user };
        } catch {
            return { success: false, error: 'Registration failed' };
        }
    }

    async refreshAccessToken(refreshToken: string): Promise<{ success: boolean; accessToken?: string; error?: string }> {
        try {
            if (this.refreshTokenBlacklist.has(refreshToken)) return { success: false, error: 'Token revoked' };
            const decoded = jwt.verify(refreshToken, this.config.jwtSecret) as RefreshTokenPayload;
            if (decoded.type !== 'refresh') return { success: false, error: 'Invalid token type' };
            const user = await this.userRepository.findById(decoded.sub);
            if (!user || !user.isActive) return { success: false, error: 'User not found' };
            return { success: true, accessToken: this.generateAccessToken(user) };
        } catch {
            return { success: false, error: 'Invalid refresh token' };
        }
    }

    verifyToken(token: string): TokenPayload | null {
        try {
            return jwt.verify(token, this.config.jwtSecret, { issuer: this.config.jwtIssuer, audience: this.config.jwtAudience }) as TokenPayload;
        } catch { return null; }
    }

    private async createTokens(user: User): Promise<{ accessToken: string; refreshToken: string }> {
        return { accessToken: this.generateAccessToken(user), refreshToken: this.generateRefreshToken(user.id) };
    }

    private generateAccessToken(user: User): string {
        const payload: Omit<TokenPayload, 'iat' | 'exp' | 'jti'> = { sub: user.id, email: user.email, role: user.role, organizationId: user.organizationId, permissions: user.permissions };
        return jwt.sign(payload, this.config.jwtSecret, { expiresIn: 900, issuer: this.config.jwtIssuer, audience: this.config.jwtAudience, jwtid: crypto.randomUUID() });
    }

    private generateRefreshToken(userId: string): string {
        return jwt.sign({ sub: userId, type: 'refresh', jti: crypto.randomUUID() }, this.config.jwtSecret, { expiresIn: 604800, issuer: this.config.jwtIssuer, audience: this.config.jwtAudience });
    }

    private async updateLastLogin(userId: string, ipAddress: string): Promise<void> {
        await this.userRepository.updateLastLogin(userId, new Date(), ipAddress);
    }
}
