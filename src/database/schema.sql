-- Magnolia Finance Database Schema
-- Generated: 2026-01-27
-- Database: SQLite

PRAGMA foreign_keys = ON;

-- ============================================
-- ACCOUNTS MODULE
-- ============================================

CREATE TABLE IF NOT EXISTS accounts (
    id TEXT PRIMARY KEY,
    account_number TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL,
    type TEXT NOT NULL CHECK (type IN ('asset', 'liability', 'equity', 'revenue', 'expense')),
    status TEXT DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'suspended')),
    balance DECIMAL(15, 2) DEFAULT 0,
    currency TEXT DEFAULT 'USD',
    parent_account_id TEXT,
    description TEXT,
    allow_manual_entries INTEGER DEFAULT 1,
    reconciliation_account INTEGER DEFAULT 0,
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now')),
    FOREIGN KEY (parent_account_id) REFERENCES accounts(id)
);

CREATE INDEX IF NOT EXISTS idx_accounts_type ON accounts(type);
CREATE INDEX IF NOT EXISTS idx_accounts_status ON accounts(status);
CREATE INDEX IF NOT EXISTS idx_accounts_number ON accounts(account_number);

CREATE TABLE IF NOT EXISTS journal_entries (
    id TEXT PRIMARY KEY,
    entry_number TEXT NOT NULL UNIQUE,
    entry_date TEXT NOT NULL,
    fiscal_year INTEGER NOT NULL,
    fiscal_period INTEGER NOT NULL,
    status TEXT DEFAULT 'draft' CHECK (status IN ('draft', 'pending_approval', 'approved', 'posted', 'reversed', 'voided')),
    description TEXT,
    total_debit DECIMAL(15, 2) DEFAULT 0,
    total_credit DECIMAL(15, 2) DEFAULT 0,
    currency TEXT DEFAULT 'USD',
    exchange_rate DECIMAL(10, 6) DEFAULT 1,
    source_type TEXT,
    source_id TEXT,
    approved_by TEXT,
    approved_at TEXT,
    posted_at TEXT,
    created_by TEXT NOT NULL,
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_journal_entries_date ON journal_entries(entry_date);
CREATE INDEX IF NOT EXISTS idx_journal_entries_status ON journal_entries(status);
CREATE INDEX IF NOT EXISTS idx_journal_entries_fiscal ON journal_entries(fiscal_year, fiscal_period);

CREATE TABLE IF NOT EXISTS journal_entry_lines (
    id TEXT PRIMARY KEY,
    journal_entry_id TEXT NOT NULL,
    account_id TEXT NOT NULL,
    entry_type TEXT NOT NULL CHECK (entry_type IN ('debit', 'credit')),
    amount DECIMAL(15, 2) NOT NULL,
    description TEXT,
    created_at TEXT DEFAULT (datetime('now')),
    FOREIGN KEY (journal_entry_id) REFERENCES journal_entries(id) ON DELETE CASCADE,
    FOREIGN KEY (account_id) REFERENCES accounts(id)
);

CREATE INDEX IF NOT EXISTS idx_journal_entry_lines_entry ON journal_entry_lines(journal_entry_id);
CREATE INDEX IF NOT EXISTS idx_journal_entry_lines_account ON journal_entry_lines(account_id);

-- ============================================
-- BANKING MODULE
-- ============================================

CREATE TABLE IF NOT EXISTS bank_accounts (
    id TEXT PRIMARY KEY,
    organization_id TEXT NOT NULL,
    bank_name TEXT NOT NULL,
    account_name TEXT NOT NULL,
    account_type TEXT NOT NULL,
    account_number_last_four TEXT,
    routing_number TEXT,
    current_balance DECIMAL(15, 2) DEFAULT 0,
    available_balance DECIMAL(15, 2),
    currency_code TEXT DEFAULT 'USD',
    status TEXT DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'disconnected', 'error')),
    plaid_item_id TEXT,
    plaid_access_token_encrypted TEXT,
    yodlee_account_id TEXT,
    last_synced_at TEXT,
    last_statement_date TEXT,
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_bank_accounts_org ON bank_accounts(organization_id);
CREATE INDEX IF NOT EXISTS idx_bank_accounts_status ON bank_accounts(status);

CREATE TABLE IF NOT EXISTS bank_transactions (
    id TEXT PRIMARY KEY,
    bank_account_id TEXT NOT NULL,
    external_transaction_id TEXT,
    transaction_date TEXT NOT NULL,
    post_date TEXT,
    description TEXT NOT NULL,
    original_description TEXT,
    merchant_name TEXT,
    amount DECIMAL(15, 2) NOT NULL,
    transaction_type TEXT NOT NULL CHECK (transaction_type IN ('credit', 'debit', 'transfer', 'fee', 'interest', 'adjustment')),
    category TEXT,
    subcategory TEXT,
    is_pending INTEGER DEFAULT 0,
    is_recurring INTEGER DEFAULT 0,
    confidence_score REAL,
    is_reconciled INTEGER DEFAULT 0,
    journal_entry_id TEXT,
    imported_at TEXT,
    created_at TEXT DEFAULT (datetime('now')),
    FOREIGN KEY (bank_account_id) REFERENCES bank_accounts(id),
    FOREIGN KEY (journal_entry_id) REFERENCES journal_entries(id)
);

CREATE INDEX IF NOT EXISTS idx_bank_transactions_account ON bank_transactions(bank_account_id);
CREATE INDEX IF NOT EXISTS idx_bank_transactions_date ON bank_transactions(transaction_date);
CREATE INDEX IF NOT EXISTS idx_bank_transactions_reconciled ON bank_transactions(is_reconciled);

CREATE TABLE IF NOT EXISTS bank_statement_imports (
    id TEXT PRIMARY KEY,
    bank_account_id TEXT NOT NULL,
    import_date TEXT NOT NULL,
    import_format TEXT NOT NULL,
    file_name TEXT,
    total_transactions INTEGER DEFAULT 0,
    imported_transactions INTEGER DEFAULT 0,
    failed_transactions INTEGER DEFAULT 0,
    import_status TEXT CHECK (import_status IN ('pending', 'processing', 'completed', 'partial', 'failed')),
    import_errors TEXT,
    created_at TEXT DEFAULT (datetime('now')),
    FOREIGN KEY (bank_account_id) REFERENCES bank_accounts(id)
);

CREATE TABLE IF NOT EXISTS reconciliations (
    id TEXT PRIMARY KEY,
    bank_account_id TEXT NOT NULL,
    statement_date TEXT NOT NULL,
    ending_balance DECIMAL(15, 2) NOT NULL,
    status TEXT DEFAULT 'in_progress' CHECK (status IN ('in_progress', 'completed', 'discrepancy', 'cancelled')),
    total_transactions INTEGER DEFAULT 0,
    matched_transactions INTEGER DEFAULT 0,
    unmatched_transactions INTEGER DEFAULT 0,
    variance_amount DECIMAL(15, 2) DEFAULT 0,
    reconciled_by TEXT,
    reconciled_at TEXT,
    notes TEXT,
    created_at TEXT DEFAULT (datetime('now')),
    FOREIGN KEY (bank_account_id) REFERENCES bank_accounts(id)
);

CREATE INDEX IF NOT EXISTS idx_reconciliations_account ON reconciliations(bank_account_id);

CREATE TABLE IF NOT EXISTS reconciliation_items (
    id TEXT PRIMARY KEY,
    reconciliation_id TEXT NOT NULL,
    bank_transaction_id TEXT,
    journal_entry_id TEXT,
    match_type TEXT NOT NULL CHECK (match_type IN ('exact', 'partial', 'manual', 'unmatched')),
    match_score REAL,
    is_manually_matched INTEGER DEFAULT 0,
    matched_by TEXT,
    matched_at TEXT,
    notes TEXT,
    created_at TEXT DEFAULT (datetime('now')),
    FOREIGN KEY (reconciliation_id) REFERENCES reconciliations(id) ON DELETE CASCADE,
    FOREIGN KEY (bank_transaction_id) REFERENCES bank_transactions(id),
    FOREIGN KEY (journal_entry_id) REFERENCES journal_entries(id)
);

CREATE INDEX IF NOT EXISTS idx_reconciliation_items_reconciliation ON reconciliation_items(reconciliation_id);

-- ============================================
-- BUDGETING MODULE
-- ============================================

CREATE TABLE IF NOT EXISTS budgets (
    id TEXT PRIMARY KEY,
    organization_id TEXT NOT NULL,
    budget_name TEXT NOT NULL,
    budget_type TEXT NOT NULL CHECK (budget_type IN ('operational', 'capital', 'project', 'departmental', 'zero_based')),
    fiscal_year INTEGER NOT NULL,
    start_date TEXT NOT NULL,
    end_date TEXT NOT NULL,
    status TEXT DEFAULT 'draft' CHECK (status IN ('draft', 'in_review', 'approved', 'active', 'closed', 'archived')),
    created_by TEXT NOT NULL,
    approved_by TEXT,
    approved_at TEXT,
    total_budget DECIMAL(15, 2),
    notes TEXT,
    version INTEGER DEFAULT 1,
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_budgets_org ON budgets(organization_id);
CREATE INDEX IF NOT EXISTS idx_budgets_fiscal ON budgets(fiscal_year);
CREATE INDEX IF NOT EXISTS idx_budgets_status ON budgets(status);

CREATE TABLE IF NOT EXISTS budget_lines (
    id TEXT PRIMARY KEY,
    budget_id TEXT NOT NULL,
    account_id TEXT,
    department_id TEXT,
    cost_center_id TEXT,
    project_id TEXT,
    period_type TEXT NOT NULL CHECK (period_type IN ('monthly', 'quarterly', 'annually')),
    january_amount DECIMAL(15, 2) DEFAULT 0,
    february_amount DECIMAL(15, 2) DEFAULT 0,
    march_amount DECIMAL(15, 2) DEFAULT 0,
    april_amount DECIMAL(15, 2) DEFAULT 0,
    may_amount DECIMAL(15, 2) DEFAULT 0,
    june_amount DECIMAL(15, 2) DEFAULT 0,
    july_amount DECIMAL(15, 2) DEFAULT 0,
    august_amount DECIMAL(15, 2) DEFAULT 0,
    september_amount DECIMAL(15, 2) DEFAULT 0,
    october_amount DECIMAL(15, 2) DEFAULT 0,
    november_amount DECIMAL(15, 2) DEFAULT 0,
    december_amount DECIMAL(15, 2) DEFAULT 0,
    annual_total DECIMAL(15, 2) DEFAULT 0,
    q1_total DECIMAL(15, 2) DEFAULT 0,
    q2_total DECIMAL(15, 2) DEFAULT 0,
    q3_total DECIMAL(15, 2) DEFAULT 0,
    q4_total DECIMAL(15, 2) DEFAULT 0,
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now')),
    FOREIGN KEY (budget_id) REFERENCES budgets(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_budget_lines_budget ON budget_lines(budget_id);
CREATE INDEX IF NOT EXISTS idx_budget_lines_account ON budget_lines(account_id);

CREATE TABLE IF NOT EXISTS budget_versions (
    id TEXT PRIMARY KEY,
    budget_id TEXT NOT NULL,
    version_number INTEGER NOT NULL,
    version_name TEXT,
    total_amount DECIMAL(15, 2),
    changes_summary TEXT,
    created_by TEXT NOT NULL,
    created_at TEXT DEFAULT (datetime('now')),
    FOREIGN KEY (budget_id) REFERENCES budgets(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_budget_versions_budget ON budget_versions(budget_id);

CREATE TABLE IF NOT EXISTS budget_actuals (
    id TEXT PRIMARY KEY,
    budget_line_id TEXT NOT NULL,
    fiscal_period INTEGER NOT NULL,
    fiscal_year INTEGER NOT NULL,
    amount DECIMAL(15, 2) NOT NULL,
    source_type TEXT,
    source_id TEXT,
    created_at TEXT DEFAULT (datetime('now')),
    FOREIGN KEY (budget_line_id) REFERENCES budget_lines(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_budget_actuals_line ON budget_actuals(budget_line_id);

CREATE TABLE IF NOT EXISTS variance_alerts (
    id TEXT PRIMARY KEY,
    budget_id TEXT NOT NULL,
    budget_line_id TEXT,
    account_id TEXT,
    threshold_percent REAL NOT NULL,
    current_variance_percent REAL NOT NULL,
    severity TEXT NOT NULL CHECK (severity IN ('warning', 'critical')),
    message TEXT NOT NULL,
    is_acknowledged INTEGER DEFAULT 0,
    acknowledged_by TEXT,
    acknowledged_at TEXT,
    created_at TEXT DEFAULT (datetime('now')),
    FOREIGN KEY (budget_id) REFERENCES budgets(id),
    FOREIGN KEY (budget_line_id) REFERENCES budget_lines(id)
);

CREATE INDEX IF NOT EXISTS idx_variance_alerts_budget ON variance_alerts(budget_id);

-- ============================================
-- EXPENSES MODULE
-- ============================================

CREATE TABLE IF NOT EXISTS expense_reports (
    id TEXT PRIMARY KEY,
    employee_id TEXT NOT NULL,
    report_name TEXT NOT NULL,
    report_date TEXT NOT NULL,
    status TEXT DEFAULT 'draft' CHECK (status IN ('draft', 'pending_approval', 'approved', 'rejected', 'reimbursed', 'closed')),
    total_amount DECIMAL(15, 2) DEFAULT 0,
    currency_code TEXT DEFAULT 'USD',
    reimbursement_method TEXT,
    submitted_at TEXT,
    approved_by TEXT,
    approved_at TEXT,
    reimbursed_at TEXT,
    notes TEXT,
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_expense_reports_employee ON expense_reports(employee_id);
CREATE INDEX IF NOT EXISTS idx_expense_reports_status ON expense_reports(status);

CREATE TABLE IF NOT EXISTS expense_items (
    id TEXT PRIMARY KEY,
    expense_report_id TEXT NOT NULL,
    expense_date TEXT NOT NULL,
    merchant_name TEXT NOT NULL,
    category_id TEXT,
    amount DECIMAL(15, 2) NOT NULL,
    currency_code TEXT DEFAULT 'USD',
    exchange_rate DECIMAL(10, 6) DEFAULT 1,
    base_currency_amount DECIMAL(15, 2) DEFAULT 0,
    tax_amount DECIMAL(15, 2),
    tax_code TEXT,
    description TEXT,
    receipt_url TEXT,
    ocr_confidence REAL,
    ocr_extracted_data TEXT,
    payment_method TEXT NOT NULL,
    is_personally_incurred INTEGER DEFAULT 1,
    is_reimbursable INTEGER DEFAULT 1,
    policy_status TEXT CHECK (policy_status IN ('compliant', 'warning', 'violation', 'pending_review')),
    policy_violation_notes TEXT,
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now')),
    FOREIGN KEY (expense_report_id) REFERENCES expense_reports(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_expense_items_report ON expense_items(expense_report_id);
CREATE INDEX IF NOT EXISTS idx_expense_items_date ON expense_items(expense_date);

CREATE TABLE IF NOT EXISTS expense_categories (
    id TEXT PRIMARY KEY,
    category_name TEXT NOT NULL,
    category_code TEXT NOT NULL UNIQUE,
    parent_category_id TEXT,
    tax_deductible INTEGER DEFAULT 0,
    gl_account_id TEXT,
    default_policy_rules TEXT DEFAULT '{}',
    display_order INTEGER DEFAULT 0,
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now')),
    FOREIGN KEY (parent_category_id) REFERENCES expense_categories(id)
);

CREATE TABLE IF NOT EXISTS expense_policies (
    id TEXT PRIMARY KEY,
    organization_id TEXT NOT NULL,
    policy_name TEXT NOT NULL,
    policy_type TEXT NOT NULL,
    rules TEXT NOT NULL,
    is_active INTEGER DEFAULT 1,
    effective_date TEXT NOT NULL,
    end_date TEXT,
    created_at TEXT DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_expense_policies_org ON expense_policies(organization_id);

CREATE TABLE IF NOT EXISTS mileage_records (
    id TEXT PRIMARY KEY,
    employee_id TEXT NOT NULL,
    trip_date TEXT NOT NULL,
    start_location TEXT,
    end_location TEXT,
    distance_miles DECIMAL(10, 2) NOT NULL,
    distance_km DECIMAL(10, 2) NOT NULL,
    trip_purpose TEXT,
    vehicle_type TEXT DEFAULT 'personal',
    mileage_rate DECIMAL(6, 4) DEFAULT 0.67,
    reimbursement_amount DECIMAL(15, 2) NOT NULL,
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_mileage_records_employee ON mileage_records(employee_id);
CREATE INDEX IF NOT EXISTS idx_mileage_records_date ON mileage_records(trip_date);

-- ============================================
-- INVOICING MODULE
-- ============================================

CREATE TABLE IF NOT EXISTS invoices (
    id TEXT PRIMARY KEY,
    invoice_number TEXT NOT NULL UNIQUE,
    customer_id TEXT NOT NULL,
    invoice_date TEXT NOT NULL,
    due_date TEXT NOT NULL,
    status TEXT DEFAULT 'draft' CHECK (status IN ('draft', 'pending_approval', 'approved', 'sent', 'viewed', 'partial', 'paid', 'overdue', 'cancelled', 'refunded')),
    subtotal DECIMAL(15, 2) DEFAULT 0,
    tax_amount DECIMAL(15, 2) DEFAULT 0,
    discount_amount DECIMAL(15, 2) DEFAULT 0,
    shipping_amount DECIMAL(15, 2) DEFAULT 0,
    total_amount DECIMAL(15, 2) DEFAULT 0,
    amount_paid DECIMAL(15, 2) DEFAULT 0,
    amount_due DECIMAL(15, 2) DEFAULT 0,
    currency_code TEXT DEFAULT 'USD',
    exchange_rate DECIMAL(10, 6) DEFAULT 1,
    payment_terms TEXT DEFAULT 'net_30',
    sales_rep_id TEXT,
    approved_by TEXT,
    approved_at TEXT,
    sent_at TEXT,
    notes TEXT,
    terms_and_conditions TEXT,
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_invoices_customer ON invoices(customer_id);
CREATE INDEX IF NOT EXISTS idx_invoices_status ON invoices(status);
CREATE INDEX IF NOT EXISTS idx_invoices_date ON invoices(invoice_date);

CREATE TABLE IF NOT EXISTS invoice_lines (
    id TEXT PRIMARY KEY,
    invoice_id TEXT NOT NULL,
    product_service_id TEXT,
    description TEXT,
    quantity DECIMAL(10, 2) DEFAULT 1,
    unit_price DECIMAL(15, 2) NOT NULL,
    discount_percent DECIMAL(5, 2) DEFAULT 0,
    tax_rate DECIMAL(5, 2) DEFAULT 0,
    amount DECIMAL(15, 2) NOT NULL,
    created_at TEXT DEFAULT (datetime('now')),
    FOREIGN KEY (invoice_id) REFERENCES invoices(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_invoice_lines_invoice ON invoice_lines(invoice_id);

CREATE TABLE IF NOT EXISTS payments (
    id TEXT PRIMARY KEY,
    payment_number TEXT NOT NULL UNIQUE,
    customer_id TEXT NOT NULL,
    payment_date TEXT NOT NULL,
    payment_amount DECIMAL(15, 2) NOT NULL,
    currency_code TEXT DEFAULT 'USD',
    payment_method TEXT NOT NULL,
    reference_number TEXT,
    bank_account_id TEXT,
    status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'completed', 'failed', 'reversed', 'refunded')),
    processed_at TEXT,
    notes TEXT,
    created_at TEXT DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_payments_customer ON payments(customer_id);
CREATE INDEX IF NOT EXISTS idx_payments_status ON payments(status);

CREATE TABLE IF NOT EXISTS payment_applications (
    id TEXT PRIMARY KEY,
    payment_id TEXT NOT NULL,
    invoice_id TEXT NOT NULL,
    amount_applied DECIMAL(15, 2) NOT NULL,
    applied_at TEXT DEFAULT (datetime('now')),
    FOREIGN KEY (payment_id) REFERENCES payments(id) ON DELETE CASCADE,
    FOREIGN KEY (invoice_id) REFERENCES invoices(id)
);

CREATE TABLE IF NOT EXISTS credit_memos (
    id TEXT PRIMARY KEY,
    credit_memo_number TEXT NOT NULL UNIQUE,
    customer_id TEXT NOT NULL,
    invoice_id TEXT,
    credit_date TEXT NOT NULL,
    status TEXT DEFAULT 'draft' CHECK (status IN ('draft', 'approved', 'applied', 'voided')),
    total_amount DECIMAL(15, 2) DEFAULT 0,
    reason TEXT,
    approved_by TEXT,
    approved_at TEXT,
    created_at TEXT DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_credit_memos_customer ON credit_memos(customer_id);

CREATE TABLE IF NOT EXISTS recurring_invoices (
    id TEXT PRIMARY KEY,
    customer_id TEXT NOT NULL,
    template_invoice_id TEXT,
    frequency TEXT NOT NULL CHECK (frequency IN ('daily', 'weekly', 'biweekly', 'monthly', 'quarterly', 'annually')),
    day_of_month INTEGER,
    day_of_week INTEGER,
    start_date TEXT NOT NULL,
    end_date TEXT,
    next_generation_date TEXT,
    last_generated_invoice_id TEXT,
    is_active INTEGER DEFAULT 1,
    created_at TEXT DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_recurring_invoices_customer ON recurring_invoices(customer_id);
CREATE INDEX IF NOT EXISTS idx_recurring_invoices_next_gen ON recurring_invoices(next_generation_date);

-- ============================================
-- PAYROLL MODULE
-- ============================================

CREATE TABLE IF NOT EXISTS employees (
    id TEXT PRIMARY KEY,
    employee_number TEXT NOT NULL UNIQUE,
    first_name TEXT NOT NULL,
    last_name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    phone TEXT,
    date_of_birth TEXT,
    hire_date TEXT NOT NULL,
    termination_date TEXT,
    status TEXT DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'terminated')),
    employment_type TEXT NOT NULL CHECK (employment_type IN ('full_time', 'part_time', 'contractor', 'intern')),
    department_id TEXT,
    job_title TEXT,
    manager_id TEXT,
    pay_frequency TEXT DEFAULT 'biweekly' CHECK (pay_frequency IN ('weekly', 'biweekly', 'semimonthly', 'monthly')),
    pay_type TEXT NOT NULL CHECK (pay_type IN ('salary', 'hourly', 'commission', 'mixed')),
    regular_pay_rate DECIMAL(15, 2),
    hourly_pay_rate DECIMAL(10, 2),
    overtime_eligible INTEGER DEFAULT 0,
    overtime_rate_multiplier DECIMAL(3, 2) DEFAULT 1.5,
    filing_status TEXT DEFAULT 'single' CHECK (filing_status IN ('single', 'married_filing_jointly', 'married_filing_separately', 'head_of_household')),
    allowances INTEGER DEFAULT 0,
    additional_withholding DECIMAL(10, 2) DEFAULT 0,
    direct_deposit_info TEXT,
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_employees_status ON employees(status);
CREATE INDEX IF NOT EXISTS idx_employees_department ON employees(department_id);

CREATE TABLE IF NOT EXISTS payroll_runs (
    id TEXT PRIMARY KEY,
    run_number TEXT NOT NULL UNIQUE,
    pay_period_start TEXT NOT NULL,
    pay_period_end TEXT NOT NULL,
    pay_date TEXT NOT NULL,
    status TEXT DEFAULT 'draft' CHECK (status IN ('draft', 'calculated', 'approved', 'processed', 'cancelled')),
    total_gross_pay DECIMAL(15, 2),
    total_net_pay DECIMAL(15, 2),
    total_taxes DECIMAL(15, 2),
    total_deductions DECIMAL(15, 2),
    total_employees INTEGER,
    processed_by TEXT,
    processed_at TEXT,
    approved_by TEXT,
    approved_at TEXT,
    created_at TEXT DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_payroll_runs_status ON payroll_runs(status);
CREATE INDEX IF NOT EXISTS idx_payroll_runs_date ON payroll_runs(pay_date);

CREATE TABLE IF NOT EXISTS payroll_entries (
    id TEXT PRIMARY KEY,
    payroll_run_id TEXT NOT NULL,
    employee_id TEXT NOT NULL,
    regular_hours DECIMAL(6, 2) DEFAULT 0,
    overtime_hours DECIMAL(6, 2) DEFAULT 0,
    double_time_hours DECIMAL(6, 2) DEFAULT 0,
    regular_pay DECIMAL(15, 2) DEFAULT 0,
    overtime_pay DECIMAL(15, 2) DEFAULT 0,
    double_time_pay DECIMAL(15, 2) DEFAULT 0,
    gross_pay DECIMAL(15, 2) DEFAULT 0,
    federal_tax DECIMAL(15, 2) DEFAULT 0,
    state_tax DECIMAL(15, 2) DEFAULT 0,
    local_tax DECIMAL(15, 2) DEFAULT 0,
    social_security DECIMAL(15, 2) DEFAULT 0,
    medicare DECIMAL(15, 2) DEFAULT 0,
    medicaid DECIMAL(15, 2) DEFAULT 0,
    total_taxes DECIMAL(15, 2) DEFAULT 0,
    pre_tax_deductions DECIMAL(15, 2) DEFAULT 0,
    post_tax_deductions DECIMAL(15, 2) DEFAULT 0,
    net_pay DECIMAL(15, 2) DEFAULT 0,
    ytd_gross_pay DECIMAL(15, 2) DEFAULT 0,
    ytd_net_pay DECIMAL(15, 2) DEFAULT 0,
    ytd_taxes DECIMAL(15, 2) DEFAULT 0,
    created_at TEXT DEFAULT (datetime('now')),
    FOREIGN KEY (payroll_run_id) REFERENCES payroll_runs(id) ON DELETE CASCADE,
    FOREIGN KEY (employee_id) REFERENCES employees(id)
);

CREATE INDEX IF NOT EXISTS idx_payroll_entries_run ON payroll_entries(payroll_run_id);
CREATE INDEX IF NOT EXISTS idx_payroll_entries_employee ON payroll_entries(employee_id);

CREATE TABLE IF NOT EXISTS deductions (
    id TEXT PRIMARY KEY,
    employee_id TEXT NOT NULL,
    deduction_type TEXT NOT NULL,
    description TEXT,
    amount_type TEXT NOT NULL CHECK (amount_type IN ('fixed', 'percentage', 'hours')),
    amount DECIMAL(15, 2),
    percentage DECIMAL(5, 2),
    is_pre_tax INTEGER DEFAULT 0,
    is_active INTEGER DEFAULT 1,
    start_date TEXT NOT NULL,
    end_date TEXT,
    employer_match_percent DECIMAL(5, 2),
    employer_match_limit DECIMAL(15, 2),
    created_at TEXT DEFAULT (datetime('now')),
    FOREIGN KEY (employee_id) REFERENCES employees(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_deductions_employee ON deductions(employee_id);

-- ============================================
-- REPORTING MODULE
-- ============================================

CREATE TABLE IF NOT EXISTS custom_reports (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    description TEXT,
    columns TEXT NOT NULL,
    filters TEXT DEFAULT '[]',
    sort_by TEXT DEFAULT 'created_at',
    sort_order TEXT DEFAULT 'desc',
    created_by TEXT NOT NULL,
    is_public INTEGER DEFAULT 0,
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS audit_logs (
    id TEXT PRIMARY KEY,
    organization_id TEXT,
    user_id TEXT NOT NULL,
    action TEXT NOT NULL,
    entity_type TEXT,
    entity_id TEXT,
    description TEXT,
    old_values TEXT,
    new_values TEXT,
    ip_address TEXT,
    user_agent TEXT,
    created_at TEXT DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_audit_logs_user ON audit_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_entity ON audit_logs(entity_type, entity_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_date ON audit_logs(created_at);

-- ============================================
-- SECURITY MODULE
-- ============================================

CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    email TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    first_name TEXT,
    last_name TEXT,
    role TEXT DEFAULT 'user' CHECK (role IN ('admin', 'manager', 'user', 'viewer')),
    status TEXT DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'locked')),
    last_login_at TEXT,
    failed_login_attempts INTEGER DEFAULT 0,
    locked_until TEXT,
    mfa_enabled INTEGER DEFAULT 0,
    mfa_secret TEXT,
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS sessions (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    token TEXT NOT NULL UNIQUE,
    expires_at TEXT NOT NULL,
    ip_address TEXT,
    user_agent TEXT,
    created_at TEXT DEFAULT (datetime('now')),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_sessions_token ON sessions(token);

-- ============================================
-- INITIAL DATA
-- ============================================

-- Insert default expense categories
INSERT INTO expense_categories (id, category_name, category_code, tax_deductible, display_order) VALUES
('cat-001', 'Travel', 'TRAVEL', 1, 1),
('cat-002', 'Meals & Entertainment', 'MEALS', 0, 2),
('cat-003', 'Office Supplies', 'OFFICE', 1, 3),
('cat-004', 'Software & Subscriptions', 'SOFTWARE', 1, 4),
('cat-005', 'Professional Services', 'PROFESSIONAL', 1, 5),
('cat-006', 'Equipment', 'EQUIPMENT', 1, 6),
('cat-007', 'Utilities', 'UTILITIES', 1, 7),
('cat-008', 'Marketing & Advertising', 'MARKETING', 1, 8),
('cat-009', 'Insurance', 'INSURANCE', 1, 9),
('cat-010', 'Other Expenses', 'OTHER', 1, 10);

-- Insert default accounts
INSERT INTO accounts (id, account_number, name, type, balance) VALUES
('acc-001', '1000', 'Cash', 'asset', 100000),
('acc-002', '1010', 'Accounts Receivable', 'asset', 50000),
('acc-003', '1020', 'Inventory', 'asset', 75000),
('acc-004', '1100', 'Fixed Assets', 'asset', 200000),
('acc-005', '2000', 'Accounts Payable', 'liability', 30000),
('acc-006', '2010', 'Accrued Expenses', 'liability', 15000),
('acc-007', '2100', 'Long-term Debt', 'liability', 100000),
('acc-008', '3000', 'Common Stock', 'equity', 150000),
('acc-009', '3100', 'Retained Earnings', 'equity', 150000),
('acc-010', '4000', 'Sales Revenue', 'revenue', 0),
('acc-011', '5000', 'Cost of Goods Sold', 'expense', 0),
('acc-012', '6000', 'Operating Expenses', 'expense', 0);
