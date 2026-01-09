# Magnolia Finance Accounting Tools

Comprehensive accounting and financial management tools for small business operations.

## Overview

The accounting module (`src/tools/accounting/`) provides a complete suite of financial management tools designed for single-member LLCs and small businesses. All tools follow GAAP principles and are optimized for tax compliance.

## Available Tools

### Core Accounting

| Tool | Description | File |
|------|-------------|------|
| **Chart of Accounts** | Standard chart of accounts with GAAP categories | `chart-of-accounts.ts` |
| **Double-Entry Engine** | Transaction recording with balanced debits/credits | `double-entry-engine.ts` |
| **General Ledger** | Account balances and transaction history | `general-ledger.ts` |
| **Enhanced Ledger** | Advanced ledger with memo support | `ledger.ts` |
| **Financial Statements** | Income Statement, Balance Sheet, Cash Flow | `financial-statements.ts` |

### Business Operations

| Tool | Description | File |
|------|-------------|------|
| **Invoice Manager** | Create, track, and format professional invoices | `invoice.ts` |
| **Expense Tracker** | Categorize expenses with tax deductibility info | `expense.ts` |
| **Budget Manager** | Create budgets and variance reporting | `budget.ts` |
| **Cash Flow Forecaster** | Project future cash positions | `cash-flow-forecast.ts` |

### Tax & Compliance

| Tool | Description | File |
|------|-------------|------|
| **Tax Calculator** | Estimate quarterly/annual taxes for self-employed | `tax-calculator.ts` |
| **Mileage Tracker** | Log business mileage for IRS deductions | `mileage-tracker.ts` |
| **Bank Reconciliation** | Reconcile bank statements with books | `bank-reconciliation.ts` |

---

## Usage Examples

### Invoice Management

```typescript
import { InvoiceManager, Money } from './tools/accounting';

const invoiceManager = new InvoiceManager('MC');

const invoice = invoiceManager.createInvoice(
  {
    name: 'Matthew Ping',
    company: 'Magnolia Cloud LLC',
    address: { street1: '229 Wheeler Ave', city: 'Nashville', state: 'TN', zip: '37211', country: 'USA' },
    email: 'matt@magnoliacloud.net'
  },
  {
    name: 'Client Name',
    company: 'Client Company',
    address: { street1: '123 Main St', city: 'Nashville', state: 'TN', zip: '37201', country: 'USA' }
  },
  [
    { description: 'Software Development Services', quantity: 40, unitPrice: new Money(150, 'USD') },
    { description: 'Cloud Infrastructure Setup', quantity: 1, unitPrice: new Money(500, 'USD') }
  ],
  { terms: 'Net 30', notes: 'Thank you for your business!' }
);

// Generate HTML invoice
const html = formatInvoiceAsHtml(invoice);
```

### Expense Tracking

```typescript
import { ExpenseTracker, ExpenseCategory, PaymentMethod } from './tools/accounting';

const tracker = new ExpenseTracker('USD');

// Add an expense
tracker.addExpense(
  new Date(),
  49.99,
  ExpenseCategory.SOFTWARE_SUBSCRIPTIONS,
  'GitHub Pro Subscription',
  'GitHub',
  { paymentMethod: PaymentMethod.CREDIT_CARD }
);

// Get tax report
const taxReport = tracker.exportForTaxReporting(2025);
console.log(`Total Deductible: ${taxReport.totalDeductible.format()}`);
```

### Budget Management

```typescript
import { BudgetManager, BudgetPeriod } from './tools/accounting';

const budgetManager = new BudgetManager('USD');

// Create monthly budget
const budget = budgetManager.createMonthlyBudgetTemplate('January 2026', new Date('2026-01-01'));
budgetManager.activateBudget(budget.id);

// Record actual spending
budgetManager.recordActual(budget.id, 'Software & Subscriptions', 450);
budgetManager.recordActual(budget.id, 'Cloud Infrastructure', 175);

// Generate variance report
const report = budgetManager.generateVarianceReport(budget.id);
console.log(budgetManager.formatVarianceReport(report));
```

### Tax Estimation

```typescript
import { TaxCalculator, FilingStatus } from './tools/accounting';

const taxCalc = new TaxCalculator('USD', 2025);

const estimate = taxCalc.calculateTaxEstimate(
  100000, // Gross income
  {
    advertising: 500,
    software: 2400,
    insurance: 1200,
    homeOffice: 3000,
    // ... other deductions
  },
  FilingStatus.SINGLE
);

console.log(taxCalc.formatTaxEstimate(estimate));
// Shows: Federal tax, SE tax, quarterly payments, take-home amount
```

### Cash Flow Forecasting

```typescript
import { CashFlowForecaster, CashFlowType, RecurrencePattern } from './tools/accounting';

const forecaster = new CashFlowForecaster('USD');

// Add recurring expenses
forecaster.addCommonRecurringExpenses({
  rent: 0, // Home office
  utilities: 100,
  subscriptions: 500,
  insurance: 100
});

// Add expected revenue
forecaster.addScheduledItem(
  'Consulting Revenue',
  CashFlowType.INFLOW,
  5000,
  new Date(),
  RecurrencePattern.MONTHLY,
  { probability: 80 } // 80% confidence
);

// Generate 6-month forecast
const endDate = new Date();
endDate.setMonth(endDate.getMonth() + 6);
const forecast = forecaster.generateForecast(10000, new Date(), endDate);

console.log(forecaster.formatForecastSummary(forecast));
```

### Mileage Tracking

```typescript
import { MileageTracker, TripPurpose } from './tools/accounting';

const mileageTracker = new MileageTracker('USD', 2025);

// Log a trip
mileageTracker.logTrip(
  new Date(),
  'Home Office',
  'Client Site - Nashville',
  25,
  TripPurpose.CLIENT_MEETING,
  'Meeting with ABC Corp',
  { roundTrip: true, clientOrProject: 'ABC Corp' }
);

// Generate annual report for taxes
const report = mileageTracker.generateAnnualReport(2025);
console.log(mileageTracker.formatAnnualReport(report));
console.log(`Total Deduction: ${report.standardDeduction.format()}`);
```

### Bank Reconciliation

```typescript
import { BankReconciliation } from './tools/accounting';

const reconciler = new BankReconciliation('USD');

// Import bank statement transactions
reconciler.importBankTransactions([
  { date: new Date('2026-01-05'), description: 'Deposit', amount: 5000, type: 'credit' },
  { date: new Date('2026-01-10'), description: 'AWS Services', amount: 150, type: 'debit' },
]);

// Import ledger records
reconciler.importLedgerRecords([
  { date: new Date('2026-01-05'), description: 'Client Payment', amount: 5000, type: 'credit' },
  { date: new Date('2026-01-10'), description: 'Cloud Hosting', amount: 150, type: 'debit' },
]);

// Auto-match transactions
const matchCount = reconciler.autoMatch();

// Generate reconciliation
const result = reconciler.generateReconciliation(
  'First Horizon Checking',
  new Date('2026-01-31'),
  15000, // Statement ending balance
  10150  // Book beginning balance
);

console.log(reconciler.formatReconciliation(result));
```

---

## IRS Compliance Features

### Schedule C Integration
- Expense categories map to Schedule C line numbers
- Automatic calculation of deductible amounts
- Support for partial deductibility (meals at 50%)

### Quarterly Estimated Taxes
- Calculates self-employment tax (15.3%)
- Federal income tax with progressive brackets
- QBI (Qualified Business Income) deduction
- Quarterly payment amounts and due dates

### Mileage Deduction
- IRS standard mileage rates by year
- Business purpose categorization
- Annual mileage log for tax records
- CSV export for record keeping

### Tennessee State Compliance
- No state income tax on wages/self-employment
- Franchise & excise tax awareness

---

## Architecture

```
src/tools/accounting/
├── index.ts                 # Module exports
├── chart-of-accounts.ts     # Account definitions
├── double-entry-engine.ts   # Transaction engine
├── general-ledger.ts        # Ledger operations
├── ledger.ts                # Enhanced ledger
├── financial-statements.ts  # Report generation
├── invoice.ts               # Invoice management
├── expense.ts               # Expense tracking
├── budget.ts                # Budget management
├── tax-calculator.ts        # Tax estimation
├── cash-flow-forecast.ts    # Cash projections
├── mileage-tracker.ts       # Mileage logging
└── bank-reconciliation.ts   # Bank reconciliation
```

---

## Future Enhancements

- [ ] Receipt OCR integration (Tesseract.js)
- [ ] Bank statement CSV import
- [ ] PDF report generation
- [ ] Multi-currency support
- [ ] Accounts payable aging
- [ ] Accounts receivable aging
- [ ] Payroll tax calculations
- [ ] 1099 contractor tracking
