import { v4 as uuidv4 } from 'uuid';
import { getDatabase } from '../../../shared/utils/database.service';
import { invoiceService } from './invoice.service';
import {
    RecurringInvoice,
    RecurringFrequency,
    CreateRecurringInvoiceRequest,
    UpdateRecurringInvoiceRequest
} from '../interfaces';
import { ServiceResult } from '../../../shared/interfaces';

export class RecurringInvoiceService {
    private db = getDatabase();

    async createRecurringInvoice(request: CreateRecurringInvoiceRequest): Promise<ServiceResult<RecurringInvoice>> {
        try {
            const id = uuidv4();
            const now = new Date().toISOString();
            const nextGenerationDate = this.calculateNextGenerationDate(request.frequency, request.startDate);

            const stmt = this.db.prepare(`
                INSERT INTO recurring_invoices (id, customer_id, template_invoice_id, frequency, day_of_month, day_of_week, start_date, end_date, next_generation_date, is_active, created_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?)
            `);

            stmt.run(
                id,
                request.customerId,
                request.templateInvoiceId || null,
                request.frequency,
                request.dayOfMonth || null,
                request.dayOfWeek || null,
                request.startDate.toISOString(),
                request.endDate?.toISOString() || null,
                nextGenerationDate.toISOString(),
                now
            );

            const recurringInvoice = this.getRecurringInvoiceById(id);
            return { success: true, data: recurringInvoice! };
        } catch (error) {
            return { success: false, error: (error as Error).message, code: 'RECURRING_INVOICE_CREATE_ERROR' };
        }
    }

    getRecurringInvoiceById(id: string): RecurringInvoice | null {
        const stmt = this.db.prepare('SELECT * FROM recurring_invoices WHERE id = ?');
        const row = stmt.get(id) as Record<string, unknown> | undefined;

        if (!row) return null;

        return this.mapRowToRecurringInvoice(row);
    }

    getRecurringInvoicesByCustomer(customerId: string, includeInactive = false): RecurringInvoice[] {
        let query = 'SELECT * FROM recurring_invoices WHERE customer_id = ?';
        const params: unknown[] = [customerId];

        if (!includeInactive) {
            query += ' AND is_active = 1';
        }

        query += ' ORDER BY created_at DESC';

        const stmt = this.db.prepare(query);
        const rows = stmt.all(...params) as Record<string, unknown>[];

        return rows.map(row => this.mapRowToRecurringInvoice(row));
    }

    getActiveRecurringInvoices(): RecurringInvoice[] {
        const stmt = this.db.prepare(`
            SELECT * FROM recurring_invoices
            WHERE is_active = 1 AND (end_date IS NULL OR end_date >= CURRENT_TIMESTAMP)
            AND next_generation_date <= CURRENT_TIMESTAMP
            ORDER BY next_generation_date ASC
        `);

        const rows = stmt.all() as Record<string, unknown>[];
        return rows.map(row => this.mapRowToRecurringInvoice(row));
    }

    async updateRecurringInvoice(id: string, request: UpdateRecurringInvoiceRequest): Promise<ServiceResult<RecurringInvoice>> {
        try {
            const existing = this.getRecurringInvoiceById(id);
            if (!existing) {
                return { success: false, error: 'Recurring invoice not found', code: 'RECURRING_INVOICE_NOT_FOUND' };
            }

            const updates: string[] = [];
            const values: unknown[] = [];

            if (request.frequency !== undefined) {
                updates.push('frequency = ?');
                values.push(request.frequency);
            }
            if (request.dayOfMonth !== undefined) {
                updates.push('day_of_month = ?');
                values.push(request.dayOfMonth);
            }
            if (request.dayOfWeek !== undefined) {
                updates.push('day_of_week = ?');
                values.push(request.dayOfWeek);
            }
            if (request.endDate !== undefined) {
                updates.push('end_date = ?');
                values.push(request.endDate.toISOString());
            }
            if (request.isActive !== undefined) {
                updates.push('is_active = ?');
                values.push(request.isActive ? 1 : 0);
            }

            if (updates.length === 0) {
                return { success: true, data: existing };
            }

            const stmt = this.db.prepare(`UPDATE recurring_invoices SET ${updates.join(', ')} WHERE id = ?`);
            stmt.run(...values, id);

            const updated = this.getRecurringInvoiceById(id);
            return { success: true, data: updated! };
        } catch (error) {
            return { success: false, error: (error as Error).message, code: 'RECURRING_INVOICE_UPDATE_ERROR' };
        }
    }

    async deleteRecurringInvoice(id: string): Promise<ServiceResult<void>> {
        try {
            const stmt = this.db.prepare('DELETE FROM recurring_invoices WHERE id = ?');
            stmt.run(id);

            return { success: true };
        } catch (error) {
            return { success: false, error: (error as Error).message, code: 'RECURRING_INVOICE_DELETE_ERROR' };
        }
    }

    async generateInvoice(id: string): Promise<ServiceResult<any>> {
        try {
            const recurringInvoice = this.getRecurringInvoiceById(id);
            if (!recurringInvoice) {
                return { success: false, error: 'Recurring invoice not found', code: 'RECURRING_INVOICE_NOT_FOUND' };
            }

            if (!recurringInvoice.isActive) {
                return { success: false, error: 'Recurring invoice is not active', code: 'INVALID_STATUS' };
            }

            const now = new Date();
            const dueDate = new Date();
            dueDate.setDate(dueDate.getDate() + 30);

            const invoiceResult = await invoiceService.createInvoice({
                customerId: recurringInvoice.customerId,
                invoiceDate: now,
                dueDate: dueDate
            });

            if (!invoiceResult.success) {
                return { success: false, error: invoiceResult.error, code: 'INVOICE_CREATE_ERROR' };
            }

            const nextGenerationDate = this.calculateNextGenerationDate(
                recurringInvoice.frequency,
                recurringInvoice.nextGenerationDate || new Date()
            );

            const updateStmt = this.db.prepare(`
                UPDATE recurring_invoices SET next_generation_date = ?, last_generated_invoice_id = ? WHERE id = ?
            `);

            updateStmt.run(nextGenerationDate.toISOString(), invoiceResult.data!.id, id);

            return { success: true, data: invoiceResult.data };
        } catch (error) {
            return { success: false, error: (error as Error).message, code: 'GENERATE_INVOICE_ERROR' };
        }
    }

    async processDueRecurringInvoices(): Promise<{ processed: number; errors: number }> {
        const dueInvoices = this.getActiveRecurringInvoices();
        let processed = 0;
        let errors = 0;

        for (const invoice of dueInvoices) {
            const result = await this.generateInvoice(invoice.id);
            if (result.success) {
                processed++;
            } else {
                errors++;
            }
        }

        return { processed, errors };
    }

    private calculateNextGenerationDate(frequency: RecurringFrequency, fromDate: Date): Date {
        const nextDate = new Date(fromDate);

        switch (frequency) {
            case 'daily':
                nextDate.setDate(nextDate.getDate() + 1);
                break;
            case 'weekly':
                nextDate.setDate(nextDate.getDate() + 7);
                break;
            case 'biweekly':
                nextDate.setDate(nextDate.getDate() + 14);
                break;
            case 'monthly':
                nextDate.setMonth(nextDate.getMonth() + 1);
                break;
            case 'quarterly':
                nextDate.setMonth(nextDate.getMonth() + 3);
                break;
            case 'annually':
                nextDate.setFullYear(nextDate.getFullYear() + 1);
                break;
        }

        return nextDate;
    }

    private mapRowToRecurringInvoice(row: Record<string, unknown>): RecurringInvoice {
        return {
            id: row.id as string,
            customerId: row.customer_id as string,
            templateInvoiceId: row.template_invoice_id as string | null,
            frequency: row.frequency as RecurringFrequency,
            dayOfMonth: row.day_of_month as number | null,
            dayOfWeek: row.day_of_week as number | null,
            startDate: new Date(row.start_date as string),
            endDate: row.end_date ? new Date(row.end_date as string) : null,
            nextGenerationDate: row.next_generation_date ? new Date(row.next_generation_date as string) : null,
            lastGeneratedInvoiceId: row.last_generated_invoice_id as string | null,
            isActive: (row.is_active as number) === 1,
            createdAt: new Date(row.created_at as string)
        };
    }
}

export const recurringInvoiceService = new RecurringInvoiceService();
