import { v4 as uuidv4 } from 'uuid';
import { getDatabase } from '../../../shared/utils/database.service';
import {
    ExpenseCategory,
    CreateExpenseCategoryRequest,
    UpdateExpenseCategoryRequest
} from '../interfaces';
import { ServiceResult } from '../../../shared/interfaces';

export class ExpenseCategoryService {
    private db = getDatabase();

    async createCategory(request: CreateExpenseCategoryRequest): Promise<ServiceResult<ExpenseCategory>> {
        try {
            const id = uuidv4();
            const now = new Date().toISOString();

            const stmt = this.db.prepare(`
                INSERT INTO expense_categories (id, category_name, category_code, parent_category_id, tax_deductible, gl_account_id, default_policy_rules, display_order, created_at, updated_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            `);

            stmt.run(
                id,
                request.categoryName,
                request.categoryCode,
                request.parentCategoryId || null,
                request.taxDeductible ? 1 : 0,
                request.glAccountId || null,
                JSON.stringify(request.defaultPolicyRules || {}),
                request.displayOrder || 0,
                now,
                now
            );

            const category = this.getCategoryById(id);
            return { success: true, data: category! };
        } catch (error) {
            return { success: false, error: (error as Error).message, code: 'CATEGORY_CREATE_ERROR' };
        }
    }

    getCategoryById(id: string): ExpenseCategory | null {
        const stmt = this.db.prepare('SELECT * FROM expense_categories WHERE id = ?');
        const row = stmt.get(id) as Record<string, unknown> | undefined;

        if (!row) return null;

        return this.mapRowToCategory(row);
    }

    getAllCategories(): ExpenseCategory[] {
        const stmt = this.db.prepare('SELECT * FROM expense_categories ORDER BY display_order ASC, category_name ASC');
        const rows = stmt.all() as Record<string, unknown>[];

        return rows.map(row => this.mapRowToCategory(row));
    }

    getRootCategories(): ExpenseCategory[] {
        const stmt = this.db.prepare('SELECT * FROM expense_categories WHERE parent_category_id IS NULL ORDER BY display_order ASC');
        const rows = stmt.all() as Record<string, unknown>[];

        return rows.map(row => this.mapRowToCategory(row));
    }

    getSubCategories(parentId: string): ExpenseCategory[] {
        const stmt = this.db.prepare('SELECT * FROM expense_categories WHERE parent_category_id = ? ORDER BY display_order ASC');
        const rows = stmt.all(parentId) as Record<string, unknown>[];

        return rows.map(row => this.mapRowToCategory(row));
    }

    async updateCategory(id: string, request: UpdateExpenseCategoryRequest): Promise<ServiceResult<ExpenseCategory>> {
        try {
            const existing = this.getCategoryById(id);
            if (!existing) {
                return { success: false, error: 'Category not found', code: 'CATEGORY_NOT_FOUND' };
            }

            const updates: string[] = [];
            const values: unknown[] = [];

            if (request.categoryName !== undefined) {
                updates.push('category_name = ?');
                values.push(request.categoryName);
            }
            if (request.parentCategoryId !== undefined) {
                updates.push('parent_category_id = ?');
                values.push(request.parentCategoryId);
            }
            if (request.taxDeductible !== undefined) {
                updates.push('tax_deductible = ?');
                values.push(request.taxDeductible ? 1 : 0);
            }
            if (request.glAccountId !== undefined) {
                updates.push('gl_account_id = ?');
                values.push(request.glAccountId);
            }
            if (request.defaultPolicyRules !== undefined) {
                updates.push('default_policy_rules = ?');
                values.push(JSON.stringify(request.defaultPolicyRules));
            }
            if (request.displayOrder !== undefined) {
                updates.push('display_order = ?');
                values.push(request.displayOrder);
            }

            if (updates.length === 0) {
                return { success: true, data: existing };
            }

            updates.push('updated_at = ?');
            values.push(new Date().toISOString());
            values.push(id);

            const stmt = this.db.prepare(`UPDATE expense_categories SET ${updates.join(', ')} WHERE id = ?`);
            stmt.run(...values);

            const category = this.getCategoryById(id);
            return { success: true, data: category! };
        } catch (error) {
            return { success: false, error: (error as Error).message, code: 'CATEGORY_UPDATE_ERROR' };
        }
    }

    async deleteCategory(id: string): Promise<ServiceResult<void>> {
        try {
            const category = this.getCategoryById(id);
            if (!category) {
                return { success: false, error: 'Category not found', code: 'CATEGORY_NOT_FOUND' };
            }

            const subCategories = this.getSubCategories(id);
            if (subCategories.length > 0) {
                return { success: false, error: 'Cannot delete category with subcategories', code: 'INVALID_OPERATION' };
            }

            const stmt = this.db.prepare('DELETE FROM expense_categories WHERE id = ?');
            stmt.run(id);

            return { success: true };
        } catch (error) {
            return { success: false, error: (error as Error).message, code: 'CATEGORY_DELETE_ERROR' };
        }
    }

    private mapRowToCategory(row: Record<string, unknown>): ExpenseCategory {
        return {
            id: row.id as string,
            categoryName: row.category_name as string,
            categoryCode: row.category_code as string,
            parentCategoryId: row.parent_category_id as string | null,
            taxDeductible: (row.tax_deductible as number) === 1,
            glAccountId: row.gl_account_id as string | null,
            defaultPolicyRules: JSON.parse(row.default_policy_rules as string || '{}'),
            displayOrder: row.display_order as number
        };
    }
}

export const expenseCategoryService = new ExpenseCategoryService();
