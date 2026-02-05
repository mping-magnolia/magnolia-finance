import { v4 as uuidv4 } from 'uuid';
import { getDatabase } from '../../../shared/utils/database.service';
import { invoiceService } from './invoice.service';
import {
    CreditMemo,
    CreditMemoStatus,
    CreateCreditMemoRequest
} from '../interfaces';
import { ServiceResult } from '../../../shared/interfaces';

export class CreditMemoService {
    private db = getDatabase();

    async createCreditMemo(request: CreateCreditMemoRequest): Promise<ServiceResult<CreditMemo>> {
        try {
            const id = uuidv4();
            const creditMemoNumber = await this.generateCreditMemoNumber();
            const now = new Date().toISOString();

            const stmt = this.db.prepare(`
                INSERT INTO credit_memos (id, credit_memo_number, customer_id, invoice_id, credit_date, status, total_amount, reason, created_at)
                VALUES (?, ?, ?, ?, ?, 'draft', 0, ?, ?)
            `);

            stmt.run(
                id,
                creditMemoNumber,
                request.customerId,
                request.invoiceId || null,
                request.creditDate.toISOString(),
                request.reason || null,
                now
            );

            const creditMemo = this.getCreditMemoById(id);
            return { success: true, data: creditMemo! };
        } catch (error) {
            return { success: false, error: (error as Error).message, code: 'CREDIT_MEMO_CREATE_ERROR' };
        }
    }

    getCreditMemoById(id: string): CreditMemo | null {
        const stmt = this.db.prepare('SELECT * FROM credit_memos WHERE id = ?');
        const row = stmt.get(id) as Record<string, unknown> | undefined;

        if (!row) return null;

        return this.mapRowToCreditMemo(row);
    }

    getCreditMemosByCustomer(customerId: string): CreditMemo[] {
        const stmt = this.db.prepare('SELECT * FROM credit_memos WHERE customer_id = ? ORDER BY credit_date DESC');
        const rows = stmt.all(customerId) as Record<string, unknown>[];

        return rows.map(row => this.mapRowToCreditMemo(row));
    }

    async approveCreditMemo(id: string, approverId: string): Promise<ServiceResult<CreditMemo>> {
        try {
            const creditMemo = this.getCreditMemoById(id);
            if (!creditMemo) {
                return { success: false, error: 'Credit memo not found', code: 'CREDIT_MEMO_NOT_FOUND' };
            }

            if (creditMemo.status !== 'draft') {
                return { success: false, error: 'Credit memo must be draft to approve', code: 'INVALID_STATUS' };
            }

            const stmt = this.db.prepare(`
                UPDATE credit_memos SET status = ?, approved_by = ?, approved_at = ? WHERE id = ?
            `);

            stmt.run('approved', approverId, new Date().toISOString(), id);

            const updated = this.getCreditMemoById(id);
            return { success: true, data: updated! };
        } catch (error) {
            return { success: false, error: (error as Error).message, code: 'CREDIT_MEMO_APPROVE_ERROR' };
        }
    }

    async applyCreditMemo(id: string, invoiceId: string, amount: number): Promise<ServiceResult<void>> {
        try {
            const creditMemo = this.getCreditMemoById(id);
            if (!creditMemo) {
                return { success: false, error: 'Credit memo not found', code: 'CREDIT_MEMO_NOT_FOUND' };
            }

            if (creditMemo.status !== 'approved') {
                return { success: false, error: 'Credit memo must be approved to apply', code: 'INVALID_STATUS' };
            }

            if (amount > creditMemo.totalAmount) {
                return { success: false, error: 'Cannot apply more than credit memo amount', code: 'INVALID_AMOUNT' };
            }

            await invoiceService.markAsPaid(invoiceId, -amount);

            const remainingAmount = creditMemo.totalAmount - amount;
            const newStatus: CreditMemoStatus = remainingAmount <= 0.01 ? 'applied' : 'approved';

            const stmt = this.db.prepare(`
                UPDATE credit_memos SET status = ?, total_amount = ? WHERE id = ?
            `);

            stmt.run(newStatus, remainingAmount, id);

            return { success: true };
        } catch (error) {
            return { success: false, error: (error as Error).message, code: 'CREDIT_MEMO_APPLY_ERROR' };
        }
    }

    async voidCreditMemo(id: string): Promise<ServiceResult<CreditMemo>> {
        try {
            const creditMemo = this.getCreditMemoById(id);
            if (!creditMemo) {
                return { success: false, error: 'Credit memo not found', code: 'CREDIT_MEMO_NOT_FOUND' };
            }

            if (creditMemo.status === 'applied') {
                return { success: false, error: 'Cannot void applied credit memo', code: 'INVALID_STATUS' };
            }

            const stmt = this.db.prepare(`
                UPDATE credit_memos SET status = 'voided' WHERE id = ?
            `);

            stmt.run(id);

            const updated = this.getCreditMemoById(id);
            return { success: true, data: updated! };
        } catch (error) {
            return { success: false, error: (error as Error).message, code: 'CREDIT_MEMO_VOID_ERROR' };
        }
    }

    private async generateCreditMemoNumber(): Promise<string> {
        const year = new Date().getFullYear();
        const month = String(new Date().getMonth() + 1).padStart(2, '0');

        const maxStmt = this.db.prepare(`
            SELECT MAX(CAST(SUBSTR(credit_memo_number, 9) AS INTEGER)) as max_num
            FROM credit_memos
            WHERE credit_memo_number LIKE ?
        `);

        const maxRow = maxStmt.get(`CM-${year}${month}-%`) as { max_num: number | null } | undefined;
        const nextNum = (maxRow?.max_num || 0) + 1;

        return `CM-${year}${month}-${String(nextNum).padStart(4, '0')}`;
    }

    private mapRowToCreditMemo(row: Record<string, unknown>): CreditMemo {
        return {
            id: row.id as string,
            creditMemoNumber: row.credit_memo_number as string,
            customerId: row.customer_id as string,
            invoiceId: row.invoice_id as string | null,
            creditDate: new Date(row.credit_date as string),
            status: row.status as CreditMemoStatus,
            totalAmount: row.total_amount as number,
            reason: row.reason as string | null,
            approvedBy: row.approved_by as string | null,
            approvedAt: row.approved_at ? new Date(row.approved_at as string) : null,
            createdAt: new Date(row.created_at as string)
        };
    }
}

export const creditMemoService = new CreditMemoService();
