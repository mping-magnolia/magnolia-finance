export type PolicyType = 'category_limits' | 'daily_limits' | 'merchant_restrictions' | 'advance_approval';

export interface ExpensePolicy {
  id: string;
  organizationId: string;
  policyName: string;
  policyType: PolicyType;
  rules: PolicyRule[];
  isActive: boolean;
  effectiveDate: Date;
  endDate: Date | null;
  createdAt: Date;
}

export interface PolicyRule {
  ruleId: string;
  ruleType: string;
  condition: PolicyCondition;
  action: PolicyAction;
  severity: 'error' | 'warning' | 'info';
}

export interface PolicyCondition {
  field: string;
  operator: 'gt' | 'lt' | 'eq' | 'gte' | 'lte' | 'in' | 'not_in' | 'contains';
  value: unknown;
}

export interface PolicyAction {
  type: 'block' | 'warn' | 'require_approval' | 'flag';
  message: string;
}

export interface PolicyValidationResult {
  isCompliant: boolean;
  status: 'compliant' | 'warning' | 'violation' | 'pending_review';
  violations: PolicyViolation[];
  warnings: PolicyWarning[];
}

export interface PolicyViolation {
  ruleId: string;
  ruleName: string;
  message: string;
  severity: 'error' | 'warning';
  field: string;
  actualValue: unknown;
  expectedValue: unknown;
}

export interface PolicyWarning {
  ruleId: string;
  ruleName: string;
  message: string;
  suggestion: string;
}

export interface CreateExpensePolicyRequest {
  organizationId: string;
  policyName: string;
  policyType: PolicyType;
  rules: PolicyRule[];
  effectiveDate: Date;
  endDate?: Date;
}

export interface UpdateExpensePolicyRequest {
  policyName?: string;
  rules?: PolicyRule[];
  isActive?: boolean;
  endDate?: Date;
}
