# API Documentation

**Generated:** 2026-01-27

## Classes

### GrantTracker

**File:** `src/tools/grants/grant-tracker.ts`

No description available

### CreditMemoService

**File:** `src/tools/invoicing/services/credit-memo.service.ts`

No description available

### InvoiceService

**File:** `src/tools/invoicing/services/invoice.service.ts`

No description available

### PaymentService

**File:** `src/tools/invoicing/services/payment.service.ts`

No description available

### RecurringInvoiceService

**File:** `src/tools/invoicing/services/recurring-invoice.service.ts`

No description available

### AuditService

**File:** `src/tools/shared/services/audit.service.ts`

No description available

### Money

**File:** `src/tools/shared/money.ts`

Sum an array of Money values

### DatabaseManager

**File:** `src/tools/shared/database.ts`

Initialize database connection and run migrations

**Methods:**

- `initialize()` - Initialize database connection and run migrations
- `getDb()` - Get the database instance
- `close()` - Close database connection
- `getCurrentVersion()` - Get current migration version
- `getAppliedMigrations()` - Get list of applied migrations
- `runMigration()` - Run a migration
- `backup()` - Execute within a transaction
   */
  transaction<T>(fn: () => T): T {
    const db = this.getDb();
    return db.transaction(fn)();
  }

  /**
   Backup database to a file
- `exec()` - Execute raw SQL
- `prepare()` - Prepare a statement

### BudgetLineService

**File:** `src/tools/budgeting/services/budget-line.service.ts`

No description available

### BudgetVersionService

**File:** `src/tools/budgeting/services/budget-version.service.ts`

No description available

### BudgetService

**File:** `src/tools/budgeting/services/budget.service.ts`

No description available

### VarianceAnalysisService

**File:** `src/tools/budgeting/services/variance-analysis.service.ts`

No description available

### CustomReportService

**File:** `src/tools/reporting/services/custom-report.service.ts`

No description available

### DashboardService

**File:** `src/tools/reporting/services/dashboard.service.ts`

No description available

### FinancialStatementService

**File:** `src/tools/reporting/services/financial-statement.service.ts`

No description available

### BankAccountService

**File:** `src/tools/banking/services/bank-account.service.ts`

No description available

### TransactionImportService

**File:** `src/tools/banking/services/transaction-import.service.ts`

No description available

### ReconciliationService

**File:** `src/tools/banking/services/reconciliation.service.ts`

No description available

### CashPositionService

**File:** `src/tools/banking/services/cash-position.service.ts`

No description available

### MileageService

**File:** `src/tools/expenses/services/mileage.service.ts`

No description available

### ExpensePolicyService

**File:** `src/tools/expenses/services/expense-policy.service.ts`

No description available

### ExpenseReportService

**File:** `src/tools/expenses/services/expense-report.service.ts`

No description available

### ExpenseCategoryService

**File:** `src/tools/expenses/services/expense-category.service.ts`

No description available

### ExpenseItemService

**File:** `src/tools/expenses/services/expense-item.service.ts`

No description available

### AccountService

**File:** `src/tools/accounts/services/account.service.ts`

No description available

### JournalEntryService

**File:** `src/tools/accounts/services/journal-entry.service.ts`

No description available

### BudgetManager

**File:** `src/tools/accounting/budget.ts`

Create a new budget

**Methods:**

- `createBudget()` - Create a new budget
- `createMonthlyBudgetTemplate()` - Create standard monthly budget template
- `recordActual()` - Record actual spending against a budget category
- `getBudget()` - Get budget by ID
- `getAllBudgets()` - Get all budgets
- `getActiveBudgets()` - Get active budgets for a date
- `activateBudget()` - Activate a budget
- `closeBudget()` - Close a budget
- `generateVarianceReport()` - Generate variance report
- `formatVarianceReport()` - Format variance report as text
- `calculateEndDate()` - Calculate end date based on period
- `recalculateTotals()` - Recalculate budget totals

### DoubleEntryEngine

**File:** `src/tools/accounting/double-entry-engine.ts`

Create a new journal entry (not posted)

**Methods:**

- `createEntry()` - Create a new journal entry (not posted)
- `postEntry()` - Post a journal entry (makes it permanent and updates account balances)
- `reverseEntry()` - Reverse a posted journal entry (creates a reversing entry)
- `getEntryById()` - Get journal entry by ID
- `getEntriesByDateRange()` - Get journal entries for a date range
- `getEntriesByAccount()` - Get journal entries for a specific account
- `validateEntry()` - Validate a journal entry
- `createSimpleEntry()` - Create a simple two-line entry (convenience method)
- `logAudit()` - Log to audit trail
- `mapRowToEntry()` - Map database row to JournalEntry object

### GeneralLedger

**File:** `src/tools/accounting/general-ledger.ts`

Generate trial balance as of a specific date

**Methods:**

- `getTrialBalance()` - Generate trial balance as of a specific date
- `getAccountBalance()` - Get account balance as of a specific date
- `getAccountLedger()` - Get detailed ledger for an account
- `getAllAccountsWithBalances()` - Get all accounts with balances
- `getAccountsByTypeWithBalances()` - Get accounts by type with balances
- `getTotalByAccountType()` - Get total balance for an account type
- `verifyAccountingEquation()` - Verify the accounting equation: Assets = Liabilities + Equity
- `getPostingSummary()` - Get posting summary for a date range

### MileageTracker

**File:** `src/tools/accounting/mileage-tracker.ts`

Log a new mileage entry

**Methods:**

- `logTrip()` - Log a new mileage entry
- `logQuickTrip()` - Quick log for common trips
- `getEntry()` - Get entry by ID
- `getAllEntries()` - Get all entries
- `getEntriesForPeriod()` - Get entries for a date range
- `getEntriesForYear()` - Get entries for a specific year
- `deleteEntry()` - Delete an entry
- `getMileageRate()` - Get IRS mileage rate for a year
- `calculateDeduction()` - Calculate deduction for miles
- `getSummary()` - Get summary for a period
- `generateAnnualReport()` - Generate annual report for tax filing
- `formatAnnualReport()` - Format report as text
- `exportToCSV()` - Export entries as CSV
- `formatPurpose()` - Format purpose enum to readable string

### TaxCalculator

**File:** `src/tools/accounting/tax-calculator.ts`

Calculate comprehensive tax estimate

**Methods:**

- `calculateTaxEstimate()` - Calculate comprehensive tax estimate
- `calculateSelfEmploymentTax()` - Calculate self-employment tax
- `calculateFederalIncomeTax()` - Calculate federal income tax using progressive brackets
- `calculateQBIDeduction()` - Calculate QBI (Qualified Business Income) deduction
- `getStandardDeduction()` - Get standard deduction for filing status
- `getMarginalRate()` - Get marginal tax rate
- `getTaxBrackets()` - Get tax brackets for filing status
- `calculateTotalDeductions()` - Calculate total deductions from Schedule C categories
- `getQuarterlyDueDates()` - Get quarterly estimated tax due dates
- `formatTaxEstimate()` - Format tax estimate as text report

### CashFlowForecaster

**File:** `src/tools/accounting/cash-flow-forecast.ts`

Add a scheduled cash flow item

**Methods:**

- `addScheduledItem()` - Add a scheduled cash flow item
- `addCommonRecurringExpenses()` - Add common recurring expenses
- `generateForecast()` - Generate cash flow forecast
- `analyzeRunway()` - Analyze cash runway
- `getScheduledItems()` - Get all scheduled items
- `removeScheduledItem()` - Remove a scheduled item
- `getItemsForDate()` - Get items scheduled for a specific date
- `isItemScheduledForDate()` - Check if item is scheduled for a specific date
- `isSameDay()` - Check if two dates are the same day
- `calculateSummary()` - Calculate summary statistics
- `calculateWeeklyTotals()` - Calculate weekly totals
- `calculateMonthlyTotals()` - Calculate monthly totals
- `formatForecastSummary()` - Format forecast as text report

### BankReconciliation

**File:** `src/tools/accounting/bank-reconciliation.ts`

Import bank statement transactions

**Methods:**

- `importBankTransactions()` - Import bank statement transactions
- `importLedgerRecords()` - Import ledger records for reconciliation
- `autoMatch()` - Auto-match transactions based on amount and date
- `manualMatch()` - Manually match a bank transaction to a ledger record
- `markBankTransactionUnmatched()` - Mark bank transaction as unmatched (bank error, etc.)
- `markLedgerRecordUnmatched()` - Mark ledger record as unmatched (outstanding check, etc.)
- `generateReconciliation()` - Generate reconciliation result
- `formatReconciliation()` - Format reconciliation as text report
- `reset()` - Clear all data for new reconciliation
- `getBankTransactions()` - Get all bank transactions
- `getLedgerRecords()` - Get all ledger records

### ExpenseTracker

**File:** `src/tools/accounting/expense.ts`

Add a new expense

**Methods:**

- `addExpense()` - Add a new expense
- `getExpense()` - Get expense by ID
- `updateExpense()` - Update an expense
- `deleteExpense()` - Delete an expense
- `getExpenses()` - Get all expenses with optional filters
- `getSummaryByCategory()` - Get summary by category for a date range
- `getTotal()` - Get total expenses for a date range
- `getTotalDeductible()` - Get total deductible amount for a date range
- `getExpensesMissingReceipts()` - Get expenses missing receipts
- `exportForTaxReporting()` - Export expenses for tax reporting

### ChartOfAccounts

**File:** `src/tools/accounting/chart-of-accounts.ts`

Create a new account

**Methods:**

- `createAccount()` - Create a new account
- `getAccountById()` - Get account by ID
- `getAccountByCode()` - Get account by code
- `getAllAccounts()` - Get all accounts
- `getAccountsByType()` - Get accounts by type
- `getChildAccounts()` - Get child accounts of a parent
- `getAccountWithBalance()` - Get account with its current balance
- `updateAccount()` - Update an account
- `deactivateAccount()` - Deactivate an account (soft delete)
- `getNormalBalance()` - Get the normal balance type for an account
- `getAccountTree()` - Get account hierarchy as a tree structure
- `initializeWithTemplate()` - Initialize chart of accounts with small business template
- `mapRowToAccount()` - Map database row to Account object

### Ledger

**File:** `src/tools/accounting/ledger.ts`

Add an account to the chart of accounts

**Methods:**

- `addAccount()` - Add an account to the chart of accounts
- `getAccount()` - Get an account by ID
- `getAccountsByType()` - Get all accounts of a specific type
- `createJournalEntry()` - Create and validate a journal entry
   Ensures debits equal credits (double-entry principle)
- `postJournalEntry()` - Post a journal entry to the ledger
- `getAccountBalance()` - Get account balance as of a specific date
- `getTrialBalance()` - Get trial balance - summary of all account balances
- `getIncomeStatement()` - Generate income statement for a period
- `getBalanceSheet()` - Generate balance sheet as of a date
- `getJournalEntries()` - Get all journal entries for a date range
- `getChartOfAccounts()` - Export chart of accounts

### FinancialStatements

**File:** `src/tools/accounting/financial-statements.ts`

Generate Income Statement (Profit & Loss)

**Methods:**

- `generateIncomeStatement()` - Generate Income Statement (Profit & Loss)
- `generateBalanceSheet()` - Generate Balance Sheet
- `generateCashFlowStatement()` - Generate Cash Flow Statement (Indirect Method)
- `formatIncomeStatement()` - Format Income Statement as text
- `formatBalanceSheet()` - Format Balance Sheet as text
- `getAccountsWithPeriodBalances()` - Get account balances for a specific period (activity during period)

### InvoiceManager

**File:** `src/tools/accounting/invoice.ts`

Create a new invoice

**Methods:**

- `createInvoice()` - Create a new invoice
- `getInvoice()` - Get invoice by ID
- `getInvoices()` - Get all invoices with optional filters
- `updateStatus()` - Update invoice status
- `getOverdueInvoices()` - Get overdue invoices
- `getTotalOutstanding()` - Get total outstanding amount

### GoogleAdsCsvParser

**File:** `src/tools/google-ads/services/csv-parser.service.ts`

No description available

### GoogleAdsService

**File:** `src/tools/google-ads/services/google-ads.service.ts`

No description available

### DeductionService

**File:** `src/tools/payroll/services/deduction.service.ts`

No description available

### PayrollService

**File:** `src/tools/payroll/services/payroll.service.ts`

No description available

### EmployeeService

**File:** `src/tools/payroll/services/employee.service.ts`

No description available

### AuthenticationError

**File:** `src/shared/errors.ts`

No description available

### AuthorizationError

**File:** `src/shared/errors.ts`

No description available

### ValidationError

**File:** `src/shared/errors.ts`

No description available

### NotFoundError

**File:** `src/shared/errors.ts`

No description available

### ConflictError

**File:** `src/shared/errors.ts`

No description available

### RateLimitError

**File:** `src/shared/errors.ts`

No description available

### BusinessError

**File:** `src/shared/errors.ts`

No description available

### FundingOpportunityError

**File:** `src/shared/errors/funding.ts`

Error thrown during eligibility checking operations

### EligibilityError

**File:** `src/shared/errors/funding.ts`

No description available

### GrantResearchError

**File:** `src/shared/errors/grant.ts`

Base error for all grant writing operations

### GrantWritingError

**File:** `src/shared/errors/grant.ts`

Error thrown during grant application operations

### GrantApplicationError

**File:** `src/shared/errors/grant.ts`

No description available

### BusinessPlanError

**File:** `src/shared/errors/business-plan.ts`

Error thrown during business plan section operations

### SectionError

**File:** `src/shared/errors/business-plan.ts`

No description available

### PlanReviewError

**File:** `src/shared/errors/review.ts`

No description available

### FinancialAnalysisError

**File:** `src/shared/errors/finance.ts`

Error thrown during budget operations

### BudgetError

**File:** `src/shared/errors/finance.ts`

Error thrown during forecasting operations

### ForecastingError

**File:** `src/shared/errors/finance.ts`

No description available

### FinanceBaseError

**File:** `src/shared/errors/base.ts`

No description available

### PresentationError

**File:** `src/shared/errors/presentation.ts`

Error thrown during slide generation operations

### SlideGenerationError

**File:** `src/shared/errors/presentation.ts`

No description available

### WorkflowEngine

**File:** `src/orchestration/workflow-engine.ts`

Register an agent executor

**Methods:**

- `registerAgent()` - Register an agent executor
- `executeWorkflow()` - Execute a workflow
- `validateWorkflow()` - Validate workflow definition
- `extractHandoffData()` - Extract handoff data from step result
- `extractNestedField()` - Extract nested field from object (supports array indexing and dot notation)

### AgentCoordinator

**File:** `src/orchestration/agent-coordinator.ts`

Register an agent

**Methods:**

- `registerAgent()` - Register an agent
- `getAgent()` - Get registered agent
- `getWorkflowEngine()` - Get workflow engine
- `executeAgent()` - Execute a single agent task (convenience method)
- `listAgents()` - List registered agents

### YodleeApiError

**File:** `src/document-ingestion/integrations/yodlee/yodlee.service.ts`

No description available

### YodleeService

**File:** `src/document-ingestion/integrations/yodlee/yodlee.service.ts`

No description available

### PlaidApiError

**File:** `src/document-ingestion/integrations/plaid/plaid.service.ts`

No description available

### PlaidService

**File:** `src/document-ingestion/integrations/plaid/plaid.service.ts`

No description available

### InvoiceParser

**File:** `src/document-ingestion/parsers/invoice.parser.ts`

No description available

### OfxParser

**File:** `src/document-ingestion/parsers/ofx-parser.ts`

No description available

### CsvBankStatementParser

**File:** `src/document-ingestion/parsers/csv-bank-statement.parser.ts`

No description available

### TaxDocumentParser

**File:** `src/document-ingestion/parsers/tax-document.parser.ts`

No description available

### PdfExtractionService

**File:** `src/document-ingestion/services/pdf-extraction.service.ts`

No description available

### DocumentValidator

**File:** `src/document-ingestion/services/document-validator.ts`

No description available

### BatchProcessor

**File:** `src/document-ingestion/services/batch-processor.ts`

No description available

### ReceiptOcrService

**File:** `src/document-ingestion/services/receipt-ocr.service.ts`

No description available

### RateLimitService

**File:** `src/security/rate-limit.service.ts`

No description available

### DataMaskingService

**File:** `src/security/data-masking.service.ts`

No description available

### EncryptionService

**File:** `src/security/encryption.service.ts`

No description available

### RbacService

**File:** `src/auth/rbac.service.ts`

No description available

### AuditService

**File:** `src/auth/services/audit.service.ts`

No description available

### MfaService

**File:** `src/auth/services/mfa.service.ts`

No description available

### AuthenticationService

**File:** `src/auth/services/authentication.service.ts`

No description available

### PasswordService

**File:** `src/auth/services/password.service.ts`

No description available

### GrantWritingAgent

**File:** `src/agents/grant-writing/grant-writing-agent.ts`

Check if this agent can handle the given task

**Methods:**

- `canHandle()` - Check if this agent can handle the given task
- `plan()` - Plan task execution
- `execute()` - Execute grant writing task
- `validate()` - Validate task result
- `extractGrantOpportunity()` - Extract grant opportunity from task context
- `extractRequirements()` - Extract requirements from task context
- `performGrantWriting()` - Perform grant writing
- `createNewProposal()` - Create new proposal
- `generateNarrative()` - Generate grant narrative
- `createBudget()` - Create grant budget
- `compileAttachments()` - Compile attachments
- `calculateQualityScore()` - Calculate quality score for proposal
- `generateRecommendations()` - Generate recommendations for improving proposal

### GrantResearchAgent

**File:** `src/agents/grant-research/grant-research-agent.ts`

Check if this agent can handle the given task

**Methods:**

- `canHandle()` - Check if this agent can handle the given task
- `plan()` - Plan task execution
- `execute()` - Execute grant research task
- `validate()` - Validate task result
- `extractSearchCriteria()` - Extract search criteria from task context
- `performResearch()` - Perform grant research
   
   This is a placeholder implementation. In a real system, this would:
   - Query grant databases
   - Search funding opportunity websites
   - Filter by eligibility criteria
   - Rank by relevance
   
   Respects MAX_RESEARCH_ITERATIONS to prevent excessive research loops.
- `simulateGrantSearch()` - Simulate grant search (placeholder)
   In real implementation, this would query actual grant databases
- `evaluateEligibility()` - Evaluate eligibility for a grant opportunity
- `rankOpportunities()` - Rank opportunities by relevance
- `calculateQualityScore()` - Calculate quality score for research result

### BusinessFinanceAgent

**File:** `src/agents/business-finance/business-finance-agent.ts`

Check if this agent can handle the given task

**Methods:**

- `canHandle()` - Check if this agent can handle the given task
- `plan()` - Plan task execution
- `execute()` - Execute finance analysis task
- `validate()` - Validate task result
- `performFinanceAnalysis()` - Perform finance analysis based on task type
- `performFinancialAnalysis()` - Perform financial analysis
- `createBudget()` - Create budget
- `createForecast()` - Create forecast
- `buildFinancialModel()` - Build financial model
- `analyzeCashFlow()` - Analyze cash flow
- `calculateQualityScore()` - Calculate quality score
- `generateRecommendations()` - Generate recommendations

### BusinessPlanAgent

**File:** `src/agents/business-plan/business-plan-agent.ts`

Check if this agent can handle the given task

**Methods:**

- `canHandle()` - Check if this agent can handle the given task
- `plan()` - Plan task execution
- `execute()` - Execute business plan task
- `validate()` - Validate task result
- `performPlanCreation()` - Perform plan creation
- `createNewPlan()` - Create new plan
- `createAllSections()` - Create all sections
- `writeSection()` - Write plan section
- `generateSectionContent()` - Generate section content
- `getSectionName()` - Get section name
- `createFinancialProjections()` - Create financial projections
- `performMarketAnalysis()` - Perform market analysis
- `calculateCompleteness()` - Calculate completeness
- `calculateQualityScore()` - Calculate quality score
- `generateRecommendations()` - Generate recommendations

### FundingAgent

**File:** `src/agents/funding/funding-agent.ts`

Check if this agent can handle the given task

**Methods:**

- `canHandle()` - Check if this agent can handle the given task
- `plan()` - Plan task execution
- `execute()` - Execute funding research task
- `validate()` - Validate task result
- `performFundingResearch()` - Perform funding research
- `extractSearchCriteria()` - Extract search criteria from task
- `searchFundingSources()` - Search funding sources
- `evaluateEligibility()` - Evaluate eligibility
- `rankOpportunities()` - Rank opportunities
- `compareFundingSources()` - Compare funding sources

### PlanReviewAgent

**File:** `src/agents/plan-review/plan-review-agent.ts`

Check if this agent can handle the given task

**Methods:**

- `canHandle()` - Check if this agent can handle the given task
- `plan()` - Plan task execution
- `execute()` - Execute plan review task
- `validate()` - Validate task result
- `performReview()` - Perform plan review based on task type
- `reviewBusinessPlan()` - Review business plan
- `reviewFinancialPlan()` - Review financial plan
- `reviewCombined()` - Review combined (business + financial) plan
- `assessCompleteness()` - Assess plan completeness
- `reviewFinancialProjections()` - Review financial projections
- `reviewMarketAnalysis()` - Review market analysis
- `reviewSectionQuality()` - Review section quality
- `checkCompliance()` - Check compliance
- `calculateAccuracy()` - Calculate accuracy score
- `checkConsistency()` - Check consistency
- `assessDataQuality()` - Assess data quality for financial analysis
- `reviewCalculations()` - Review calculations
- `reviewAssumptions()` - Review assumptions
- `checkFinancialConsistency()` - Check financial consistency

### PresentationAgent

**File:** `src/agents/presentation/presentation-agent.ts`

Check if this agent can handle the given task

**Methods:**

- `canHandle()` - Check if this agent can handle the given task
- `plan()` - Plan task execution
- `execute()` - Execute presentation task
- `validate()` - Validate task result
- `performPresentationCreation()` - Perform presentation creation
- `createNewPresentation()` - Create new presentation
- `createAllSlides()` - Create all slides
- `generateSlide()` - Generate slide
- `generateSlideContent()` - Generate slide content
- `getSlideTitle()` - Get slide title
- `calculateQualityScore()` - Calculate quality score
- `generateRecommendations()` - Generate recommendations

## Interfaces

### Deadline

**File:** `src/tools/grants/grant-tracker.ts`

No description available

### FundingApplication

**File:** `src/tools/grants/grant-tracker.ts`

No description available

### CreditMemo

**File:** `src/tools/invoicing/interfaces/payment.interface.ts`

No description available

### CreateCreditMemoRequest

**File:** `src/tools/invoicing/interfaces/payment.interface.ts`

No description available

### Payment

**File:** `src/tools/invoicing/interfaces/payment.interface.ts`

No description available

### CreatePaymentRequest

**File:** `src/tools/invoicing/interfaces/payment.interface.ts`

No description available

### PaymentApplication

**File:** `src/tools/invoicing/interfaces/payment.interface.ts`

No description available

### ApplyPaymentRequest

**File:** `src/tools/invoicing/interfaces/payment.interface.ts`

No description available

### InvoiceLine

**File:** `src/tools/invoicing/interfaces/invoice-line.interface.ts`

No description available

### CreateInvoiceLineRequest

**File:** `src/tools/invoicing/interfaces/invoice-line.interface.ts`

No description available

### UpdateInvoiceLineRequest

**File:** `src/tools/invoicing/interfaces/invoice-line.interface.ts`

No description available

### Invoice

**File:** `src/tools/invoicing/interfaces/invoice.interface.ts`

No description available

### CreateInvoiceRequest

**File:** `src/tools/invoicing/interfaces/invoice.interface.ts`

No description available

### UpdateInvoiceRequest

**File:** `src/tools/invoicing/interfaces/invoice.interface.ts`

No description available

### InvoiceSummary

**File:** `src/tools/invoicing/interfaces/invoice.interface.ts`

No description available

### RecurringInvoice

**File:** `src/tools/invoicing/interfaces/recurring-invoice.interface.ts`

No description available

### CreateRecurringInvoiceRequest

**File:** `src/tools/invoicing/interfaces/recurring-invoice.interface.ts`

No description available

### UpdateRecurringInvoiceRequest

**File:** `src/tools/invoicing/interfaces/recurring-invoice.interface.ts`

No description available

### AuditLog

**File:** `src/tools/shared/services/audit.service.ts`

No description available

### CreateAuditLogRequest

**File:** `src/tools/shared/services/audit.service.ts`

No description available

### MoneyJSON

**File:** `src/tools/shared/money.ts`

Immutable Money class for precise financial calculations.
 All arithmetic operations return new Money instances.

### DatabaseConfig

**File:** `src/tools/shared/database.ts`

No description available

### MigrationInfo

**File:** `src/tools/shared/database.ts`

Database connection manager with migration support

### Budget

**File:** `src/tools/budgeting/interfaces/budget.interface.ts`

No description available

### CreateBudgetRequest

**File:** `src/tools/budgeting/interfaces/budget.interface.ts`

No description available

### UpdateBudgetRequest

**File:** `src/tools/budgeting/interfaces/budget.interface.ts`

No description available

### BudgetSummary

**File:** `src/tools/budgeting/interfaces/budget.interface.ts`

No description available

### BudgetVersion

**File:** `src/tools/budgeting/interfaces/budget-version.interface.ts`

No description available

### CreateBudgetVersionRequest

**File:** `src/tools/budgeting/interfaces/budget-version.interface.ts`

No description available

### BudgetVersionComparison

**File:** `src/tools/budgeting/interfaces/budget-version.interface.ts`

No description available

### BudgetLineChange

**File:** `src/tools/budgeting/interfaces/budget-version.interface.ts`

No description available

### BudgetLine

**File:** `src/tools/budgeting/interfaces/budget-line.interface.ts`

No description available

### CreateBudgetLineRequest

**File:** `src/tools/budgeting/interfaces/budget-line.interface.ts`

No description available

### UpdateBudgetLineRequest

**File:** `src/tools/budgeting/interfaces/budget-line.interface.ts`

No description available

### MonthlyAmounts

**File:** `src/tools/budgeting/interfaces/budget-line.interface.ts`

No description available

### VarianceAnalysis

**File:** `src/tools/budgeting/interfaces/variance-analysis.interface.ts`

No description available

### VarianceAnalysisRequest

**File:** `src/tools/budgeting/interfaces/variance-analysis.interface.ts`

No description available

### VarianceReport

**File:** `src/tools/budgeting/interfaces/variance-analysis.interface.ts`

No description available

### AccountVariance

**File:** `src/tools/budgeting/interfaces/variance-analysis.interface.ts`

No description available

### DepartmentVariance

**File:** `src/tools/budgeting/interfaces/variance-analysis.interface.ts`

No description available

### MonthlyVariance

**File:** `src/tools/budgeting/interfaces/variance-analysis.interface.ts`

No description available

### VarianceAlert

**File:** `src/tools/budgeting/interfaces/variance-analysis.interface.ts`

No description available

### BalanceSheet

**File:** `src/tools/reporting/interfaces/financial-statement.interface.ts`

No description available

### BalanceSheetSection

**File:** `src/tools/reporting/interfaces/financial-statement.interface.ts`

No description available

### IncomeStatement

**File:** `src/tools/reporting/interfaces/financial-statement.interface.ts`

No description available

### CashFlowStatement

**File:** `src/tools/reporting/interfaces/financial-statement.interface.ts`

No description available

### FinancialStatementRequest

**File:** `src/tools/reporting/interfaces/financial-statement.interface.ts`

No description available

### ComparativePeriod

**File:** `src/tools/reporting/interfaces/financial-statement.interface.ts`

No description available

### CustomReport

**File:** `src/tools/reporting/interfaces/custom-report.interface.ts`

No description available

### ReportColumn

**File:** `src/tools/reporting/interfaces/custom-report.interface.ts`

No description available

### ReportFilter

**File:** `src/tools/reporting/interfaces/custom-report.interface.ts`

No description available

### CreateCustomReportRequest

**File:** `src/tools/reporting/interfaces/custom-report.interface.ts`

No description available

### ReportExecutionResult

**File:** `src/tools/reporting/interfaces/custom-report.interface.ts`

No description available

### ScheduledReport

**File:** `src/tools/reporting/interfaces/custom-report.interface.ts`

No description available

### DashboardWidget

**File:** `src/tools/reporting/interfaces/dashboard.interface.ts`

No description available

### KPIValue

**File:** `src/tools/reporting/interfaces/dashboard.interface.ts`

No description available

### DashboardSummary

**File:** `src/tools/reporting/interfaces/dashboard.interface.ts`

No description available

### ActivityItem

**File:** `src/tools/reporting/interfaces/dashboard.interface.ts`

No description available

### AlertItem

**File:** `src/tools/reporting/interfaces/dashboard.interface.ts`

No description available

### ChartData

**File:** `src/tools/reporting/interfaces/dashboard.interface.ts`

No description available

### UpdateDashboardRequest

**File:** `src/tools/reporting/interfaces/dashboard.interface.ts`

No description available

### BankTransaction

**File:** `src/tools/banking/interfaces/transaction.interface.ts`

No description available

### CreateBankTransactionRequest

**File:** `src/tools/banking/interfaces/transaction.interface.ts`

No description available

### ImportResult

**File:** `src/tools/banking/interfaces/transaction.interface.ts`

No description available

### ColumnMapping

**File:** `src/tools/banking/interfaces/transaction.interface.ts`

No description available

### DuplicateTransaction

**File:** `src/tools/banking/interfaces/transaction.interface.ts`

No description available

### TransactionFilter

**File:** `src/tools/banking/interfaces/transaction.interface.ts`

No description available

### CashPosition

**File:** `src/tools/banking/interfaces/cash-position.interface.ts`

No description available

### CashAccountSummary

**File:** `src/tools/banking/interfaces/cash-position.interface.ts`

No description available

### CashFlowForecast

**File:** `src/tools/banking/interfaces/cash-position.interface.ts`

No description available

### DailyCashFlow

**File:** `src/tools/banking/interfaces/cash-position.interface.ts`

No description available

### CashPositionHistory

**File:** `src/tools/banking/interfaces/cash-position.interface.ts`

No description available

### Reconciliation

**File:** `src/tools/banking/interfaces/reconciliation.interface.ts`

No description available

### ReconciliationItem

**File:** `src/tools/banking/interfaces/reconciliation.interface.ts`

No description available

### CreateReconciliationRequest

**File:** `src/tools/banking/interfaces/reconciliation.interface.ts`

No description available

### ReconciliationReport

**File:** `src/tools/banking/interfaces/reconciliation.interface.ts`

No description available

### UnreconciledItem

**File:** `src/tools/banking/interfaces/reconciliation.interface.ts`

No description available

### BankAccount

**File:** `src/tools/banking/interfaces/bank-account.interface.ts`

No description available

### CreateBankAccountRequest

**File:** `src/tools/banking/interfaces/bank-account.interface.ts`

No description available

### UpdateBankAccountRequest

**File:** `src/tools/banking/interfaces/bank-account.interface.ts`

No description available

### BankAccountConnectionResult

**File:** `src/tools/banking/interfaces/bank-account.interface.ts`

No description available

### SyncResult

**File:** `src/tools/banking/interfaces/bank-account.interface.ts`

No description available

### ExpenseReport

**File:** `src/tools/expenses/interfaces/expense-report.interface.ts`

No description available

### CreateExpenseReportRequest

**File:** `src/tools/expenses/interfaces/expense-report.interface.ts`

No description available

### UpdateExpenseReportRequest

**File:** `src/tools/expenses/interfaces/expense-report.interface.ts`

No description available

### ExpenseReportSummary

**File:** `src/tools/expenses/interfaces/expense-report.interface.ts`

No description available

### ExpenseCategory

**File:** `src/tools/expenses/interfaces/expense-category.interface.ts`

No description available

### CreateExpenseCategoryRequest

**File:** `src/tools/expenses/interfaces/expense-category.interface.ts`

No description available

### UpdateExpenseCategoryRequest

**File:** `src/tools/expenses/interfaces/expense-category.interface.ts`

No description available

### ExpensePolicy

**File:** `src/tools/expenses/interfaces/expense-policy.interface.ts`

No description available

### PolicyRule

**File:** `src/tools/expenses/interfaces/expense-policy.interface.ts`

No description available

### PolicyCondition

**File:** `src/tools/expenses/interfaces/expense-policy.interface.ts`

No description available

### PolicyAction

**File:** `src/tools/expenses/interfaces/expense-policy.interface.ts`

No description available

### PolicyValidationResult

**File:** `src/tools/expenses/interfaces/expense-policy.interface.ts`

No description available

### PolicyViolation

**File:** `src/tools/expenses/interfaces/expense-policy.interface.ts`

No description available

### PolicyWarning

**File:** `src/tools/expenses/interfaces/expense-policy.interface.ts`

No description available

### CreateExpensePolicyRequest

**File:** `src/tools/expenses/interfaces/expense-policy.interface.ts`

No description available

### UpdateExpensePolicyRequest

**File:** `src/tools/expenses/interfaces/expense-policy.interface.ts`

No description available

### MileageRecord

**File:** `src/tools/expenses/interfaces/mileage.interface.ts`

No description available

### CreateMileageRecordRequest

**File:** `src/tools/expenses/interfaces/mileage.interface.ts`

No description available

### UpdateMileageRecordRequest

**File:** `src/tools/expenses/interfaces/mileage.interface.ts`

No description available

### MileageSummary

**File:** `src/tools/expenses/interfaces/mileage.interface.ts`

No description available

### ExpenseItem

**File:** `src/tools/expenses/interfaces/expense-item.interface.ts`

No description available

### CreateExpenseItemRequest

**File:** `src/tools/expenses/interfaces/expense-item.interface.ts`

No description available

### UpdateExpenseItemRequest

**File:** `src/tools/expenses/interfaces/expense-item.interface.ts`

No description available

### ReceiptData

**File:** `src/tools/expenses/interfaces/expense-item.interface.ts`

No description available

### ReceiptLineItem

**File:** `src/tools/expenses/interfaces/expense-item.interface.ts`

No description available

### JournalEntryLine

**File:** `src/tools/accounts/interfaces/journal-entry.interface.ts`

No description available

### JournalEntry

**File:** `src/tools/accounts/interfaces/journal-entry.interface.ts`

No description available

### CreateJournalEntryRequest

**File:** `src/tools/accounts/interfaces/journal-entry.interface.ts`

No description available

### CreateJournalEntryLineRequest

**File:** `src/tools/accounts/interfaces/journal-entry.interface.ts`

No description available

### UpdateJournalEntryRequest

**File:** `src/tools/accounts/interfaces/journal-entry.interface.ts`

No description available

### RecurringEntryPattern

**File:** `src/tools/accounts/interfaces/journal-entry.interface.ts`

No description available

### JournalEntryFilter

**File:** `src/tools/accounts/interfaces/journal-entry.interface.ts`

No description available

### JournalEntrySummary

**File:** `src/tools/accounts/interfaces/journal-entry.interface.ts`

No description available

### Account

**File:** `src/tools/accounts/interfaces/account.interface.ts`

No description available

### AccountBalance

**File:** `src/tools/accounts/interfaces/account.interface.ts`

No description available

### AccountHierarchy

**File:** `src/tools/accounts/interfaces/account.interface.ts`

No description available

### AccountTemplate

**File:** `src/tools/accounts/interfaces/account.interface.ts`

No description available

### CreateAccountRequest

**File:** `src/tools/accounts/interfaces/account.interface.ts`

No description available

### UpdateAccountRequest

**File:** `src/tools/accounts/interfaces/account.interface.ts`

No description available

### AccountBalanceHistory

**File:** `src/tools/accounts/interfaces/account.interface.ts`

No description available

### TrialBalance

**File:** `src/tools/accounts/interfaces/account.interface.ts`

No description available

### BudgetCategory

**File:** `src/tools/accounting/budget.ts`

Budget line item

### BudgetLineItem

**File:** `src/tools/accounting/budget.ts`

Complete budget

### Budget

**File:** `src/tools/accounting/budget.ts`

Budget variance analysis

### VarianceReport

**File:** `src/tools/accounting/budget.ts`

Budget Manager for creating and tracking budgets

### JournalEntry

**File:** `src/tools/accounting/double-entry-engine.ts`

No description available

### JournalLine

**File:** `src/tools/accounting/double-entry-engine.ts`

No description available

### JournalEntryInput

**File:** `src/tools/accounting/double-entry-engine.ts`

No description available

### JournalLineInput

**File:** `src/tools/accounting/double-entry-engine.ts`

Double-Entry Accounting Engine
 
 Manages journal entries with strict double-entry validation.
 All entries must balance (total debits = total credits).

### TrialBalanceRow

**File:** `src/tools/accounting/general-ledger.ts`

No description available

### TrialBalance

**File:** `src/tools/accounting/general-ledger.ts`

No description available

### LedgerEntry

**File:** `src/tools/accounting/general-ledger.ts`

No description available

### AccountLedger

**File:** `src/tools/accounting/general-ledger.ts`

General Ledger Manager
 
 Provides views into the accounting data including trial balance,
 account ledgers, and balance summaries.

### MileageEntry

**File:** `src/tools/accounting/mileage-tracker.ts`

Mileage summary for a period

### MileageSummary

**File:** `src/tools/accounting/mileage-tracker.ts`

Annual mileage report for tax filing

### AnnualMileageReport

**File:** `src/tools/accounting/mileage-tracker.ts`

Mileage Tracker for business vehicle use

### TaxEstimate

**File:** `src/tools/accounting/tax-calculator.ts`

Deduction categories for Schedule C

### BusinessDeductions

**File:** `src/tools/accounting/tax-calculator.ts`

QBI (Qualified Business Income) deduction result

### QBIDeduction

**File:** `src/tools/accounting/tax-calculator.ts`

Tax Calculator for self-employed individuals

### ScheduledCashFlow

**File:** `src/tools/accounting/cash-flow-forecast.ts`

Daily cash position

### DailyCashPosition

**File:** `src/tools/accounting/cash-flow-forecast.ts`

Cash flow forecast summary

### CashFlowForecast

**File:** `src/tools/accounting/cash-flow-forecast.ts`

Cash runway analysis

### RunwayAnalysis

**File:** `src/tools/accounting/cash-flow-forecast.ts`

Cash Flow Forecaster

### BankTransaction

**File:** `src/tools/accounting/bank-reconciliation.ts`

Internal ledger record for reconciliation

### LedgerRecord

**File:** `src/tools/accounting/bank-reconciliation.ts`

Reconciliation result

### ReconciliationResult

**File:** `src/tools/accounting/bank-reconciliation.ts`

Bank Reconciliation Manager

### Expense

**File:** `src/tools/accounting/expense.ts`

Expense category configuration with tax rules

### ExpenseCategoryConfig

**File:** `src/tools/accounting/expense.ts`

Standard expense category configurations

### ExpenseSummary

**File:** `src/tools/accounting/expense.ts`

Expense tracker for managing business expenses

### Account

**File:** `src/tools/accounting/chart-of-accounts.ts`

No description available

### AccountBalance

**File:** `src/tools/accounting/chart-of-accounts.ts`

No description available

### AccountWithBalance

**File:** `src/tools/accounting/chart-of-accounts.ts`

No description available

### CreateAccountInput

**File:** `src/tools/accounting/chart-of-accounts.ts`

No description available

### UpdateAccountInput

**File:** `src/tools/accounting/chart-of-accounts.ts`

Chart of Accounts Manager
 
 Handles all account-related operations including creation, retrieval,
 hierarchy management, and balance tracking.

### Account

**File:** `src/tools/accounting/ledger.ts`

Individual entry in a journal entry (debit or credit)

### LedgerEntry

**File:** `src/tools/accounting/ledger.ts`

Complete journal entry with balanced debits and credits

### JournalEntry

**File:** `src/tools/accounting/ledger.ts`

Transaction summary for reporting

### TransactionSummary

**File:** `src/tools/accounting/ledger.ts`

Double-entry ledger for tracking financial transactions

### IncomeStatementSection

**File:** `src/tools/accounting/financial-statements.ts`

No description available

### IncomeStatement

**File:** `src/tools/accounting/financial-statements.ts`

No description available

### BalanceSheetSection

**File:** `src/tools/accounting/financial-statements.ts`

No description available

### BalanceSheet

**File:** `src/tools/accounting/financial-statements.ts`

No description available

### CashFlowSection

**File:** `src/tools/accounting/financial-statements.ts`

No description available

### CashFlowStatement

**File:** `src/tools/accounting/financial-statements.ts`

Financial Statements Generator
 
 Generates standard financial statements from the general ledger data.

### InvoiceLineItem

**File:** `src/tools/accounting/invoice.ts`

Invoice recipient details

### InvoiceRecipient

**File:** `src/tools/accounting/invoice.ts`

Complete invoice

### Invoice

**File:** `src/tools/accounting/invoice.ts`

Invoice calculation results

### InvoiceTotals

**File:** `src/tools/accounting/invoice.ts`

Calculate line item totals and invoice totals

### GoogleAdsCampaign

**File:** `src/tools/google-ads/interfaces/index.ts`

No description available

### GoogleAdsAdGroup

**File:** `src/tools/google-ads/interfaces/index.ts`

No description available

### GoogleAdsKeyword

**File:** `src/tools/google-ads/interfaces/index.ts`

No description available

### GoogleAdsSearchTerm

**File:** `src/tools/google-ads/interfaces/index.ts`

No description available

### GoogleAdsGeographic

**File:** `src/tools/google-ads/interfaces/index.ts`

No description available

### GoogleAdsHourlyPerformance

**File:** `src/tools/google-ads/interfaces/index.ts`

No description available

### GoogleAdsDevicePerformance

**File:** `src/tools/google-ads/interfaces/index.ts`

No description available

### CreateCampaignRequest

**File:** `src/tools/google-ads/interfaces/index.ts`

No description available

### CampaignMetricsFilter

**File:** `src/tools/google-ads/interfaces/index.ts`

No description available

### CampaignPerformanceSummary

**File:** `src/tools/google-ads/interfaces/index.ts`

No description available

### GoogleAdsInsight

**File:** `src/tools/google-ads/interfaces/index.ts`

No description available

### GoogleAdsRecommendation

**File:** `src/tools/google-ads/interfaces/index.ts`

No description available

### GoogleAdsCsvRow

**File:** `src/tools/google-ads/interfaces/index.ts`

No description available

### GoogleAdsImportResult

**File:** `src/tools/google-ads/interfaces/index.ts`

No description available

### GoogleAdsCsvParserOptions

**File:** `src/tools/google-ads/services/csv-parser.service.ts`

No description available

### GoogleAdsCsvParseResult

**File:** `src/tools/google-ads/services/csv-parser.service.ts`

No description available

### Deduction

**File:** `src/tools/payroll/interfaces/deduction.interface.ts`

No description available

### CreateDeductionRequest

**File:** `src/tools/payroll/interfaces/deduction.interface.ts`

No description available

### UpdateDeductionRequest

**File:** `src/tools/payroll/interfaces/deduction.interface.ts`

No description available

### TaxWithholding

**File:** `src/tools/payroll/interfaces/deduction.interface.ts`

No description available

### UpdateTaxWithholdingRequest

**File:** `src/tools/payroll/interfaces/deduction.interface.ts`

No description available

### Employee

**File:** `src/tools/payroll/interfaces/employee.interface.ts`

No description available

### CreateEmployeeRequest

**File:** `src/tools/payroll/interfaces/employee.interface.ts`

No description available

### UpdateEmployeeRequest

**File:** `src/tools/payroll/interfaces/employee.interface.ts`

No description available

### PayrollRun

**File:** `src/tools/payroll/interfaces/payroll-run.interface.ts`

No description available

### CreatePayrollRunRequest

**File:** `src/tools/payroll/interfaces/payroll-run.interface.ts`

No description available

### PayrollEntry

**File:** `src/tools/payroll/interfaces/payroll-run.interface.ts`

No description available

### CreatePayrollEntryRequest

**File:** `src/tools/payroll/interfaces/payroll-run.interface.ts`

No description available

### PayrollSummary

**File:** `src/tools/payroll/interfaces/payroll-run.interface.ts`

No description available

### GrantApplicationWorkflowResult

**File:** `src/workflows/grant-application-workflow.ts`

Execute Grant Application Workflow

### FundingResearchWorkflowResult

**File:** `src/workflows/funding-research-workflow.ts`

Execute Funding Research Workflow

### BusinessPlanningWorkflowResult

**File:** `src/workflows/business-planning-workflow.ts`

Execute Business Planning Workflow

### FinanceTaskContext

**File:** `src/shared/types/index.ts`

Additional metadata for finance tasks

### FinanceTask

**File:** `src/shared/types/index.ts`

Optional metadata for the task

### FinanceAgentContext

**File:** `src/shared/types/index.ts`

Agent identifier for learning system

### ServiceResult

**File:** `src/shared/interfaces.ts`

No description available

### WorkflowStep

**File:** `src/orchestration/workflow-engine.ts`

Workflow definition

### WorkflowDefinition

**File:** `src/orchestration/workflow-engine.ts`

Workflow execution result

### WorkflowResult

**File:** `src/orchestration/workflow-engine.ts`

Step execution result

### StepResult

**File:** `src/orchestration/workflow-engine.ts`

Agent executor interface

### AgentExecutor

**File:** `src/orchestration/workflow-engine.ts`

Workflow Engine
 
 Executes workflows by coordinating multiple agents

### YodleeConfig

**File:** `src/document-ingestion/integrations/yodlee/yodlee.service.ts`

No description available

### YodleeAccessToken

**File:** `src/document-ingestion/integrations/yodlee/yodlee.service.ts`

No description available

### YodleeAccount

**File:** `src/document-ingestion/integrations/yodlee/yodlee.service.ts`

No description available

### YodleeTransaction

**File:** `src/document-ingestion/integrations/yodlee/yodlee.service.ts`

No description available

### YodleeInstitution

**File:** `src/document-ingestion/integrations/yodlee/yodlee.service.ts`

No description available

### YodleeLinkSession

**File:** `src/document-ingestion/integrations/yodlee/yodlee.service.ts`

No description available

### PlaidConfig

**File:** `src/document-ingestion/integrations/plaid/plaid.service.ts`

No description available

### PlaidLinkToken

**File:** `src/document-ingestion/integrations/plaid/plaid.service.ts`

No description available

### PlaidAccessToken

**File:** `src/document-ingestion/integrations/plaid/plaid.service.ts`

No description available

### PlaidAccount

**File:** `src/document-ingestion/integrations/plaid/plaid.service.ts`

No description available

### PlaidTransaction

**File:** `src/document-ingestion/integrations/plaid/plaid.service.ts`

No description available

### PlaidInstitution

**File:** `src/document-ingestion/integrations/plaid/plaid.service.ts`

No description available

### InvoiceData

**File:** `src/document-ingestion/parsers/invoice.parser.ts`

No description available

### VendorInfo

**File:** `src/document-ingestion/parsers/invoice.parser.ts`

No description available

### CustomerInfo

**File:** `src/document-ingestion/parsers/invoice.parser.ts`

No description available

### InvoiceLineItem

**File:** `src/document-ingestion/parsers/invoice.parser.ts`

No description available

### InvoiceParsingResult

**File:** `src/document-ingestion/parsers/invoice.parser.ts`

No description available

### OfxHeader

**File:** `src/document-ingestion/parsers/ofx-parser.ts`

No description available

### OfxTransaction

**File:** `src/document-ingestion/parsers/ofx-parser.ts`

No description available

### OfxStatementResponse

**File:** `src/document-ingestion/parsers/ofx-parser.ts`

No description available

### OfxParsingResult

**File:** `src/document-ingestion/parsers/ofx-parser.ts`

No description available

### CsvColumnMapping

**File:** `src/document-ingestion/parsers/csv-bank-statement.parser.ts`

No description available

### CsvParseOptions

**File:** `src/document-ingestion/parsers/csv-bank-statement.parser.ts`

No description available

### BankTransaction

**File:** `src/document-ingestion/parsers/csv-bank-statement.parser.ts`

No description available

### CsvParsingResult

**File:** `src/document-ingestion/parsers/csv-bank-statement.parser.ts`

No description available

### TaxDocument

**File:** `src/document-ingestion/parsers/tax-document.parser.ts`

No description available

### PayerInfo

**File:** `src/document-ingestion/parsers/tax-document.parser.ts`

No description available

### RecipientInfo

**File:** `src/document-ingestion/parsers/tax-document.parser.ts`

No description available

### TaxAmounts

**File:** `src/document-ingestion/parsers/tax-document.parser.ts`

No description available

### TaxBoxValues

**File:** `src/document-ingestion/parsers/tax-document.parser.ts`

No description available

### TaxDocumentParsingResult

**File:** `src/document-ingestion/parsers/tax-document.parser.ts`

No description available

### ExtractionOptions

**File:** `src/document-ingestion/services/pdf-extraction.service.ts`

No description available

### ExtractedPage

**File:** `src/document-ingestion/services/pdf-extraction.service.ts`

No description available

### TableData

**File:** `src/document-ingestion/services/pdf-extraction.service.ts`

No description available

### ImageData

**File:** `src/document-ingestion/services/pdf-extraction.service.ts`

No description available

### ExtractionResult

**File:** `src/document-ingestion/services/pdf-extraction.service.ts`

No description available

### TextPosition

**File:** `src/document-ingestion/services/pdf-extraction.service.ts`

No description available

### DocumentValidationResult

**File:** `src/document-ingestion/services/document-validator.ts`

No description available

### ValidationCheck

**File:** `src/document-ingestion/services/document-validator.ts`

No description available

### DocumentTypeConfidence

**File:** `src/document-ingestion/services/document-validator.ts`

No description available

### BatchProcessingConfig

**File:** `src/document-ingestion/services/batch-processor.ts`

No description available

### BatchItem

**File:** `src/document-ingestion/services/batch-processor.ts`

No description available

### BatchProgress

**File:** `src/document-ingestion/services/batch-processor.ts`

No description available

### ProcessingResult

**File:** `src/document-ingestion/services/batch-processor.ts`

No description available

### ReceiptData

**File:** `src/document-ingestion/services/receipt-ocr.service.ts`

No description available

### ReceiptItem

**File:** `src/document-ingestion/services/receipt-ocr.service.ts`

No description available

### OcrResult

**File:** `src/document-ingestion/services/receipt-ocr.service.ts`

No description available

### RateLimitConfig

**File:** `src/security/rate-limit.service.ts`

No description available

### RateLimitInfo

**File:** `src/security/rate-limit.service.ts`

No description available

### DataMaskingOptions

**File:** `src/security/data-masking.service.ts`

No description available

### PiiPatterns

**File:** `src/security/data-masking.service.ts`

No description available

### EncryptionConfig

**File:** `src/security/encryption.service.ts`

No description available

### EncryptedData

**File:** `src/security/encryption.service.ts`

No description available

### EncryptionResult

**File:** `src/security/encryption.service.ts`

No description available

### DecryptionResult

**File:** `src/security/encryption.service.ts`

No description available

### IMfaService

**File:** `src/auth/interfaces/mfa.interface.ts`

No description available

### TokenPayload

**File:** `src/auth/interfaces/auth.interface.ts`

No description available

### RefreshTokenPayload

**File:** `src/auth/interfaces/auth.interface.ts`

No description available

### AuthenticationResult

**File:** `src/auth/interfaces/auth.interface.ts`

No description available

### User

**File:** `src/auth/interfaces/auth.interface.ts`

No description available

### LoginCredentials

**File:** `src/auth/interfaces/auth.interface.ts`

No description available

### RegisterRequest

**File:** `src/auth/interfaces/auth.interface.ts`

No description available

### PasswordResetRequest

**File:** `src/auth/interfaces/auth.interface.ts`

No description available

### PasswordResetConfirm

**File:** `src/auth/interfaces/auth.interface.ts`

No description available

### ChangePasswordRequest

**File:** `src/auth/interfaces/auth.interface.ts`

No description available

### MfaVerifyRequest

**File:** `src/auth/interfaces/auth.interface.ts`

No description available

### MfaSetupResponse

**File:** `src/auth/interfaces/auth.interface.ts`

No description available

### SessionInfo

**File:** `src/auth/interfaces/auth.interface.ts`

No description available

### AuthConfig

**File:** `src/auth/interfaces/auth.interface.ts`

No description available

### IPasswordService

**File:** `src/auth/interfaces/password.interface.ts`

No description available

### RbacConfig

**File:** `src/auth/rbac.service.ts`

No description available

### AuditLogEntry

**File:** `src/auth/services/audit.service.ts`

No description available

### AuthAuditEvent

**File:** `src/auth/services/audit.service.ts`

No description available

### AuditServiceConfig

**File:** `src/auth/services/audit.service.ts`

No description available

### MfaConfig

**File:** `src/auth/services/mfa.service.ts`

No description available

### MfaSetupResult

**File:** `src/auth/services/mfa.service.ts`

No description available

### MfaVerificationResult

**File:** `src/auth/services/mfa.service.ts`

No description available

### PasswordHash

**File:** `src/auth/services/password.service.ts`

No description available

### AuthenticatedRequest

**File:** `src/auth/middleware/auth.middleware.ts`

No description available

### IUserRepository

**File:** `src/auth/repositories/user.repository.ts`

No description available

### GrantProposal

**File:** `src/agents/grant-writing/grant-writing-agent.ts`

Grant budget structure

### GrantBudget

**File:** `src/agents/grant-writing/grant-writing-agent.ts`

Budget category

### BudgetCategory

**File:** `src/agents/grant-writing/grant-writing-agent.ts`

Proposal attachment

### ProposalAttachment

**File:** `src/agents/grant-writing/grant-writing-agent.ts`

Grant writing result

### GrantWritingResult

**File:** `src/agents/grant-writing/grant-writing-agent.ts`

Grant Writing Agent
 
 Capabilities:
 - proposal-writing: Draft complete grant proposals
 - narrative-generation: Write compelling grant narratives
 - budget-creation: Create detailed grant budgets
 - application-compilation: Compile all application materials

### GrantOpportunity

**File:** `src/agents/grant-research/grant-research-agent.ts`

Grant research result

### GrantResearchResult

**File:** `src/agents/grant-research/grant-research-agent.ts`

Grant Research Agent
 
 Capabilities:
 - grant-discovery: Find grant opportunities
 - eligibility-evaluation: Evaluate eligibility criteria
 - deadline-tracking: Track application deadlines
 - opportunity-ranking: Rank opportunities by relevance

### FinancialAnalysis

**File:** `src/agents/business-finance/business-finance-agent.ts`

Budget structure

### Budget

**File:** `src/agents/business-finance/business-finance-agent.ts`

Budget category

### BudgetCategory

**File:** `src/agents/business-finance/business-finance-agent.ts`

Budget variance

### BudgetVariance

**File:** `src/agents/business-finance/business-finance-agent.ts`

Financial forecast

### FinancialForecast

**File:** `src/agents/business-finance/business-finance-agent.ts`

Forecast projection

### ForecastProjection

**File:** `src/agents/business-finance/business-finance-agent.ts`

Financial model

### FinancialModel

**File:** `src/agents/business-finance/business-finance-agent.ts`

Model scenario

### ModelScenario

**File:** `src/agents/business-finance/business-finance-agent.ts`

Cash flow analysis

### CashFlowAnalysis

**File:** `src/agents/business-finance/business-finance-agent.ts`

Finance analysis result

### FinanceAnalysisResult

**File:** `src/agents/business-finance/business-finance-agent.ts`

Business Finance Agent
 
 Capabilities:
 - financial-analysis: Analyze financial statements and ratios
 - budgeting: Create and analyze budgets
 - forecasting: Generate financial forecasts
 - financial-modeling: Build financial models
 - cash-flow-analysis: Analyze cash flow and runway

### BusinessPlan

**File:** `src/agents/business-plan/business-plan-agent.ts`

Plan section

### PlanSection

**File:** `src/agents/business-plan/business-plan-agent.ts`

Financial projections

### FinancialProjections

**File:** `src/agents/business-plan/business-plan-agent.ts`

Projection data

### ProjectionData

**File:** `src/agents/business-plan/business-plan-agent.ts`

Market analysis

### MarketAnalysis

**File:** `src/agents/business-plan/business-plan-agent.ts`

Competition analysis

### CompetitionAnalysis

**File:** `src/agents/business-plan/business-plan-agent.ts`

Business plan result

### BusinessPlanResult

**File:** `src/agents/business-plan/business-plan-agent.ts`

Business Plan Agent
 
 Capabilities:
 - plan-creation: Create complete business plans
 - section-writing: Write individual plan sections
 - financial-projections: Generate financial projections
 - market-analysis: Perform market analysis

### FundingOpportunity

**File:** `src/agents/funding/funding-agent.ts`

Eligibility criteria

### EligibilityCriteria

**File:** `src/agents/funding/funding-agent.ts`

Funding comparison

### FundingComparison

**File:** `src/agents/funding/funding-agent.ts`

Comparison metric

### ComparisonMetric

**File:** `src/agents/funding/funding-agent.ts`

Funding research result

### FundingResearchResult

**File:** `src/agents/funding/funding-agent.ts`

Funding Agent
 
 Capabilities:
 - funding-research: Research various funding sources
 - source-comparison: Compare different funding options
 - eligibility-analysis: Analyze eligibility for funding opportunities
 - opportunity-matching: Match opportunities to specific needs

### ReviewFinding

**File:** `src/agents/plan-review/plan-review-agent.ts`

Review metrics

### ReviewMetrics

**File:** `src/agents/plan-review/plan-review-agent.ts`

Plan review result

### PlanReviewResult

**File:** `src/agents/plan-review/plan-review-agent.ts`

Business plan review details

### BusinessPlanReviewDetails

**File:** `src/agents/plan-review/plan-review-agent.ts`

Financial plan review details

### FinancialPlanReviewDetails

**File:** `src/agents/plan-review/plan-review-agent.ts`

Plan Review Agent
 
 Capabilities:
 - plan-review: Comprehensive review of business and financial plans
 - business-plan-review: Review business plans for completeness and quality
 - financial-plan-review: Review financial plans for accuracy and consistency
 - compliance-check: Check plans for compliance with standards
 - quality-assessment: Assess overall plan quality and readiness

### Presentation

**File:** `src/agents/presentation/presentation-agent.ts`

Slide structure

### Slide

**File:** `src/agents/presentation/presentation-agent.ts`

Visual element

### VisualElement

**File:** `src/agents/presentation/presentation-agent.ts`

Presentation result

### PresentationResult

**File:** `src/agents/presentation/presentation-agent.ts`

Presentation Agent
 
 Capabilities:
 - slide-generation: Generate individual slides
 - presentation-creation: Create complete presentations
 - visual-design: Design visual elements
 - pitch-deck-creation: Create pitch decks

## Functions

### createMagnoliaGrantTracker()

**File:** `src/tools/grants/grant-tracker.ts`

No description available

### runMigrations()

**File:** `src/tools/shared/schema.ts`

Get GAAP-compliant Chart of Accounts template for a small business

**Parameters:** db: DatabaseManager

### sumMoney()

**File:** `src/tools/shared/money.ts`

Calculate average of Money values

**Parameters:** amounts: Money[], currency: Currency = 'USD'

### averageMoney()

**File:** `src/tools/shared/money.ts`

Find min/max Money values

**Parameters:** amounts: Money[]

### minMoney()

**File:** `src/tools/shared/money.ts`

No description available

**Parameters:** amounts: Money[]

### maxMoney()

**File:** `src/tools/shared/money.ts`

No description available

**Parameters:** amounts: Money[]

### getDatabase()

**File:** `src/tools/shared/database.ts`

Create a new in-memory database (for testing)

**Parameters:** config?: DatabaseConfig

### createTestDatabase()

**File:** `src/tools/shared/database.ts`

Close the main database connection

### closeDatabase()

**File:** `src/tools/shared/database.ts`

No description available

### getExpenseCategoryConfig()

**File:** `src/tools/accounting/expense.ts`

Expense summary for reporting

**Parameters:** category: ExpenseCategory

### createStandardChartOfAccounts()

**File:** `src/tools/accounting/ledger.ts`

No description available

**Parameters:** ledger: Ledger

### calculateInvoiceTotals()

**File:** `src/tools/accounting/invoice.ts`

Generate invoice number based on date and sequence

**Parameters:** invoice: Invoice

### generateInvoiceNumber()

**File:** `src/tools/accounting/invoice.ts`

Calculate payment due date based on terms

**Parameters:** prefix: string, year: number, sequence: number

### calculateDueDate()

**File:** `src/tools/accounting/invoice.ts`

Check if invoice is overdue

**Parameters:** issueDate: Date, termsDays: number

### isInvoiceOverdue()

**File:** `src/tools/accounting/invoice.ts`

Format invoice as text (for email or simple display)

**Parameters:** invoice: Invoice

### formatInvoiceAsText()

**File:** `src/tools/accounting/invoice.ts`

Format invoice as HTML

**Parameters:** invoice: Invoice

### formatInvoiceAsHtml()

**File:** `src/tools/accounting/invoice.ts`

Invoice manager for tracking multiple invoices

**Parameters:** invoice: Invoice

### executeGrantApplicationWorkflow()

**File:** `src/workflows/grant-application-workflow.ts`

No description available

**Parameters:** coordinator: AgentCoordinator, context: AgentContext, searchCriteria: Record<string, unknown>

### executeFundingResearchWorkflow()

**File:** `src/workflows/funding-research-workflow.ts`

No description available

**Parameters:** coordinator: AgentCoordinator, context: AgentContext, searchCriteria: Record<string, unknown>

### executeBusinessPlanningWorkflow()

**File:** `src/workflows/business-planning-workflow.ts`

No description available

**Parameters:** coordinator: AgentCoordinator, context: AgentContext, financialData: Record<string, unknown>

### getDatabasePath()

**File:** `src/shared/utils/database.service.ts`

No description available

### getDatabase()

**File:** `src/shared/utils/database.service.ts`

No description available

### closeDatabase()

**File:** `src/shared/utils/database.service.ts`

No description available

### initDatabase()

**File:** `src/shared/utils/database.service.ts`

No description available

### getWorkflow()

**File:** `src/orchestration/workflow-definitions.ts`

List all available workflows

**Parameters:** workflowId: string

### listWorkflows()

**File:** `src/orchestration/workflow-definitions.ts`

No description available

### initializeDatabase()

**File:** `src/database/init.ts`

No description available

### runMigrations()

**File:** `src/database/init.ts`

No description available

### createRateLimiter()

**File:** `src/security/rate-limit.service.ts`

No description available

**Parameters:** config?: Partial<RateLimitConfig>

### requirePermission()

**File:** `src/auth/rbac.service.ts`

No description available

**Parameters:** ...permissions: Permission[]

### requireRole()

**File:** `src/auth/rbac.service.ts`

No description available

**Parameters:** ...roles: Role[]

### createAuthMiddleware()

**File:** `src/auth/middleware/auth.middleware.ts`

No description available

**Parameters:** authService: AuthenticationService

### createOptionalAuthMiddleware()

**File:** `src/auth/middleware/auth.middleware.ts`

No description available

**Parameters:** authService: AuthenticationService

### requirePermission()

**File:** `src/auth/middleware/auth.middleware.ts`

No description available

**Parameters:** ...permissions: string[]

### requireRole()

**File:** `src/auth/middleware/auth.middleware.ts`

No description available

**Parameters:** ...roles: string[]

### requireOrganization()

**File:** `src/auth/middleware/auth.middleware.ts`

No description available

**Parameters:** req: AuthenticatedRequest, res: Response, next: NextFunction

