# Financial Tools Research & Enhancement Plan

**Created:** 2026-01-08  
**Last Updated:** 2026-01-08  
**Status:** PHASE 1 COMPLETE - Research Findings Generated
**Priority:** HIGH  
**Owner:** Executive Agent  
**Audit Report:** [FINANCIAL_TOOLS_RESEARCH_AUDIT.md](./FINANCIAL_TOOLS_RESEARCH_AUDIT.md)

> ⚠️ **AUDIT FINDINGS INCORPORATED:** This plan has been revised based on audit findings. Key changes include Phase 0 addition, realistic timelines, verified repository references, and data layer requirements.

---

## Executive Summary

This plan outlines research and implementation for enhancing Magnolia Finance's financial capabilities with open-source tools to replace commercial software (QuickBooks, etc.) and add comprehensive accounting functionality for managing the business.

---

## Current State Analysis

### Existing Financial Capabilities

| Component | Location | Current Features |
|-----------|----------|------------------|
| BusinessFinanceAgent | `src/agents/business-finance/` | Financial analysis, budgeting, forecasting, financial modeling, cash-flow analysis |
| Financial Projections | `funding-research/phase2-business-planning/` | CSV-based 5-year projections (revenue, costs, cash flow, breakeven) |

### Gaps Identified

1. **No Double-Entry Accounting** - No general ledger, chart of accounts, journal entries
2. **No Invoicing System** - Cannot generate/send/track invoices
3. **No Expense Tracking** - No receipt management or expense categorization
4. **No Bank Reconciliation** - Cannot import/match bank transactions
5. **No Payroll/Tax Calculation** - No salary, deductions, or tax withholding
6. **No Accounts Payable/Receivable** - No vendor/customer balance tracking
7. **No Financial Reports** - No P&L, balance sheet, trial balance generation

---

## Research Categories

### Category 1: Core Accounting Engine

**Objective:** Implement double-entry bookkeeping with chart of accounts and general ledger

#### Open Source Solutions Researched (VERIFIED)

| Solution | Language | Features | Stars | License | Fit |
|----------|----------|----------|-------|---------|-----|
| **IDURAR ERP** | Node.js/React | Full accounting, invoicing, CRM | 8,119 ✅ | Open Source | **Best fit** |
| **ERPNext** | Python | Comprehensive ERP, accounting module | 30,957 ✅ | GPL-3.0 | Reference only |
| **Akaunting** | PHP/Laravel | Online accounting, invoicing, billing | 9,495 ✅ | GPL-3.0 | PHP stack |
| **Dolibarr** | PHP | Full ERP with accounting | 6,802 ✅ | GPL-3.0 | PHP stack |
| **Invoice Ninja** | PHP/Flutter | Invoicing, time-tracking, expenses | 9,448 ✅ | AAL | PHP stack |
| **Ledger CLI** | C++ | Text-based double-entry, scriptable | 5,761 ✅ | BSD | CLI reference |
| **Django Ledger** | Python | Double-entry accounting system | 1,291 ✅ | GPL-3.0 | Python reference |
| **Blnk** | Go | Open-source fintech ledger | 324 ✅ | Apache-2.0 | Go reference |

**Recommendation:** Build TypeScript accounting module using IDURAR patterns as primary reference

> 📝 **AUDIT NOTE:** Original "Open Accounting" and "python-accounting" references could not be verified. Replaced with verified high-quality alternatives.

#### Implementation Plan

```
src/tools/shared/              # NEW - Data layer (Phase 0)
├── database.ts                # SQLite connection manager
├── schema.ts                  # Database schema definitions
├── migrations.ts              # Schema version migrations
└── money.ts                   # Decimal.js wrapper for currency

src/tools/accounting/
├── chart-of-accounts.ts       # Account types, categories, hierarchies
├── general-ledger.ts          # Journal entries, posting, trial balance
├── financial-statements.ts    # P&L, balance sheet, cash flow statement
├── double-entry-engine.ts     # Debit/credit validation, transaction recording
├── audit-trail.ts             # NEW - Transaction history, edit logging
└── index.ts
```

---

### Category 2: Invoicing & Billing

**Objective:** Generate, send, and track professional invoices

#### Open Source Solutions Researched

| Solution | Stack | Stars | Features | Fit |
|----------|-------|-------|----------|-----|
| **Invoify** | Next.js/TypeScript | 6,105 | PDF/JSON/CSV export, templates, i18n | **Excellent** |
| **Accountill** | MERN | ~800 | Full-stack, multi-user | Good |
| **SolidInvoice** | PHP | ~2K | Recurring billing, payment gateways | PHP stack |
| **Invoice Ninja** | Laravel | ~8K | Full invoicing suite | PHP stack |

**Recommendation:** Fork/integrate Invoify patterns into Magnolia Finance

#### Implementation Plan

```
src/tools/invoicing/
├── invoice-generator.ts      # Create invoices with line items
├── invoice-templates.ts      # Professional PDF templates
├── payment-tracking.ts       # Track payments, partial payments
├── recurring-invoices.ts     # Subscription/recurring billing
├── customer-management.ts    # Customer profiles, history
└── index.ts
```

---

### Category 3: Expense Tracking & Receipt Management

**Objective:** Track expenses, categorize transactions, manage receipts

#### Open Source Solutions Researched

| Solution | Features | Notes |
|----------|----------|-------|
| **Receipt Wrangler** | OCR scanning, categorization, self-hosted | Active development |
| **GnuCash** | Full expense tracking, receipt attachments | Desktop app |
| **Money Manager Ex** | Expense management, categorization | Cross-platform |
| **Invoice Ninja** | Expense tracking with invoicing | Part of suite |

**Recommendation:** Build lightweight expense tracker with OCR integration (Tesseract.js)

#### Implementation Plan

```
src/tools/expenses/
├── expense-tracker.ts        # Log expenses with categories
├── receipt-scanner.ts        # OCR receipt processing (Tesseract.js)
├── expense-categories.ts     # Predefined + custom categories
├── expense-reports.ts        # Monthly/quarterly expense reports
├── mileage-tracker.ts        # Business travel tracking
└── index.ts
```

---

### Category 4: Bank Reconciliation & Transaction Categorization

**Objective:** Import bank transactions, auto-categorize, reconcile accounts

#### Open Source Solutions Researched

| Solution | Features | Integration |
|----------|----------|-------------|
| **BankTextCategorizer** | ML-based categorization (BERT) | Python microservice |
| **Finovatek Model** | DistilBERT transaction classification | Hugging Face |
| **Actual Budget** | Envelope budgeting, bank sync | TypeScript - **Excellent** |
| **Mintable** | Google Sheets + Plaid integration | TypeScript |

**Recommendation:** Integrate with Actual Budget patterns + ML categorization

#### Implementation Plan

```
src/tools/banking/
├── bank-import.ts            # OFX/QFX/CSV import
├── transaction-parser.ts     # Parse various bank formats
├── auto-categorizer.ts       # Rule-based + ML categorization
├── reconciliation-engine.ts  # Match transactions to records
├── bank-rules.ts             # User-defined categorization rules
└── index.ts
```

---

### Category 5: Payroll & Tax Calculation

**Objective:** Calculate payroll, withholdings, and tax obligations

#### Open Source Solutions Researched

| Solution | Features | Notes |
|----------|----------|-------|
| **Payroll4Free** | Federal/state tax, W-2, direct deposit | Free up to 25 employees |
| **HR.my** | Unlimited payroll, cloud-based | Fully free |
| **OpenTaxSolver** | Tax form preparation | Updated for 2025/2026 |
| **eSmart Paycheck** | Online calculator, paystubs | Free calculator |

**Recommendation:** Build payroll calculator with 2026 tax tables + integrate with OpenTaxSolver patterns

#### Implementation Plan

```
src/tools/payroll/
├── payroll-calculator.ts     # Gross-to-net calculations
├── tax-tables.ts             # Federal/state withholding tables
├── deductions.ts             # Pre-tax, post-tax deductions
├── pay-stub-generator.ts     # PDF pay stub creation
├── tax-forms.ts              # W-2, 1099 generation helpers
└── index.ts
```

---

### Category 6: Budgeting & Forecasting Enhancement

**Objective:** Enhance existing BusinessFinanceAgent with interactive budgeting

#### Open Source Solutions Researched

| Solution | Stack | Features | Stars |
|----------|-------|----------|-------|
| **Actual Budget** | TypeScript/React | Local-first, envelope budgeting, bank sync | 15K+ |
| **Actual AI** | TypeScript | AI-powered transaction categorization | 383 ✅ |
| **Actual MCP** | TypeScript | Model Context Protocol for AI integration | 73 ✅ |
| **Actual HTTP API** | JavaScript | REST API for Actual Budget | 158 ✅ |
| **Meteroid** | Rust | Subscription billing, usage-based pricing | 916 ✅ |

**Recommendation:** Enhance BusinessFinanceAgent with Actual Budget patterns

#### Implementation Plan

```
src/tools/budgeting/
├── envelope-budgeting.ts     # YNAB-style envelope system
├── budget-templates.ts       # Monthly/annual templates
├── variance-analysis.ts      # Budget vs actual comparison
├── goal-tracking.ts          # Savings goals, milestones
├── forecast-models.ts        # Enhanced projection algorithms
└── index.ts
```

---

### Category 7: Financial Reporting & Dashboards

**Objective:** Generate professional financial reports and real-time dashboards

#### Implementation Plan

```
src/tools/reporting/
├── profit-loss.ts            # Income statement generation
├── balance-sheet.ts          # Balance sheet generation
├── cash-flow-statement.ts    # Cash flow statement
├── financial-ratios.ts       # Key ratio calculations
├── dashboard-data.ts         # Real-time KPI aggregation
├── report-templates.ts       # PDF report templates
└── index.ts
```

---

### Category 8: Accounts Payable/Receivable

**Objective:** Track money owed to vendors and owed by customers

#### Implementation Plan

```
src/tools/accounts/
├── accounts-payable.ts       # Vendor bills, payment scheduling
├── accounts-receivable.ts    # Customer invoices, aging
├── aging-reports.ts          # AR/AP aging analysis
├── payment-reminders.ts      # Automated reminder system
├── vendor-management.ts      # Vendor profiles, terms
└── index.ts
```

---

## Integration Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                    Magnolia Finance Platform                     │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐          │
│  │  Invoicing   │  │   Expenses   │  │   Banking    │          │
│  │   Module     │  │   Module     │  │   Module     │          │
│  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘          │
│         │                 │                 │                   │
│         └────────────┬────┴─────────────────┘                   │
│                      │                                          │
│              ┌───────▼───────┐                                  │
│              │   Accounting  │                                  │
│              │    Engine     │                                  │
│              │ (Double-Entry)│                                  │
│              └───────┬───────┘                                  │
│                      │                                          │
│         ┌────────────┼────────────┐                             │
│         │            │            │                             │
│  ┌──────▼──────┐ ┌───▼────┐ ┌────▼─────┐                       │
│  │   Payroll   │ │  A/P   │ │   A/R    │                       │
│  │   Module    │ │ Module │ │  Module  │                       │
│  └─────────────┘ └────────┘ └──────────┘                       │
│                      │                                          │
│              ┌───────▼───────┐                                  │
│              │   Reporting   │                                  │
│              │   & Analysis  │                                  │
│              └───────────────┘                                  │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

---

## Implementation Phases (REVISED AFTER AUDIT)

> ⚠️ **Timeline extended from 12 weeks to 20 weeks based on audit findings. Phase 0 added for critical foundation work.**

### Phase 0: Foundation & Data Layer (Week 1) - ✅ COMPLETE
- [x] Install critical dependencies (`npm install decimal.js better-sqlite3 @types/better-sqlite3`)
- [x] Create `src/tools/shared/` directory with data layer
- [x] Implement SQLite database connection manager
- [x] Create Money class with Decimal.js for precision
- [x] Design and implement database schema for accounting
- [x] Set up migration system for schema versioning
- [x] Create backup/restore utilities

### Phase A: Core Accounting (Week 2-4) - ✅ COMPLETE
- [x] Implement Chart of Accounts with GAAP templates
- [x] Build Double-Entry Engine with strict validation
- [x] Create Journal Entry system with immutable records
- [x] Implement General Ledger with posting logic
- [x] Add audit trail for all transactions
- [x] Create Trial Balance report
- [x] Build basic P&L and Balance Sheet

### Phase B: Invoicing & Expenses (Week 5-7) - 🔄 IN PROGRESS
- [ ] Build invoice data model with line items
- [ ] Create PDF invoice generation (pdfkit or @react-pdf/renderer)
- [ ] Implement invoice numbering system
- [ ] Design professional invoice templates
- [ ] Implement expense tracker with categories
- [ ] Add receipt OCR scanning (Tesseract.js) - optional
- [ ] Build expense reporting
- [ ] Integrate with General Ledger (auto-posting)

### Phase C: Banking & Reconciliation (Week 8-10)
- [ ] Implement OFX/QFX/CSV bank import
- [ ] Build transaction parser for major bank formats
- [ ] Create rule-based auto-categorization
- [ ] Build transaction matching algorithm
- [ ] Implement reconciliation workflow
- [ ] Add ML-based categorization (optional/future)

### Phase D: Payroll & Tax (Week 11-14)
- [ ] Research and implement 2026 federal tax tables
- [ ] Implement federal withholding calculations
- [ ] Add Tennessee state requirements (no income tax, but franchise/excise)
- [ ] Build payroll calculator (gross to net)
- [ ] Create pay stub PDF generator
- [ ] Build tax form helpers (W-2, 1099)
- [ ] Add compliance validation

### Phase E: Advanced Features (Week 15-18)
- [ ] Implement Accounts Payable module
- [ ] Implement Accounts Receivable module
- [ ] Add AR/AP aging reports
- [ ] Create financial dashboards
- [ ] Build budget variance analysis
- [ ] Add multi-currency support (optional)
- [ ] Implement financial ratios calculator

### Phase F: Integration & Polish (Week 19-20)
- [ ] Integrate all modules with accounting engine
- [ ] Connect to BusinessFinanceAgent
- [ ] Build MCP server for AI access (study actual-mcp-server)
- [ ] Comprehensive testing with real-world data
- [ ] Performance optimization
- [ ] API documentation
- [ ] User guide creation
- [ ] User guide creation

---

## External Dependencies to Evaluate

### NPM Packages

| Package | Purpose | Install |
|---------|---------|---------|
| `pdfkit` | PDF generation for invoices/reports | `npm install pdfkit` |
| `tesseract.js` | OCR for receipt scanning | `npm install tesseract.js` |
| `ofx-js` | OFX bank file parsing | `npm install ofx-js` |
| `csv-parse` | CSV parsing for bank imports | `npm install csv-parse` |
| `decimal.js` | Precise financial calculations | `npm install decimal.js` |
| `date-fns` | Date handling for periods | Already installed |
| `chart.js` | Dashboard visualizations | `npm install chart.js` |

### APIs to Research

| API | Purpose | Priority |
|-----|---------|----------|
| Plaid | Bank account linking | Medium |
| Stripe | Payment processing | Low |
| SendGrid | Invoice emails | Medium |
| IRS e-file | Tax form submission | Future |

---

## Key GitHub Repositories to Study (VERIFIED - Updated 2026-01-08)

| Repository | URL | Stars | What to Learn |
|------------|-----|-------|---------------|
| **ERPNext** | https://github.com/frappe/erpnext | 30,957 | Comprehensive ERP reference, accounting module |
| **Frappe Framework** | https://github.com/frappe/frappe | 9,516 | Low-code framework for business apps |
| **Frappe HRMS** | https://github.com/frappe/hrms | 7,078 | Payroll, attendance, HR management |
| **Akaunting** | https://github.com/akaunting/akaunting | 9,495 | Online accounting, billing, invoicing |
| **Invoice Ninja** | https://github.com/invoiceninja/invoiceninja | 9,448 | Full invoicing suite, time-tracking |
| **IDURAR ERP** | https://github.com/idurar/idurar-erp-crm | 8,119 | Node.js accounting, invoicing, database schema |
| **Ledger CLI** | https://github.com/ledger/ledger | 5,761 | Double-entry CLI, plaintext accounting |
| **Dolibarr** | https://github.com/Dolibarr/dolibarr | 6,802 | Full ERP with accounting (PHP reference) |
| **Django Ledger** | https://github.com/arrobalytics/django-ledger | 1,291 | Python double-entry accounting engine |
| **Meteroid** | https://github.com/meteroid-oss/meteroid | 916 | Rust-based billing, subscription management |
| **Frappe Insights** | https://github.com/frappe/insights | 825 | Open source business intelligence |
| **LedgerSMB** | https://github.com/ledgersmb/LedgerSMB | 517 | Double-entry accounting & ERP for web |
| **Actual AI** | https://github.com/sakowicz/actual-ai | 383 | AI transaction categorization |
| **Blnk Finance** | https://github.com/blnkfinance/blnk | 324 | Open-source fintech ledger |

> 📝 **Research Date:** 2026-01-08. All repositories verified with current star counts.

---

## Success Metrics

| Metric | Target |
|--------|--------|
| Chart of Accounts Templates | 3+ (Basic, Startup, Service Business) |
| Invoice Templates | 2+ professional designs |
| Supported Bank Formats | OFX, QFX, CSV (major banks) |
| Tax Table Coverage | Federal + TN state |
| Financial Reports | 5+ (P&L, Balance Sheet, Cash Flow, Trial Balance, AR/AP Aging) |
| Test Coverage | 80%+ for all financial modules |

---

## Risk Assessment

| Risk | Impact | Mitigation |
|------|--------|------------|
| Complex tax calculations | High | Use established tax tables, validate against IRS publications |
| Data integrity in accounting | Critical | Strict double-entry validation, audit trails |
| Bank format variations | Medium | Flexible parsers, user-defined mappings |
| Performance with large datasets | Medium | Pagination, caching, lazy loading |

---

## Data Persistence Strategy (NEW - from Audit)

### Decision: SQLite with Migration Path

| Option | Pros | Cons | Selected |
|--------|------|------|----------|
| **SQLite** | Simple, file-based, portable, no server | Limited concurrency | ✅ MVP |
| PostgreSQL | Production-grade, scalable | Requires server setup | Future |
| JSON Files | Simple testing | No queries, no integrity | Testing only |

### Database Schema Overview

```sql
-- Core Accounting Tables
accounts (id, code, name, type, parent_id, balance, created_at)
journal_entries (id, date, description, reference, created_by, created_at)
journal_lines (id, entry_id, account_id, debit, credit, memo)
audit_log (id, table_name, record_id, action, old_value, new_value, user, timestamp)

-- Invoicing Tables
customers (id, name, email, address, payment_terms, created_at)
invoices (id, customer_id, invoice_number, date, due_date, status, total)
invoice_lines (id, invoice_id, description, quantity, unit_price, amount)

-- Expense Tables
vendors (id, name, email, address, payment_terms, created_at)
expenses (id, vendor_id, date, category, description, amount, receipt_path)
expense_categories (id, name, parent_id, tax_deductible)
```

---

## Compliance Considerations (NEW - from Audit)

### GAAP Compliance
- Chart of Accounts follows standard GAAP structure
- Double-entry validation ensures balanced transactions
- Immutable journal entries (corrections via reversing entries only)

### Tax Compliance
- **Federal:** IRS Publication 15 withholding tables (2026)
- **Tennessee:** No state income tax, but franchise & excise tax for LLCs
- **Forms:** W-2, 1099-NEC, 1099-MISC generation helpers

### Audit Trail Requirements
- All transactions logged with timestamp, user, action
- Original values preserved (no silent edits)
- Export capability for external auditors

---

## Magnolia Cloud Integration (NEW - from Audit)

### Product Alignment

| Financial Module | Magnolia Product | Integration |
|------------------|------------------|-------------|
| Accounting Engine | Harmony Platform | Core ledger for multi-entity |
| Invoice Generator | InvoiceFlow* | White-label invoicing |
| Payroll Calculator | PayrollGuard | Payroll processing backend |
| Bank Reconciliation | AccountSync | Transaction matching engine |
| Expense Tracker | ExpenseHub* | Receipt processing |

*Future product concepts

### BusinessFinanceAgent Integration

```typescript
// Example: Agent using accounting tools
import { ChartOfAccounts, GeneralLedger } from '../tools/accounting';
import { InvoiceGenerator } from '../tools/invoicing';

class BusinessFinanceAgent {
  private ledger: GeneralLedger;
  private invoices: InvoiceGenerator;
  
  async analyzeFinancials(): Promise<FinancialReport> {
    const trialBalance = await this.ledger.getTrialBalance();
    const profitLoss = await this.ledger.generateProfitLoss();
    return { trialBalance, profitLoss };
  }
}
```

---

## Next Steps (REVISED)

1. **Immediate (Today):** 
   - Install dependencies: `npm install decimal.js better-sqlite3 @types/better-sqlite3`
   - Create `src/tools/shared/` directory structure

2. **This Week (Phase 0):**
   - Implement database connection manager
   - Create Money class with Decimal.js
   - Design and implement core schema
   - Build migration system

3. **Next Week (Phase A Start):**
   - Implement Chart of Accounts with GAAP templates
   - Build Double-Entry Engine with validation
   - Create audit trail system

4. **Ongoing:**
   - Study IDURAR ERP for Node.js patterns
   - Study Invoify for invoice generation

---

## References (UPDATED)

- [IDURAR ERP GitHub](https://github.com/idurar/idurar-erp-crm) - Node.js accounting reference
- [Invoify GitHub](https://github.com/al1abb/invoify) - Invoice generation
- [ERPNext GitHub](https://github.com/frappe/erpnext) - Comprehensive ERP reference
- [actual-mcp-server](https://github.com/agigante80/actual-mcp-server) - MCP integration patterns
- [IRS Publication 15 (2026)](https://www.irs.gov/publications/p15) - Tax withholding tables
- [Tennessee Tax Info](https://www.tn.gov/revenue.html) - State tax requirements
- [Decimal.js](https://mikemcl.github.io/decimal.js/) - Precision arithmetic
- [better-sqlite3](https://github.com/WiseLibs/better-sqlite3) - SQLite for Node.js
