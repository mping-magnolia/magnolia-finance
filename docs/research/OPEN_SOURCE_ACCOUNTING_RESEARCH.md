# Open Source Accounting & Finance Tools Research

**Research Date:** 2026-01-08  
**Researcher:** Executive Agent  
**Status:** COMPLETE  

---

## Executive Summary

This document contains comprehensive research findings on open-source accounting, invoicing, budgeting, and financial management tools that can enhance Magnolia Finance's capabilities as a QuickBooks replacement.

---

## Tier 1: Enterprise-Grade ERP Solutions

### ERPNext (frappe/erpnext)
- **Stars:** 30,957 ⭐
- **Language:** Python (Frappe Framework)
- **License:** GPL-3.0
- **URL:** https://github.com/frappe/erpnext

**Features:**
- Full double-entry accounting
- Chart of accounts management
- Multi-currency support
- Invoice generation and tracking
- Payment gateway integration
- Inventory management
- Manufacturing module
- CRM integration
- Project management
- HR and payroll (via frappe/hrms)

**Assessment:** Best-in-class open-source ERP. Too heavy for direct integration but excellent reference architecture for accounting logic, chart of accounts design, and financial reporting.

---

### Frappe Framework (frappe/frappe)
- **Stars:** 9,516 ⭐
- **Language:** Python/JavaScript
- **License:** MIT
- **URL:** https://github.com/frappe/frappe

**Features:**
- Low-code web framework
- ORM with automatic REST API
- Permission system
- Document-oriented data model
- Real-time collaboration

**Assessment:** The foundation for ERPNext. Study for patterns on building financial applications.

---

### Frappe HRMS (frappe/hrms)
- **Stars:** 7,078 ⭐
- **Language:** Python
- **License:** GPL-3.0
- **URL:** https://github.com/frappe/hrms

**Features:**
- Employee management
- Attendance tracking
- Leave management
- Payroll processing with tax calculations
- Shift management
- Recruitment
- Performance management

**Assessment:** **Excellent payroll reference.** Study for payroll calculations, tax withholding logic, and pay stub generation.

---

## Tier 2: Accounting & Invoicing Platforms

### Akaunting (akaunting/akaunting)
- **Stars:** 9,495 ⭐
- **Language:** PHP (Laravel)
- **License:** GPL-3.0
- **URL:** https://github.com/akaunting/akaunting

**Features:**
- Double-entry accounting
- Invoicing with payment tracking
- Expense management
- Bill management
- Banking integration
- Multi-currency
- Financial reports (P&L, Balance Sheet)
- Dashboard analytics
- API for integrations

**Related Packages:**
- `akaunting/laravel-money` (780 stars) - Currency formatting/conversion
- `akaunting/laravel-setting` (492 stars) - Persistent settings

**Assessment:** **Top PHP choice.** Modern Laravel-based accounting. Study for feature set design and UX patterns.

---

### Invoice Ninja (invoiceninja/invoiceninja)
- **Stars:** 9,448 ⭐
- **Language:** PHP (Laravel) + Flutter mobile
- **License:** AAL (Affero Attribution License)
- **URL:** https://github.com/invoiceninja/invoiceninja

**Features:**
- Professional invoicing
- Expense tracking
- Time tracking
- Project management
- Proposals and quotes
- Recurring invoices
- Payment processing (Stripe, PayPal, etc.)
- Multi-company support
- E-invoicing (Peppol, UBL)
- REST API

**Related Projects:**
- `invoiceninja/ui` (85 stars) - React admin portal
- `invoiceninja/dockerfiles` (572 stars) - Docker deployment

**Assessment:** **Industry-leading invoicing.** Study for invoice generation, payment workflows, and client management.

---

### IDURAR ERP (idurar/idurar-erp-crm)
- **Stars:** 8,119 ⭐
- **Language:** JavaScript (Node.js/React - MERN Stack)
- **License:** Open Source
- **URL:** https://github.com/idurar/idurar-erp-crm

**Features:**
- Full accounting module
- Invoice and quote generation
- CRM functionality
- Expense tracking
- Multi-tenant architecture
- REST API

**Assessment:** **Best Node.js option.** Most relevant for Magnolia Finance's TypeScript stack. Study database schema and API design.

---

## Tier 3: Specialized Accounting Tools

### Ledger CLI (ledger/ledger)
- **Stars:** 5,761 ⭐
- **Language:** C++
- **License:** BSD-3-Clause
- **URL:** https://github.com/ledger/ledger

**Features:**
- Double-entry accounting
- Plain text file format
- Powerful query language
- Multi-currency support
- Commodity tracking
- Scriptable and automatable

**Related Tools:**
- `hledger` - Haskell implementation
- `beancount` - Python implementation
- `nledger` (197 stars) - .NET implementation

**Assessment:** **CLI reference.** Study for double-entry validation logic and plain-text accounting patterns. Ideal for understanding accounting fundamentals.

---

### Django Ledger (arrobalytics/django-ledger)
- **Stars:** 1,291 ⭐
- **Language:** Python (Django)
- **License:** GPL-3.0
- **URL:** https://github.com/arrobalytics/django-ledger

**Features:**
- Double-entry accounting engine
- Chart of accounts (GAAP compliant)
- General ledger
- Financial statements (P&L, Balance Sheet, Cash Flow)
- Journal entries
- Entity/multi-company support
- Financial analysis engine

**Assessment:** **Excellent accounting engine reference.** Clean implementation of double-entry logic. Study for TypeScript port.

---

### LedgerSMB (ledgersmb/LedgerSMB)
- **Stars:** 517 ⭐
- **Language:** Perl
- **License:** GPL-2.0
- **URL:** https://github.com/ledgersmb/LedgerSMB

**Features:**
- Double-entry accounting
- Invoicing
- Inventory management
- Order management
- Fixed asset tracking
- Time tracking
- Project management
- PostgreSQL backend

**Assessment:** Mature ERP system. Study for comprehensive feature coverage.

---

### Blnk Finance (blnkfinance/blnk)
- **Stars:** 324 ⭐
- **Language:** Go
- **License:** Apache-2.0
- **URL:** https://github.com/blnkfinance/blnk

**Features:**
- Open-source fintech ledger
- Double-entry accounting
- Multi-currency
- Transaction reconciliation
- Wallet management
- Identity management

**Assessment:** **Modern fintech approach.** Study for high-performance ledger design and API patterns.

---

## Tier 4: Budgeting & Personal Finance

### Actual Budget Ecosystem
**Main Project:** ~15,000+ stars (self-hosted budgeting)

**Related Projects:**
| Project | Stars | Purpose |
|---------|-------|---------|
| **actual-ai** | 383 | AI-powered transaction categorization |
| **actual-budget-app** | 209 | Native iOS SwiftUI client |
| **actual-http-api** | 158 | REST API wrapper |
| **ha-actualbudget** | 108 | Home Assistant integration |
| **actual-mcp** | 73 | Model Context Protocol for AI |
| **hassio-actualbudget** | 50 | Home Assistant addon |
| **actual-auto-sync** | 42 | Automated bank sync |

**Assessment:** **Excellent budgeting reference.** TypeScript-based, local-first architecture. Study for envelope budgeting, bank sync, and AI categorization.

---

### Meteroid (meteroid-oss/meteroid)
- **Stars:** 916 ⭐
- **Language:** Rust
- **License:** AGPL-3.0
- **URL:** https://github.com/meteroid-oss/meteroid

**Features:**
- Subscription management
- Usage-based billing
- Invoice generation
- Pricing experiments
- Revenue analytics
- ClickHouse analytics backend

**Assessment:** **Modern billing platform.** Study for subscription billing and usage tracking patterns.

---

## Tier 5: Frappe Ecosystem Tools

### Frappe Insights (frappe/insights)
- **Stars:** 825 ⭐
- **Language:** Python/Vue
- **URL:** https://github.com/frappe/insights

**Features:**
- Business intelligence
- Data visualization
- Query builder
- Dashboard creation

**Assessment:** Study for financial dashboard design.

---

### Frappe Press (frappe/press)
- **Stars:** 454 ⭐
- **Language:** Python
- **URL:** https://github.com/frappe/press

**Features:**
- Cloud hosting platform
- Multi-tenant SaaS deployment

**Assessment:** Study for SaaS deployment patterns.

---

## Implementation Recommendations

### For Magnolia Finance (TypeScript/Node.js)

**Priority 1 - Direct Study:**
1. **IDURAR ERP** - Same stack, study database schema and API
2. **Django Ledger** - Clean double-entry logic, port to TypeScript
3. **Actual Budget ecosystem** - TypeScript patterns, AI integration

**Priority 2 - Feature Reference:**
1. **Invoice Ninja** - Invoice templates, payment workflows
2. **Akaunting** - Feature set, UX design
3. **Frappe HRMS** - Payroll calculations, tax logic

**Priority 3 - Architecture Reference:**
1. **ERPNext** - Comprehensive ERP architecture
2. **Blnk Finance** - High-performance ledger design
3. **Meteroid** - Modern billing patterns

---

## Key Takeaways

1. **Double-Entry is Standard** - All serious accounting tools implement double-entry
2. **Chart of Accounts** - GAAP-compliant templates are essential
3. **Audit Trail** - Immutable transaction history required
4. **Multi-Currency** - Increasingly important for modern businesses
5. **API-First** - All modern tools provide REST APIs
6. **AI Integration** - Transaction categorization with AI is emerging trend
7. **Plain-Text Option** - Ledger CLI approach valuable for automation

---

## Next Steps

1. Clone and study IDURAR ERP database schema
2. Review Django Ledger double-entry implementation
3. Analyze Actual Budget TypeScript patterns
4. Extract Invoice Ninja PDF generation approach
5. Study Frappe HRMS payroll calculations
6. Implement core accounting engine based on findings

---

## References

- Plain Text Accounting: https://plaintextaccounting.org/
- GAAP Chart of Accounts: https://www.accountingcoach.com/chart-of-accounts/explanation
- IRS Publication 15: https://www.irs.gov/publications/p15
