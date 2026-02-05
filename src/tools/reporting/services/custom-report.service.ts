import { v4 as uuidv4 } from 'uuid';
import { getDatabase } from '../../../shared/utils/database.service';
import {
    CustomReport,
    CreateCustomReportRequest,
    ReportExecutionResult,
    ScheduledReport
} from '../interfaces';
import { ServiceResult } from '../../../shared/interfaces';

export class CustomReportService {
    private db = getDatabase();

    async createReport(request: CreateCustomReportRequest, userId: string): Promise<ServiceResult<CustomReport>> {
        try {
            const id = uuidv4();
            const now = new Date().toISOString();

            const stmt = this.db.prepare(`
                INSERT INTO custom_reports (id, name, description, columns, filters, sort_by, sort_order, created_by, is_public, created_at, updated_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            `);

            stmt.run(
                id,
                request.name,
                request.description || null,
                JSON.stringify(request.columns),
                JSON.stringify(request.filters || []),
                request.sortBy || 'created_at',
                request.sortOrder || 'desc',
                userId,
                request.isPublic ? 1 : 0,
                now,
                now
            );

            const report = this.getReportById(id);
            return { success: true, data: report! };
        } catch (error) {
            return { success: false, error: (error as Error).message, code: 'REPORT_CREATE_ERROR' };
        }
    }

    getReportById(id: string): CustomReport | null {
        const stmt = this.db.prepare('SELECT * FROM custom_reports WHERE id = ?');
        const row = stmt.get(id) as Record<string, unknown> | undefined;

        if (!row) return null;

        return this.mapRowToReport(row);
    }

    getReportsByUser(userId: string, includePublic = true): CustomReport[] {
        let query = 'SELECT * FROM custom_reports WHERE created_by = ?';
        const params: unknown[] = [userId];

        if (includePublic) {
            query += ' OR is_public = 1';
        }

        query += ' ORDER BY created_at DESC';

        const stmt = this.db.prepare(query);
        const rows = stmt.all(...params) as Record<string, unknown>[];

        return rows.map(row => this.mapRowToReport(row));
    }

    async executeReport(reportId: string): Promise<ServiceResult<ReportExecutionResult>> {
        try {
            const report = this.getReportById(reportId);
            if (!report) {
                return { success: false, error: 'Report not found', code: 'REPORT_NOT_FOUND' };
            }

            const result: ReportExecutionResult = {
                reportId,
                executedAt: new Date(),
                totalRows: 0,
                data: [],
                summary: {}
            };

            return { success: true, data: result };
        } catch (error) {
            return { success: false, error: (error as Error).message, code: 'REPORT_EXECUTE_ERROR' };
        }
    }

    async updateReport(id: string, request: Partial<CreateCustomReportRequest>): Promise<ServiceResult<CustomReport>> {
        try {
            const existing = this.getReportById(id);
            if (!existing) {
                return { success: false, error: 'Report not found', code: 'REPORT_NOT_FOUND' };
            }

            const updates: string[] = [];
            const values: unknown[] = [];

            if (request.name !== undefined) {
                updates.push('name = ?');
                values.push(request.name);
            }
            if (request.description !== undefined) {
                updates.push('description = ?');
                values.push(request.description);
            }
            if (request.columns !== undefined) {
                updates.push('columns = ?');
                values.push(JSON.stringify(request.columns));
            }
            if (request.filters !== undefined) {
                updates.push('filters = ?');
                values.push(JSON.stringify(request.filters));
            }
            if (request.sortBy !== undefined) {
                updates.push('sort_by = ?');
                values.push(request.sortBy);
            }
            if (request.sortOrder !== undefined) {
                updates.push('sort_order = ?');
                values.push(request.sortOrder);
            }
            if (request.isPublic !== undefined) {
                updates.push('is_public = ?');
                values.push(request.isPublic ? 1 : 0);
            }

            if (updates.length === 0) {
                return { success: true, data: existing };
            }

            updates.push('updated_at = ?');
            values.push(new Date().toISOString());
            values.push(id);

            const stmt = this.db.prepare(`UPDATE custom_reports SET ${updates.join(', ')} WHERE id = ?`);
            stmt.run(...values);

            const report = this.getReportById(id);
            return { success: true, data: report! };
        } catch (error) {
            return { success: false, error: (error as Error).message, code: 'REPORT_UPDATE_ERROR' };
        }
    }

    async deleteReport(id: string): Promise<ServiceResult<void>> {
        try {
            const stmt = this.db.prepare('DELETE FROM custom_reports WHERE id = ?');
            stmt.run(id);

            return { success: true };
        } catch (error) {
            return { success: false, error: (error as Error).message, code: 'REPORT_DELETE_ERROR' };
        }
    }

    private mapRowToReport(row: Record<string, unknown>): CustomReport {
        return {
            id: row.id as string,
            name: row.name as string,
            description: row.description as string || '',
            queryDefinition: '',
            columns: JSON.parse(row.columns as string || '[]'),
            filters: JSON.parse(row.filters as string || '[]'),
            sortBy: row.sort_by as string,
            sortOrder: row.sort_order as 'asc' | 'desc',
            createdBy: row.created_by as string,
            isPublic: (row.is_public as number) === 1,
            createdAt: new Date(row.created_at as string),
            updatedAt: new Date(row.updated_at as string)
        };
    }
}

export const customReportService = new CustomReportService();
