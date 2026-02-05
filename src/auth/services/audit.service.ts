import crypto from 'crypto';

export interface AuditLogEntry {
    id: string;
    timestamp: Date;
    eventType: string;
    userId: string | null;
    email?: string;
    ipAddress: string;
    userAgent: string;
    resourceType?: string;
    resourceId?: string;
    action: string;
    previousState?: any;
    newState?: any;
    success: boolean;
    errorMessage?: string;
    correlationId: string;
    metadata?: any;
    hash: string;
}

export interface AuthAuditEvent {
    eventType: 'LOGIN_SUCCESS' | 'LOGIN_FAILED' | 'LOGOUT' | 'REGISTRATION_SUCCESS' |
             'PASSWORD_CHANGE' | 'MFA_ENABLED' | 'MFA_DISABLED' | 'TOKEN_REFRESH' |
             'ALL_TOKENS_REVOKED' | 'LOGIN_REQUIRED_MFA' | 'LOGIN_SUCCESS_MFA';
    userId: string;
    email?: string;
    ipAddress: string;
    userAgent: string;
    success: boolean;
    reason?: string;
    mfaMethod?: string;
}

export interface AuditServiceConfig {
    retentionDays: number;
    enableHashVerification: boolean;
}

export class AuditService {
    private previousHash: string = '';
    private logBuffer: AuditLogEntry[] = [];
    private readonly config: AuditServiceConfig;

    constructor(config?: Partial<AuditServiceConfig>) {
        this.config = {
            retentionDays: config?.retentionDays || 2555,
            enableHashVerification: config?.enableHashVerification ?? true
        };
    }

    async logAuthEvent(event: AuthAuditEvent): Promise<AuditLogEntry> {
        return this.createLogEntry({
            eventType: event.eventType,
            userId: event.userId,
            email: event.email,
            ipAddress: event.ipAddress,
            userAgent: event.userAgent,
            action: event.eventType,
            success: event.success,
            errorMessage: event.reason,
            correlationId: crypto.randomUUID(),
            metadata: event.mfaMethod ? { mfaMethod: event.mfaMethod } : undefined
        });
    }

    async createLogEntry(data: Partial<AuditLogEntry>): Promise<AuditLogEntry> {
        const entry: AuditLogEntry = {
            id: crypto.randomUUID(),
            timestamp: new Date(),
            eventType: data.eventType || 'UNKNOWN',
            userId: data.userId || null,
            email: data.email,
            ipAddress: data.ipAddress || 'unknown',
            userAgent: data.userAgent || 'unknown',
            resourceType: data.resourceType,
            resourceId: data.resourceId,
            action: data.action || 'UNKNOWN',
            previousState: data.previousState,
            newState: data.newState,
            success: data.success ?? true,
            errorMessage: data.errorMessage,
            correlationId: data.correlationId || crypto.randomUUID(),
            metadata: data.metadata,
            hash: ''
        };

        entry.hash = this.calculateHash(entry);
        this.previousHash = entry.hash;
        this.logBuffer.push(entry);

        if (this.logBuffer.length >= 100) {
            await this.flushBuffer();
        }

        return entry;
    }

    async flushBuffer(): Promise<void> {
        for (const entry of this.logBuffer) {
            console.log(JSON.stringify(entry));
        }
        this.logBuffer = [];
    }

    private calculateHash(entry: AuditLogEntry): string {
        const data = {
            id: entry.id,
            timestamp: entry.timestamp.toISOString(),
            eventType: entry.eventType,
            userId: entry.userId,
            email: entry.email,
            ipAddress: entry.ipAddress,
            userAgent: entry.userAgent,
            resourceType: entry.resourceType,
            resourceId: entry.resourceId,
            action: entry.action,
            previousState: entry.previousState,
            newState: entry.newState,
            success: entry.success,
            errorMessage: entry.errorMessage,
            correlationId: entry.correlationId,
            metadata: entry.metadata,
            previousHash: this.previousHash
        };

        return crypto.createHash('sha256')
            .update(JSON.stringify(data))
            .digest('hex');
    }

    getConfig(): AuditServiceConfig {
        return { ...this.config };
    }
}
