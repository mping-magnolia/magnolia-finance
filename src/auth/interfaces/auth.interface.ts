export enum AuthProvider {
    LOCAL = 'local',
    GOOGLE = 'google',
    MICROSOFT = 'microsoft',
    SAML = 'saml'
}

export interface TokenPayload {
    sub: string;
    email: string;
    role: string;
    organizationId: string;
    permissions: string[];
    iat: number;
    exp: number;
    jti: string;
}

export interface RefreshTokenPayload {
    sub: string;
    type: 'refresh';
    jti: string;
    iat: number;
    exp: number;
}

export interface AuthenticationResult {
    success: boolean;
    accessToken?: string;
    refreshToken?: string;
    user?: User;
    error?: string;
    requiresMfa?: boolean;
    mfaToken?: string;
}

export interface User {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    role: UserRole;
    organizationId: string;
    permissions: string[];
    mfaEnabled: boolean;
    mfaVerified: boolean;
    lastLoginAt: Date | null;
    lastLoginIp: string | null;
    createdAt: Date;
    updatedAt: Date;
    isActive: boolean;
    passwordHash?: string;
    sessionVersion?: number;
}

export enum UserRole {
    ADMIN = 'admin',
    FINANCE_MANAGER = 'finance_manager',
    ACCOUNTANT = 'accountant',
    DEPARTMENT_HEAD = 'department_head',
    EMPLOYEE = 'employee',
    VIEWER = 'viewer'
}

export interface LoginCredentials {
    email: string;
    password: string;
    organizationId?: string;
}

export interface RegisterRequest {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    organizationName?: string;
    organizationId?: string;
    role?: UserRole;
}

export interface PasswordResetRequest {
    email: string;
}

export interface PasswordResetConfirm {
    token: string;
    newPassword: string;
}

export interface ChangePasswordRequest {
    currentPassword: string;
    newPassword: string;
}

export interface MfaVerifyRequest {
    mfaToken: string;
    code: string;
    method: MfaMethod;
}

export enum MfaMethod {
    TOTP = 'totp',
    SMS = 'sms',
    EMAIL = 'email'
}

export interface MfaSetupResponse {
    secret: string;
    qrCodeUrl: string;
    backupCodes: string[];
}

export interface SessionInfo {
    sessionId: string;
    userId: string;
    ipAddress: string;
    userAgent: string;
    createdAt: Date;
    lastActivityAt: Date;
    expiresAt: Date;
}

export interface AuthConfig {
    accessTokenExpiry: string;
    refreshTokenExpiry: string;
    jwtSecret: string;
    jwtIssuer: string;
    jwtAudience: string;
    maxConcurrentSessions: number;
    passwordMinLength: number;
    passwordRequireUppercase: boolean;
    passwordRequireLowercase: boolean;
    passwordRequireNumber: boolean;
    passwordRequireSpecial: boolean;
    maxLoginAttempts: number;
    lockoutDurationMinutes: number;
    mfaRequired: boolean;
}

export const DEFAULT_AUTH_CONFIG: AuthConfig = {
    accessTokenExpiry: '15m',
    refreshTokenExpiry: '7d',
    jwtSecret: process.env.JWT_SECRET || 'default-dev-secret-change-in-production',
    jwtIssuer: 'magnolia-finance',
    jwtAudience: 'magnolia-finance-api',
    maxConcurrentSessions: 3,
    passwordMinLength: 12,
    passwordRequireUppercase: true,
    passwordRequireLowercase: true,
    passwordRequireNumber: true,
    passwordRequireSpecial: true,
    maxLoginAttempts: 5,
    lockoutDurationMinutes: 30,
    mfaRequired: false
};
