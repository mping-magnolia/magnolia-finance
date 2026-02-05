import { v4 as uuidv4 } from 'uuid';
import { getDatabase } from '../../../shared/utils/database.service';
import {
    Deduction,
    DeductionType,
    CreateDeductionRequest,
    UpdateDeductionRequest,
    TaxWithholding,
    UpdateTaxWithholdingRequest
} from '../interfaces';
import { ServiceResult } from '../../../shared/interfaces';

export class DeductionService {
    private db = getDatabase();

    async createDeduction(request: CreateDeductionRequest): Promise<ServiceResult<Deduction>> {
        try {
            const id = uuidv4();
            const now = new Date().toISOString();

            const stmt = this.db.prepare(`
                INSERT INTO deductions (id, employee_id, deduction_type, description, amount_type, amount, percentage, is_pre_tax, is_active, start_date, end_date, employer_match_percent, employer_match_limit, created_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?, ?, ?, ?)
            `);

            stmt.run(
                id,
                request.employeeId,
                request.deductionType,
                request.description,
                request.amountType,
                request.amount || null,
                request.percentage || null,
                request.isPreTax ? 1 : 0,
                request.startDate.toISOString(),
                request.endDate?.toISOString() || null,
                request.employerMatchPercent || null,
                request.employerMatchLimit || null,
                now
            );

            const deduction = this.getDeductionById(id);
            return { success: true, data: deduction! };
        } catch (error) {
            return { success: false, error: (error as Error).message, code: 'DEDUCTION_CREATE_ERROR' };
        }
    }

    getDeductionById(id: string): Deduction | null {
        const stmt = this.db.prepare('SELECT * FROM deductions WHERE id = ?');
        const row = stmt.get(id) as Record<string, unknown> | undefined;

        if (!row) return null;

        return this.mapRowToDeduction(row);
    }

    getDeductionsByEmployee(employeeId: string, includeInactive = false): Deduction[] {
        let query = 'SELECT * FROM deductions WHERE employee_id = ?';
        const params: unknown[] = [employeeId];

        if (!includeInactive) {
            query += ' AND is_active = 1';
        }

        query += ' ORDER BY deduction_type, created_at DESC';

        const stmt = this.db.prepare(query);
        const rows = stmt.all(...params) as Record<string, unknown>[];

        return rows.map(row => this.mapRowToDeduction(row));
    }

    async updateDeduction(id: string, request: UpdateDeductionRequest): Promise<ServiceResult<Deduction>> {
        try {
            const existing = this.getDeductionById(id);
            if (!existing) {
                return { success: false, error: 'Deduction not found', code: 'DEDUCTION_NOT_FOUND' };
            }

            const updates: string[] = [];
            const values: unknown[] = [];

            if (request.description !== undefined) {
                updates.push('description = ?');
                values.push(request.description);
            }
            if (request.amount !== undefined) {
                updates.push('amount = ?');
                values.push(request.amount);
            }
            if (request.percentage !== undefined) {
                updates.push('percentage = ?');
                values.push(request.percentage);
            }
            if (request.isActive !== undefined) {
                updates.push('is_active = ?');
                values.push(request.isActive ? 1 : 0);
            }
            if (request.endDate !== undefined) {
                updates.push('end_date = ?');
                values.push(request.endDate.toISOString());
            }

            if (updates.length === 0) {
                return { success: true, data: existing };
            }

            const stmt = this.db.prepare(`UPDATE deductions SET ${updates.join(', ')} WHERE id = ?`);
            stmt.run(...values, id);

            const deduction = this.getDeductionById(id);
            return { success: true, data: deduction! };
        } catch (error) {
            return { success: false, error: (error as Error).message, code: 'DEDUCTION_UPDATE_ERROR' };
        }
    }

    async deleteDeduction(id: string): Promise<ServiceResult<void>> {
        try {
            const stmt = this.db.prepare('DELETE FROM deductions WHERE id = ?');
            stmt.run(id);

            return { success: true };
        } catch (error) {
            return { success: false, error: (error as Error).message, code: 'DEDUCTION_DELETE_ERROR' };
        }
    }

    calculateDeductionAmount(deduction: Deduction, grossPay: number): number {
        if (deduction.amountType === 'fixed' && deduction.amount) {
            return deduction.amount;
        } else if (deduction.amountType === 'percentage' && deduction.percentage) {
            return grossPay * (deduction.percentage / 100);
        }
        return 0;
    }

    private mapRowToDeduction(row: Record<string, unknown>): Deduction {
        return {
            id: row.id as string,
            employeeId: row.employee_id as string,
            deductionType: row.deduction_type as DeductionType,
            description: row.description as string,
            amountType: row.amount_type as 'fixed' | 'percentage' | 'hours',
            amount: row.amount as number | null,
            percentage: row.percentage as number | null,
            isPreTax: (row.is_pre_tax as number) === 1,
            isActive: (row.is_active as number) === 1,
            startDate: new Date(row.start_date as string),
            endDate: row.end_date ? new Date(row.end_date as string) : null,
            employerMatchPercent: row.employer_match_percent as number | null,
            employerMatchLimit: row.employer_match_limit as number | null,
            createdAt: new Date(row.created_at as string)
        };
    }
}

export const deductionService = new DeductionService();
