import { v4 as uuidv4 } from 'uuid';
import { getDatabase } from '../../../shared/utils/database.service';

export interface AuditLog {
    id: string;
    organizationId: string | null;
    userId: string;
    action: string;
    entityType: string | null;
    entityId: string | null;
    description: string | null;
    oldValues: Record<string, unknown> | null;
    newValues: Record<string, unknown> | null;
    ipAddress: string | null;
    userAgent: string | null;
    createdAt: Date;
}

export interface CreateAuditLogRequest {
    organizationId?: string;
    userId: string;
    action: string;
    entityType?: string;
    entityId?: string;
    description?: string;
    oldValues?: Record<string, unknown>;
    newValues?: Record<string, unknown>;
    ipAddress?: string;
    userAgent?: string;
}

export class AuditService {
    private db = getDatabase();

    async log(request: CreateAuditLogRequest): Promise<void> {
        const id = uuidv4();
        const now = new Date().toISOString();

        const stmt = this.db.prepare(`
            INSERT INTO audit_logs (id, organization_id, user_id, action, entity_type, entity_id, description, old_values, new_values, ip_address, user_agent, created_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `);

        stmt.run(
            id,
            request.organizationId || null,
            request.userId,
            request.action,
            request.entityType || null,
            request.entityId || null,
            request.description || null,
            request.oldValues ? JSON.stringify(request.oldValues) : null,
            request.newValues ? JSON.stringify(request.newValues) : null,
            request.ipAddress || null,
            request.userAgent || null,
            now
        );
    }

    async logAction(
        userId: string,
        action: string,
        entityType: string,
        entityId: string,
        description?: string,
        oldValues?: Record<string, unknown>,
        newValues?: Record<string, unknown>
    ): Promise<void> {
        await this.log({
            userId,
            action,
            entityType,
            entityId,
            description,
            oldValues,
            newValues
        });
    }

    getAuditLogs(filters?: {
        userId?: string;
        entityType?: string;
        entityId?: string;
        startDate?: Date;
        endDate?: Date;
        limit?: number;
        offset?: number;
    }): AuditLog[] {
        let query = 'SELECT * FROM audit_logs WHERE 1=1';
        const params: unknown[] = [];

        if (filters?.userId) {
            query += ' AND user_id = ?';
            params.push(filters.userId);
        }
        if (filters?.entityType) {
            query += ' AND entity_type = ?';
            params.push(filters.entityType);
        }
        if (filters?.entityId) {
            query += ' AND entity_id = ?';
            params.push(filters.entityId);
        }
        if (filters?.startDate) {
            query += ' AND created_at >= ?';
            params.push(filters.startDate.toISOString());
        }
        if (filters?.endDate) {
            query += ' AND created_at <= ?';
            params.push(filters.endDate.toISOString());
        }

        query += ' ORDER BY created_at DESC';

        if (filters?.limit) {
            query += ' LIMIT ?';
            params.push(filters.limit);
        }
        if (filters?.offset) {
            query += ' OFFSET ?';
            params.push(filters.offset);
        }

        const stmt = this.db.prepare(query);
        const rows = stmt.all(...params) as Record<string, unknown>[];

        return rows.map(row => this.mapRowToAuditLog(row));
    }

    getEntityHistory(entityType: string, entityId: string): AuditLog[] {
        return this.getAuditLogs({ entityType, entityId, limit: 50 });
    }

    private mapRowToAuditLog(row: Record<string, unknown>): AuditLog {
        return {
            id: row.id as string,
            organizationId: row.organization_id as string | null,
            userId: row.user_id as string,
            action: row.action as string,
            entityType: row.entity_type as string | null,
            entityId: row.entity_id as string | null,
            description: row.description as string | null,
            oldValues: row.old_values ? JSON.parse(row.old_values as string) : null,
            newValues: row.new_values ? JSON.parse(row.new_values as string) : null,
            ipAddress: row.ip_address as string | null,
            userAgent: row.user_agent as string | null,
            createdAt: new Date(row.created_at as string)
        };
    }
}

export const auditService = new AuditService();
