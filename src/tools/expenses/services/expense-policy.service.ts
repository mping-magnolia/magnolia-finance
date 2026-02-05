import { v4 as uuidv4 } from 'uuid';
import { getDatabase } from '../../../shared/utils/database.service';
import { expenseItemService } from './expense-item.service';
import {
  ExpensePolicy,
  PolicyType,
  PolicyRule,
  PolicyValidationResult,
  PolicyViolation,
  PolicyWarning,
  CreateExpensePolicyRequest,
  UpdateExpensePolicyRequest
} from '../interfaces';
import { PolicyStatus } from '../interfaces';
import { ServiceResult } from '../../../shared/interfaces';

export class ExpensePolicyService {
  private db = getDatabase();

  async createPolicy(request: CreateExpensePolicyRequest): Promise<ServiceResult<ExpensePolicy>> {
    try {
      const id = uuidv4();
      const now = new Date().toISOString();

      const stmt = this.db.prepare(`
        INSERT INTO expense_policies (id, organization_id, policy_name, policy_type, rules, is_active, effective_date, end_date, created_at)
        VALUES (?, ?, ?, ?, ?, 1, ?, ?, ?)
      `);

      stmt.run(
        id,
        request.organizationId,
        request.policyName,
        request.policyType,
        JSON.stringify(request.rules),
        request.effectiveDate.toISOString(),
        request.endDate?.toISOString() || null,
        now
      );

      const policy = this.getPolicyById(id);
      return { success: true, data: policy! };
    } catch (error) {
      return { success: false, error: (error as Error).message, code: 'POLICY_CREATE_ERROR' };
    }
  }

  getPolicyById(id: string): ExpensePolicy | null {
    const stmt = this.db.prepare('SELECT * FROM expense_policies WHERE id = ?');
    const row = stmt.get(id) as Record<string, unknown> | undefined;

    if (!row) return null;

    return this.mapRowToPolicy(row);
  }

  getActivePolicies(organizationId: string): ExpensePolicy[] {
    const stmt = this.db.prepare(`
      SELECT * FROM expense_policies
      WHERE organization_id = ? AND is_active = 1 AND effective_date <= CURRENT_TIMESTAMP AND (end_date IS NULL OR end_date >= CURRENT_TIMESTAMP)
      ORDER BY effective_date DESC
    `);

    const rows = stmt.all(organizationId) as Record<string, unknown>[];

    return rows.map(row => this.mapRowToPolicy(row));
  }

  async updatePolicy(id: string, request: UpdateExpensePolicyRequest): Promise<ServiceResult<ExpensePolicy>> {
    try {
      const existing = this.getPolicyById(id);
      if (!existing) {
        return { success: false, error: 'Policy not found', code: 'POLICY_NOT_FOUND' };
      }

      const updates: string[] = [];
      const values: unknown[] = [];

      if (request.policyName !== undefined) {
        updates.push('policy_name = ?');
        values.push(request.policyName);
      }
      if (request.rules !== undefined) {
        updates.push('rules = ?');
        values.push(JSON.stringify(request.rules));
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

      const stmt = this.db.prepare(`
        UPDATE expense_policies SET ${updates.join(', ')} WHERE id = ?
      `);

      stmt.run(...values, id);

      const policy = this.getPolicyById(id);
      return { success: true, data: policy! };
    } catch (error) {
      return { success: false, error: (error as Error).message, code: 'POLICY_UPDATE_ERROR' };
    }
  }

  async deletePolicy(id: string): Promise<ServiceResult<void>> {
    try {
      const stmt = this.db.prepare('DELETE FROM expense_policies WHERE id = ?');
      stmt.run(id);

      return { success: true };
    } catch (error) {
      return { success: false, error: (error as Error).message, code: 'POLICY_DELETE_ERROR' };
    }
  }

  async validateExpenseItem(itemId: string): Promise<PolicyValidationResult> {
    const item = expenseItemService.getExpenseItemById(itemId);
    if (!item) {
      return { isCompliant: false, status: 'pending_review', violations: [], warnings: [] };
    }

    const policies = this.getActivePolicies('default');

    const violations: PolicyViolation[] = [];
    const warnings: PolicyWarning[] = [];
    let hasErrors = false;

    for (const policy of policies) {
      for (const rule of policy.rules) {
        const result = this.evaluateRule(rule, item);

        if (result.blocked) {
          hasErrors = true;
          violations.push({
            ruleId: rule.ruleId,
            ruleName: policy.policyName,
            message: result.message || `Violates policy: ${policy.policyName}`,
            severity: rule.severity as 'error' | 'warning',
            field: (rule.condition as { field: string }).field,
            actualValue: result.actualValue,
            expectedValue: result.expectedValue
          });
        } else if (result.warning) {
          warnings.push({
            ruleId: rule.ruleId,
            ruleName: policy.policyName,
            message: result.message || `Warning: ${policy.policyName}`,
            suggestion: result.suggestion || ''
          });
        }
      }
    }

    const status: PolicyStatus = hasErrors ? 'violation' : (warnings.length > 0 ? 'warning' : 'compliant');

    if (violations.length > 0 || warnings.length > 0) {
      await expenseItemService.updatePolicyStatus(
        itemId,
        status,
        violations.map(v => v.message).join('; ')
      );
    }

    return {
      isCompliant: !hasErrors,
      status,
      violations,
      warnings
    };
  }

  async validateAllItemsInReport(reportId: string): Promise<PolicyValidationResult> {
    const items = expenseItemService.getExpenseItemsByReport(reportId);

    const allViolations: PolicyViolation[] = [];
    const allWarnings: PolicyWarning[] = [];
    let hasErrors = false;

    for (const item of items) {
      const result = await this.validateExpenseItem(item.id);
      allViolations.push(...result.violations);
      allWarnings.push(...result.warnings);
      if (!result.isCompliant) {
        hasErrors = true;
      }
    }

    return {
      isCompliant: !hasErrors,
      status: hasErrors ? 'violation' : (allWarnings.length > 0 ? 'warning' : 'compliant'),
      violations: allViolations,
      warnings: allWarnings
    };
  }

  private evaluateRule(rule: PolicyRule, item: NonNullable<ReturnType<typeof expenseItemService.getExpenseItemById>>): { blocked: boolean; warning: boolean; message?: string; suggestion?: string; actualValue?: unknown; expectedValue?: unknown } {
    const condition = rule.condition as { field: string; operator: string; value: unknown };
    const action = rule.action as { type: string; message: string };

    let actualValue: unknown;
    switch (condition.field) {
      case 'amount':
        actualValue = item.amount;
        break;
      case 'category':
        actualValue = item.categoryId;
        break;
      case 'merchant':
        actualValue = item.merchantName.toLowerCase();
        break;
      default:
        actualValue = null;
    }

    let blocked = false;
    let warning = false;
    let message: string | undefined;
    let suggestion: string | undefined;

    switch (condition.operator) {
      case 'gt':
        if (typeof actualValue === 'number' && typeof condition.value === 'number' && actualValue > condition.value) {
          if (action.type === 'block') blocked = true;
          else if (action.type === 'warn') warning = true;
          message = action.message;
        }
        break;
      case 'lt':
        if (typeof actualValue === 'number' && typeof condition.value === 'number' && actualValue < condition.value) {
          if (action.type === 'block') blocked = true;
          else if (action.type === 'warn') warning = true;
          message = action.message;
        }
        break;
      case 'in':
        if (Array.isArray(condition.value) && condition.value.includes(actualValue as string)) {
          if (action.type === 'block') blocked = true;
          else if (action.type === 'warn') warning = true;
          message = action.message;
        }
        break;
    }

    return { blocked, warning, message, suggestion, actualValue, expectedValue: condition.value };
  }

  private mapRowToPolicy(row: Record<string, unknown>): ExpensePolicy {
    return {
      id: row.id as string,
      organizationId: row.organization_id as string,
      policyName: row.policy_name as string,
      policyType: row.policy_type as PolicyType,
      rules: JSON.parse(row.rules as string),
      isActive: (row.is_active as number) === 1,
      effectiveDate: new Date(row.effective_date as string),
      endDate: row.end_date ? new Date(row.end_date as string) : null,
      createdAt: new Date(row.created_at as string)
    };
  }
}

export const expensePolicyService = new ExpensePolicyService();
