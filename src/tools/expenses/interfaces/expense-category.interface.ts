export interface ExpenseCategory {
  id: string;
  categoryName: string;
  categoryCode: string;
  parentCategoryId: string | null;
  taxDeductible: boolean;
  glAccountId: string | null;
  defaultPolicyRules: Record<string, unknown>;
  displayOrder: number;
}

export interface CreateExpenseCategoryRequest {
  categoryName: string;
  categoryCode: string;
  parentCategoryId?: string;
  taxDeductible?: boolean;
  glAccountId?: string;
  defaultPolicyRules?: Record<string, unknown>;
  displayOrder?: number;
}

export interface UpdateExpenseCategoryRequest {
  categoryName?: string;
  parentCategoryId?: string;
  taxDeductible?: boolean;
  glAccountId?: string;
  defaultPolicyRules?: Record<string, unknown>;
  displayOrder?: number;
}
