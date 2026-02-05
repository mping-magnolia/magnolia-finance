import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

let db: Database.Database | null = null;

export function getDatabasePath(): string {
  const dbPath = process.env.DATABASE_PATH || './data/magnolia-finance.db';
  return path.isAbsolute(dbPath) ? dbPath : path.resolve(process.cwd(), dbPath);
}

export function getDatabase(): Database.Database {
  if (db) {
    return db;
  }

  const dbPath = getDatabasePath();
  const dbDir = path.dirname(dbPath);

  if (!fs.existsSync(dbDir)) {
    fs.mkdirSync(dbDir, { recursive: true });
  }

  db = new Database(dbPath);
  db.pragma('journal_mode = WAL');
  db.pragma('foreign_keys = ON');

  return db;
}

export function closeDatabase(): void {
  if (db) {
    db.close();
    db = null;
  }
}

export function initDatabase(): void {
  const database = getDatabase();

  database.exec(`
    CREATE TABLE IF NOT EXISTS accounts (
      id TEXT PRIMARY KEY,
      account_number TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      type TEXT NOT NULL CHECK(type IN ('asset', 'liability', 'equity', 'revenue', 'expense')),
      parent_account_id TEXT,
      status TEXT NOT NULL DEFAULT 'active' CHECK(status IN ('active', 'inactive', 'suspended')),
      currency TEXT NOT NULL DEFAULT 'USD',
      description TEXT,
      balance REAL NOT NULL DEFAULT 0,
      is_system_account INTEGER NOT NULL DEFAULT 0,
      metadata TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      created_by TEXT NOT NULL,
      FOREIGN KEY (parent_account_id) REFERENCES accounts(id)
    );

    CREATE TABLE IF NOT EXISTS journal_entries (
      id TEXT PRIMARY KEY,
      entry_number TEXT NOT NULL UNIQUE,
      entry_date TEXT NOT NULL,
      fiscal_period TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'draft' CHECK(status IN ('draft', 'pending_approval', 'approved', 'posted', 'reversed', 'voided')),
      description TEXT NOT NULL,
      total_debit REAL NOT NULL DEFAULT 0,
      total_credit REAL NOT NULL DEFAULT 0,
      currency TEXT NOT NULL DEFAULT 'USD',
      is_recurring INTEGER NOT NULL DEFAULT 0,
      recurring_pattern_id TEXT,
      is_reversal INTEGER NOT NULL DEFAULT 0,
      original_entry_id TEXT,
      metadata TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      created_by TEXT NOT NULL,
      approved_by TEXT,
      approved_at TEXT,
      FOREIGN KEY (recurring_pattern_id) REFERENCES recurring_entry_patterns(id),
      FOREIGN KEY (original_entry_id) REFERENCES journal_entries(id)
    );

    CREATE TABLE IF NOT EXISTS journal_entry_lines (
      id TEXT PRIMARY KEY,
      journal_entry_id TEXT NOT NULL,
      account_id TEXT NOT NULL,
      entry_type TEXT NOT NULL CHECK(entry_type IN ('debit', 'credit')),
      amount REAL NOT NULL,
      currency TEXT NOT NULL DEFAULT 'USD',
      description TEXT,
      reference_type TEXT,
      reference_id TEXT,
      line_number INTEGER NOT NULL,
      FOREIGN KEY (journal_entry_id) REFERENCES journal_entries(id) ON DELETE CASCADE,
      FOREIGN KEY (account_id) REFERENCES accounts(id)
    );

    CREATE TABLE IF NOT EXISTS recurring_entry_patterns (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      description TEXT,
      frequency TEXT NOT NULL CHECK(frequency IN ('daily', 'weekly', 'biweekly', 'monthly', 'quarterly', 'annually')),
      start_date TEXT NOT NULL,
      end_date TEXT,
      next_execution_date TEXT NOT NULL,
      last_execution_date TEXT,
      is_active INTEGER NOT NULL DEFAULT 1,
      entry_template TEXT NOT NULL,
      created_by TEXT NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS account_balance_history (
      id TEXT PRIMARY KEY,
      account_id TEXT NOT NULL,
      period_start TEXT NOT NULL,
      period_end TEXT NOT NULL,
      opening_balance REAL NOT NULL DEFAULT 0,
      closing_balance REAL NOT NULL DEFAULT 0,
      debits REAL NOT NULL DEFAULT 0,
      credits REAL NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      FOREIGN KEY (account_id) REFERENCES accounts(id)
    );

    CREATE INDEX IF NOT EXISTS idx_accounts_type ON accounts(type);
    CREATE INDEX IF NOT EXISTS idx_accounts_status ON accounts(status);
    CREATE INDEX IF NOT EXISTS idx_accounts_parent ON accounts(parent_account_id);
    CREATE INDEX IF NOT EXISTS idx_journal_entries_date ON journal_entries(entry_date);
    CREATE INDEX IF NOT EXISTS idx_journal_entries_status ON journal_entries(status);
    CREATE INDEX IF NOT EXISTS idx_journal_entries_period ON journal_entries(fiscal_period);
    CREATE INDEX IF NOT EXISTS idx_journal_entry_lines_entry ON journal_entry_lines(journal_entry_id);
    CREATE INDEX IF NOT EXISTS idx_journal_entry_lines_account ON journal_entry_lines(account_id);
    CREATE INDEX IF NOT EXISTS idx_balance_history_account ON account_balance_history(account_id);
    CREATE INDEX IF NOT EXISTS idx_balance_history_period ON account_balance_history(period_start, period_end);

    CREATE TABLE IF NOT EXISTS bank_accounts (
      id TEXT PRIMARY KEY,
      organization_id TEXT NOT NULL,
      bank_name TEXT NOT NULL,
      account_name TEXT NOT NULL,
      account_type TEXT NOT NULL CHECK(account_type IN ('checking', 'savings', 'money_market', 'credit_card', 'line_of_credit', 'loan')),
      account_number_last_four TEXT,
      routing_number TEXT,
      current_balance REAL NOT NULL DEFAULT 0,
      available_balance REAL,
      currency_code TEXT NOT NULL DEFAULT 'USD',
      status TEXT NOT NULL DEFAULT 'active' CHECK(status IN ('active', 'inactive', 'error', 'disconnected')),
      plaid_item_id TEXT,
      plaid_access_token_encrypted TEXT,
      yodlee_account_id TEXT,
      last_synced_at TEXT,
      last_statement_date TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS bank_transactions (
      id TEXT PRIMARY KEY,
      bank_account_id TEXT NOT NULL,
      external_transaction_id TEXT NOT NULL,
      transaction_date TEXT NOT NULL,
      post_date TEXT,
      description TEXT NOT NULL,
      original_description TEXT,
      merchant_name TEXT,
      amount REAL NOT NULL,
      transaction_type TEXT NOT NULL CHECK(transaction_type IN ('debit', 'credit', 'transfer', 'fee', 'interest', 'adjustment')),
      category TEXT,
      subcategory TEXT,
      is_pending INTEGER NOT NULL DEFAULT 0,
      is_recurring INTEGER NOT NULL DEFAULT 0,
      confidence_score REAL,
      journal_entry_id TEXT,
      is_reconciled INTEGER NOT NULL DEFAULT 0,
      imported_at TEXT NOT NULL,
      created_at TEXT NOT NULL,
      UNIQUE(bank_account_id, external_transaction_id)
    );

    CREATE TABLE IF NOT EXISTS reconciliations (
      id TEXT PRIMARY KEY,
      bank_account_id TEXT NOT NULL,
      statement_date TEXT NOT NULL,
      ending_balance REAL NOT NULL,
      reconciled_by TEXT,
      reconciled_at TEXT,
      status TEXT NOT NULL DEFAULT 'in_progress' CHECK(status IN ('in_progress', 'completed', 'discrepancy', 'cancelled')),
      total_transactions INTEGER NOT NULL DEFAULT 0,
      matched_transactions INTEGER NOT NULL DEFAULT 0,
      unmatched_transactions INTEGER NOT NULL DEFAULT 0,
      variance_amount REAL NOT NULL DEFAULT 0,
      notes TEXT,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS reconciliation_items (
      id TEXT PRIMARY KEY,
      reconciliation_id TEXT NOT NULL,
      bank_transaction_id TEXT,
      journal_entry_id TEXT,
      match_type TEXT NOT NULL CHECK(match_type IN ('exact', 'fuzzy', 'manual', 'unmatched')),
      match_score REAL,
      is_manually_matched INTEGER NOT NULL DEFAULT 0,
      matched_by TEXT,
      matched_at TEXT,
      notes TEXT,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS bank_statement_imports (
      id TEXT PRIMARY KEY,
      bank_account_id TEXT NOT NULL,
      import_date TEXT NOT NULL,
      import_format TEXT NOT NULL CHECK(import_format IN ('csv', 'ofx', 'qbo', 'qfx', 'plaid', 'yodlee')),
      file_name TEXT,
      total_transactions INTEGER NOT NULL DEFAULT 0,
      imported_transactions INTEGER NOT NULL DEFAULT 0,
      failed_transactions INTEGER NOT NULL DEFAULT 0,
      import_status TEXT NOT NULL DEFAULT 'pending' CHECK(import_status IN ('pending', 'processing', 'completed', 'failed', 'partial')),
      import_errors TEXT,
      imported_by TEXT
    );

    CREATE INDEX IF NOT EXISTS idx_bank_transactions_account ON bank_transactions(bank_account_id);
    CREATE INDEX IF NOT EXISTS idx_bank_transactions_date ON bank_transactions(transaction_date);
    CREATE INDEX IF NOT EXISTS idx_bank_transactions_amount ON bank_transactions(amount);
    CREATE INDEX IF NOT EXISTS idx_bank_transactions_reconciled ON bank_transactions(is_reconciled);
    CREATE INDEX IF NOT EXISTS idx_reconciliations_account ON reconciliations(bank_account_id);
    CREATE INDEX IF NOT EXISTS idx_reconciliations_date ON reconciliations(statement_date);
    CREATE INDEX IF NOT EXISTS idx_reconciliation_items_reconciliation ON reconciliation_items(reconciliation_id);

    CREATE TABLE IF NOT EXISTS budgets (
      id TEXT PRIMARY KEY,
      organization_id TEXT NOT NULL,
      budget_name TEXT NOT NULL,
      budget_type TEXT NOT NULL CHECK(budget_type IN ('annual', 'quarterly', 'monthly', 'project', 'department', 'cost_center')),
      fiscal_year INTEGER NOT NULL,
      start_date TEXT NOT NULL,
      end_date TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'draft' CHECK(status IN ('draft', 'in_review', 'approved', 'active', 'closed', 'archived')),
      created_by TEXT,
      approved_by TEXT,
      approved_at TEXT,
      total_budget REAL,
      notes TEXT,
      version INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS budget_lines (
      id TEXT PRIMARY KEY,
      budget_id TEXT NOT NULL,
      account_id TEXT,
      department_id TEXT,
      cost_center_id TEXT,
      project_id TEXT,
      period_type TEXT NOT NULL CHECK(period_type IN ('monthly', 'quarterly', 'annually')),
      january_amount REAL NOT NULL DEFAULT 0,
      february_amount REAL NOT NULL DEFAULT 0,
      march_amount REAL NOT NULL DEFAULT 0,
      april_amount REAL NOT NULL DEFAULT 0,
      may_amount REAL NOT NULL DEFAULT 0,
      june_amount REAL NOT NULL DEFAULT 0,
      july_amount REAL NOT NULL DEFAULT 0,
      august_amount REAL NOT NULL DEFAULT 0,
      september_amount REAL NOT NULL DEFAULT 0,
      october_amount REAL NOT NULL DEFAULT 0,
      november_amount REAL NOT NULL DEFAULT 0,
      december_amount REAL NOT NULL DEFAULT 0,
      annual_total REAL NOT NULL DEFAULT 0,
      q1_total REAL NOT NULL DEFAULT 0,
      q2_total REAL NOT NULL DEFAULT 0,
      q3_total REAL NOT NULL DEFAULT 0,
      q4_total REAL NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS budget_versions (
      id TEXT PRIMARY KEY,
      budget_id TEXT NOT NULL,
      version_number INTEGER NOT NULL,
      version_name TEXT,
      total_amount REAL,
      changes_summary TEXT,
      created_by TEXT,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS budget_actuals (
      id TEXT PRIMARY KEY,
      budget_line_id TEXT NOT NULL,
      journal_entry_id TEXT,
      account_id TEXT NOT NULL,
      transaction_date TEXT NOT NULL,
      amount REAL NOT NULL,
      fiscal_period INTEGER NOT NULL,
      fiscal_year INTEGER NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS budget_variance_analysis (
      id TEXT PRIMARY KEY,
      budget_id TEXT NOT NULL,
      account_id TEXT,
      department_id TEXT,
      fiscal_period INTEGER NOT NULL,
      fiscal_year INTEGER NOT NULL,
      budgeted_amount REAL NOT NULL DEFAULT 0,
      actual_amount REAL NOT NULL DEFAULT 0,
      variance_amount REAL NOT NULL DEFAULT 0,
      variance_percent REAL NOT NULL DEFAULT 0,
      variance_type TEXT CHECK(variance_type IN ('favorable', 'unfavorable', 'on_target')),
      calculated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS variance_alerts (
      id TEXT PRIMARY KEY,
      budget_id TEXT NOT NULL,
      budget_line_id TEXT NOT NULL,
      account_id TEXT,
      threshold_percent REAL NOT NULL,
      current_variance_percent REAL NOT NULL,
      severity TEXT NOT NULL CHECK(severity IN ('warning', 'critical')),
      message TEXT NOT NULL,
      is_acknowledged INTEGER NOT NULL DEFAULT 0,
      acknowledged_by TEXT,
      acknowledged_at TEXT,
      created_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_budgets_organization ON budgets(organization_id);
    CREATE INDEX IF NOT EXISTS idx_budgets_fiscal_year ON budgets(fiscal_year);
    CREATE INDEX IF NOT EXISTS idx_budgets_status ON budgets(status);
    CREATE INDEX IF NOT EXISTS idx_budget_lines_budget ON budget_lines(budget_id);
    CREATE INDEX IF NOT EXISTS idx_budget_lines_account ON budget_lines(account_id);
    CREATE INDEX IF NOT EXISTS idx_budget_versions_budget ON budget_versions(budget_id);
    CREATE INDEX IF NOT EXISTS idx_budget_actuals_line ON budget_actuals(budget_line_id);
    CREATE INDEX IF NOT EXISTS idx_budget_actuals_date ON budget_actuals(transaction_date);
    CREATE INDEX IF NOT EXISTS idx_budget_variance_budget ON budget_variance_analysis(budget_id);
    CREATE INDEX IF NOT EXISTS idx_variance_alerts_budget ON variance_alerts(budget_id);

    CREATE TABLE IF NOT EXISTS expense_reports (
      id TEXT PRIMARY KEY,
      employee_id TEXT NOT NULL,
      report_name TEXT NOT NULL,
      report_date TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'draft' CHECK(status IN ('draft', 'pending_approval', 'approved', 'rejected', 'reimbursed', 'closed')),
      total_amount REAL NOT NULL DEFAULT 0,
      currency_code TEXT NOT NULL DEFAULT 'USD',
      reimbursement_method TEXT CHECK(reimbursement_method IN ('payroll', 'direct_deposit', 'check', 'expense_card')),
      submitted_at TEXT,
      approved_by TEXT,
      approved_at TEXT,
      reimbursed_at TEXT,
      notes TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS expense_items (
      id TEXT PRIMARY KEY,
      expense_report_id TEXT NOT NULL,
      expense_date TEXT NOT NULL,
      merchant_name TEXT NOT NULL,
      category_id TEXT,
      amount REAL NOT NULL,
      currency_code TEXT NOT NULL DEFAULT 'USD',
      exchange_rate REAL NOT NULL DEFAULT 1,
      base_currency_amount REAL NOT NULL DEFAULT 0,
      tax_amount REAL,
      tax_code TEXT,
      description TEXT,
      receipt_url TEXT,
      ocr_confidence REAL,
      ocr_extracted_data TEXT,
      payment_method TEXT NOT NULL CHECK(payment_method IN ('personal_card', 'corporate_card', 'cash', 'bank_transfer', 'other')),
      is_personally_incurred INTEGER NOT NULL DEFAULT 0,
      is_reimbursable INTEGER NOT NULL DEFAULT 1,
      policy_status TEXT CHECK(policy_status IN ('compliant', 'warning', 'violation', 'pending_review')),
      policy_violation_notes TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS expense_categories (
      id TEXT PRIMARY KEY,
      category_name TEXT NOT NULL,
      category_code TEXT NOT NULL UNIQUE,
      parent_category_id TEXT,
      tax_deductible INTEGER NOT NULL DEFAULT 1,
      gl_account_id TEXT,
      default_policy_rules TEXT,
      display_order INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS expense_policies (
      id TEXT PRIMARY KEY,
      organization_id TEXT NOT NULL,
      policy_name TEXT NOT NULL,
      policy_type TEXT NOT NULL CHECK(policy_type IN ('category_limits', 'daily_limits', 'merchant_restrictions', 'advance_approval')),
      rules TEXT NOT NULL,
      is_active INTEGER NOT NULL DEFAULT 1,
      effective_date TEXT NOT NULL,
      end_date TEXT,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS mileage_records (
      id TEXT PRIMARY KEY,
      employee_id TEXT NOT NULL,
      trip_date TEXT NOT NULL,
      start_location TEXT,
      end_location TEXT,
      distance_miles REAL NOT NULL,
      distance_km REAL,
      trip_purpose TEXT,
      vehicle_type TEXT NOT NULL DEFAULT 'personal' CHECK(vehicle_type IN ('personal', 'company', 'rental', 'public_transit')),
      mileage_rate REAL,
      reimbursement_amount REAL,
      created_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_expense_reports_employee ON expense_reports(employee_id);
    CREATE INDEX IF NOT EXISTS idx_expense_reports_status ON expense_reports(status);
    CREATE INDEX IF NOT EXISTS idx_expense_items_report ON expense_items(expense_report_id);
    CREATE INDEX IF NOT EXISTS idx_expense_items_date ON expense_items(expense_date);
    CREATE INDEX IF NOT EXISTS idx_expense_items_category ON expense_items(category_id);
    CREATE INDEX IF NOT EXISTS idx_expense_categories_code ON expense_categories(category_code);
    CREATE INDEX IF NOT EXISTS idx_expense_policies_org ON expense_policies(organization_id);
    CREATE INDEX IF NOT EXISTS idx_mileage_employee ON mileage_records(employee_id);
    CREATE INDEX IF NOT EXISTS idx_mileage_date ON mileage_records(trip_date);

    CREATE TABLE IF NOT EXISTS invoices (
      id TEXT PRIMARY KEY,
      invoice_number TEXT NOT NULL UNIQUE,
      customer_id TEXT NOT NULL,
      invoice_date TEXT NOT NULL,
      due_date TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'draft' CHECK(status IN ('draft', 'pending_approval', 'approved', 'sent', 'viewed', 'partial', 'paid', 'overdue', 'cancelled', 'refunded')),
      subtotal REAL NOT NULL DEFAULT 0,
      tax_amount REAL NOT NULL DEFAULT 0,
      discount_amount REAL NOT NULL DEFAULT 0,
      shipping_amount REAL NOT NULL DEFAULT 0,
      total_amount REAL NOT NULL DEFAULT 0,
      amount_paid REAL NOT NULL DEFAULT 0,
      amount_due REAL NOT NULL DEFAULT 0,
      currency_code TEXT NOT NULL DEFAULT 'USD',
      exchange_rate REAL NOT NULL DEFAULT 1,
      payment_terms TEXT CHECK(payment_terms IN ('due_on_receipt', 'net_15', 'net_30', 'net_45', 'net_60', 'net_90', 'custom')),
      sales_rep_id TEXT,
      approved_by TEXT,
      approved_at TEXT,
      sent_at TEXT,
      notes TEXT,
      terms_and_conditions TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS invoice_lines (
      id TEXT PRIMARY KEY,
      invoice_id TEXT NOT NULL,
      line_number INTEGER NOT NULL,
      product_id TEXT,
      service_id TEXT,
      description TEXT NOT NULL,
      quantity REAL NOT NULL,
      unit_price REAL NOT NULL,
      discount_percent REAL NOT NULL DEFAULT 0,
      discount_amount REAL NOT NULL DEFAULT 0,
      tax_rate REAL NOT NULL DEFAULT 0,
      tax_amount REAL NOT NULL DEFAULT 0,
      line_total REAL NOT NULL,
      gl_account_id TEXT,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS payments (
      id TEXT PRIMARY KEY,
      payment_number TEXT NOT NULL UNIQUE,
      customer_id TEXT NOT NULL,
      payment_date TEXT NOT NULL,
      payment_amount REAL NOT NULL,
      currency_code TEXT NOT NULL DEFAULT 'USD',
      payment_method TEXT NOT NULL CHECK(payment_method IN ('check', 'bank_transfer', 'credit_card', 'debit_card', 'cash', 'wire', 'ach', 'other')),
      reference_number TEXT,
      bank_account_id TEXT,
      status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending', 'processing', 'completed', 'failed', 'reversed', 'refunded')),
      processed_at TEXT,
      notes TEXT,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS payment_applications (
      id TEXT PRIMARY KEY,
      payment_id TEXT NOT NULL,
      invoice_id TEXT NOT NULL,
      amount_applied REAL NOT NULL,
      applied_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS credit_memos (
      id TEXT PRIMARY KEY,
      credit_memo_number TEXT NOT NULL UNIQUE,
      customer_id TEXT NOT NULL,
      invoice_id TEXT,
      credit_date TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'draft' CHECK(status IN ('draft', 'approved', 'applied', 'voided')),
      total_amount REAL NOT NULL DEFAULT 0,
      reason TEXT,
      approved_by TEXT,
      approved_at TEXT,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS recurring_invoices (
      id TEXT PRIMARY KEY,
      customer_id TEXT NOT NULL,
      template_invoice_id TEXT,
      frequency TEXT NOT NULL CHECK(frequency IN ('daily', 'weekly', 'biweekly', 'monthly', 'quarterly', 'annually')),
      day_of_month INTEGER,
      day_of_week INTEGER,
      start_date TEXT NOT NULL,
      end_date TEXT,
      next_generation_date TEXT,
      last_generated_invoice_id TEXT,
      is_active INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL
    );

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
      status TEXT NOT NULL DEFAULT 'active' CHECK(status IN ('active', 'inactive', 'terminated', 'on_leave')),
      employment_type TEXT NOT NULL CHECK(employment_type IN ('full_time', 'part_time', 'contractor', 'intern')),
      department_id TEXT,
      job_title TEXT,
      manager_id TEXT,
      pay_frequency TEXT NOT NULL CHECK(pay_frequency IN ('weekly', 'biweekly', 'semimonthly', 'monthly')),
      pay_type TEXT NOT NULL CHECK(pay_type IN ('salary', 'hourly', 'commission', 'mixed')),
      regular_pay_rate REAL,
      hourly_pay_rate REAL,
      overtime_eligible INTEGER NOT NULL DEFAULT 0,
      overtime_rate_multiplier REAL NOT NULL DEFAULT 1.5,
      filing_status TEXT NOT NULL DEFAULT 'single' CHECK(filing_status IN ('single', 'married_filing_jointly', 'married_filing_separately', 'head_of_household')),
      allowances INTEGER NOT NULL DEFAULT 0,
      additional_withholding REAL NOT NULL DEFAULT 0,
      direct_deposit_info TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS payroll_runs (
      id TEXT PRIMARY KEY,
      run_number TEXT NOT NULL UNIQUE,
      pay_period_start TEXT NOT NULL,
      pay_period_end TEXT NOT NULL,
      pay_date TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'draft' CHECK(status IN ('draft', 'calculated', 'approved', 'processed', 'cancelled')),
      total_gross_pay REAL NOT NULL DEFAULT 0,
      total_net_pay REAL NOT NULL DEFAULT 0,
      total_taxes REAL NOT NULL DEFAULT 0,
      total_deductions REAL NOT NULL DEFAULT 0,
      total_employees INTEGER NOT NULL DEFAULT 0,
      processed_by TEXT,
      processed_at TEXT,
      approved_by TEXT,
      approved_at TEXT,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS payroll_entries (
      id TEXT PRIMARY KEY,
      payroll_run_id TEXT NOT NULL,
      employee_id TEXT NOT NULL,
      regular_hours REAL NOT NULL DEFAULT 0,
      overtime_hours REAL NOT NULL DEFAULT 0,
      double_time_hours REAL NOT NULL DEFAULT 0,
      regular_pay REAL NOT NULL DEFAULT 0,
      overtime_pay REAL NOT NULL DEFAULT 0,
      double_time_pay REAL NOT NULL DEFAULT 0,
      gross_pay REAL NOT NULL DEFAULT 0,
      federal_tax REAL NOT NULL DEFAULT 0,
      state_tax REAL NOT NULL DEFAULT 0,
      local_tax REAL NOT NULL DEFAULT 0,
      social_security REAL NOT NULL DEFAULT 0,
      medicare REAL NOT NULL DEFAULT 0,
      medicaid REAL NOT NULL DEFAULT 0,
      total_taxes REAL NOT NULL DEFAULT 0,
      pre_tax_deductions REAL NOT NULL DEFAULT 0,
      post_tax_deductions REAL NOT NULL DEFAULT 0,
      net_pay REAL NOT NULL DEFAULT 0,
      ytd_gross_pay REAL NOT NULL DEFAULT 0,
      ytd_net_pay REAL NOT NULL DEFAULT 0,
      ytd_taxes REAL NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS deductions (
      id TEXT PRIMARY KEY,
      employee_id TEXT NOT NULL,
      deduction_type TEXT NOT NULL CHECK(deduction_type IN ('health_insurance', 'dental', 'vision', '401k', 'hsa', 'fsa', 'life_insurance', 'disability', 'garnishment', 'child_support', 'other')),
      description TEXT NOT NULL,
      amount_type TEXT NOT NULL CHECK(amount_type IN ('fixed', 'percentage', 'hours')),
      amount REAL,
      percentage REAL,
      is_pre_tax INTEGER NOT NULL DEFAULT 1,
      is_active INTEGER NOT NULL DEFAULT 1,
      start_date TEXT NOT NULL,
      end_date TEXT,
      employer_match_percent REAL,
      employer_match_limit REAL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS custom_reports (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      description TEXT,
      query_definition TEXT NOT NULL,
      columns TEXT NOT NULL,
      filters TEXT,
      sort_by TEXT,
      sort_order TEXT DEFAULT 'asc',
      created_by TEXT NOT NULL,
      is_public INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS dashboard_widgets (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      widget_type TEXT NOT NULL,
      title TEXT NOT NULL,
      position_x INTEGER NOT NULL DEFAULT 0,
      position_y INTEGER NOT NULL DEFAULT 0,
      width INTEGER NOT NULL DEFAULT 4,
      height INTEGER NOT NULL DEFAULT 3,
      config TEXT,
      is_visible INTEGER NOT NULL DEFAULT 1,
      refresh_interval INTEGER NOT NULL DEFAULT 300,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_invoices_customer ON invoices(customer_id);
    CREATE INDEX IF NOT EXISTS idx_invoices_date ON invoices(invoice_date);
    CREATE INDEX IF NOT EXISTS idx_invoices_status ON invoices(status);
    CREATE INDEX IF NOT EXISTS idx_invoice_lines_invoice ON invoice_lines(invoice_id);
    CREATE INDEX IF NOT EXISTS idx_payments_customer ON payments(customer_id);
    CREATE INDEX IF NOT EXISTS idx_payments_date ON payments(payment_date);
    CREATE INDEX IF NOT EXISTS idx_payment_applications_payment ON payment_applications(payment_id);
    CREATE INDEX IF NOT EXISTS idx_credit_memos_customer ON credit_memos(customer_id);
    CREATE INDEX IF NOT EXISTS idx_recurring_invoices_customer ON recurring_invoices(customer_id);
    CREATE INDEX IF NOT EXISTS idx_employees_number ON employees(employee_number);
    CREATE INDEX IF NOT EXISTS idx_employees_status ON employees(status);
    CREATE INDEX IF NOT EXISTS idx_payroll_runs_date ON payroll_runs(pay_period_end);
    CREATE INDEX IF NOT EXISTS idx_payroll_entries_run ON payroll_entries(payroll_run_id);
    CREATE INDEX IF NOT EXISTS idx_payroll_entries_employee ON payroll_entries(employee_id);
    CREATE INDEX IF NOT EXISTS idx_deductions_employee ON deductions(employee_id);
  `);
}

export { Database };
