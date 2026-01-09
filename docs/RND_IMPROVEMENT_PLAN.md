# Research & Development Improvement Plan

**Created:** 2026-01-09
**Last Audited:** 2026-01-09  
**Purpose:** Systematic enhancement of all project documents, materials, scripts, tools, and capabilities

---

## Audit Summary (2026-01-09)

### Issues Identified
1. ~~**Missing master data file**~~ ✅ FIXED - Created `data/company/master-data.json`
2. **Inconsistent product descriptions** - Different wording across documents
3. ~~**No grant tracker tool exists**~~ ✅ FIXED - Created `src/tools/grants/grant-tracker.ts`
4. ~~**Scripts are fragmented**~~ ✅ FIXED - Created `scripts/magnolia-cli.cjs` unified CLI
5. **Quality automation not configured** - No pre-commit hooks despite being in plan
6. ~~**Competitive analysis missing**~~ ✅ FIXED - Created `docs/research/COMPETITIVE_ANALYSIS.md`
7. ~~**Market analysis missing**~~ ✅ FIXED - Created `docs/research/MARKET_ANALYSIS.md`
8. **Authentic voice not applied** - CAPABILITY_STATEMENT and COMPANY_OVERVIEW still have some formal tone

### Gaps Identified
1. **No contact/CRM tool** - Plan mentions it but no implementation
2. ~~**No deadline manager**~~ ✅ FIXED - Integrated into grant-tracker.ts
3. **No bank feed import** - OFX/QFX parsing not implemented
4. **No receipt OCR** - Mentioned but not built
5. **No depreciation tracking** - Missing from accounting tools
6. **No 1099 contractor tracking** - Missing module
7. **No HTML template for PDFs** - Still using basic md-to-pdf

### Opportunities Identified
1. **Carbone.io** - Better templating than current approach (JSON to DOCX/PDF)
2. **Marp** - Markdown to slides alternative to pptxgenjs
3. **Beancount/hledger** - Plain text accounting integration
4. ~~**Unified CLI**~~ ✅ IMPLEMENTED - `npm run generate` commands added
5. **GitHub Actions** - Automate document generation on changes
6. **Template inheritance** - Base template with product-specific extensions

### Progress This Session
- ✅ Created master data file (`data/company/master-data.json`)
- ✅ Created grant tracker tool with tests (368 tests passing)
- ✅ Created unified CLI (`scripts/magnolia-cli.cjs`)
- ✅ Added npm scripts for document generation
- ✅ Created competitive analysis (`docs/research/COMPETITIVE_ANALYSIS.md`)
- ✅ Created market analysis (`docs/research/MARKET_ANALYSIS.md`)
- ✅ Fixed test count in all documentation (356 → 368)
- ✅ Submitted NEC Accelerator application
- ✅ Submitted SAM.gov entity registration

---

## Executive Summary

This plan outlines a comprehensive approach to improving every aspect of the Magnolia Finance project. The goal is to achieve professional-grade quality across all deliverables, eliminate AI-generated patterns, and expand capabilities.

---

## Phase 1: Content Quality Audit & Refinement

### 1.1 Writing Style Standardization
**Priority:** HIGH | **Effort:** Medium

**Current Issues:**
- Inconsistent tone across documents
- AI-generated phrasing patterns (dashes, buzzwords, generic statements)
- Over-reliance on specific product name-dropping

**Research Tasks:**
- [ ] Analyze successful startup pitch decks and copy their tone
- [ ] Study YC application examples for authentic founder voice
- [ ] Review government contractor capability statements for appropriate formality

**Implementation:**
- [ ] Create master style guide with before/after examples
- [ ] Rewrite all shareable-documents using the authentic voice from NEC application
- [ ] Remove all unnecessary dashes, buzzword phrases, and generic filler
- [ ] Add concrete specifics instead of vague claims

**Files to Rewrite:**
```
shareable-documents/
├── BUSINESS_PLAN_EXECUTIVE_SUMMARY.txt
├── CAPABILITY_STATEMENT.txt
├── COMPANY_OVERVIEW.txt
├── ECOSYSTEM_OVERVIEW.txt
├── capability-statements/
├── overviews/
└── budgets/
```

### 1.2 Presentation Enhancement
**Priority:** HIGH | **Effort:** High

**Current Issues:**
- Presentations are skeleton placeholders (3-8 slides with minimal content)
- No visual design system applied
- Missing key slides (team, traction, roadmap details)

**Research Tasks:**
- [ ] Download and analyze 10+ successful startup pitch decks
- [ ] Research pptxgenjs advanced features (charts, SmartArt, animations)
- [ ] Find professional color schemes and typography pairings

**Implementation:**
- [ ] Expand Overview deck to 15-20 slides with full product details
- [ ] Expand Investor Pitch to 12-15 slides with financials and projections
- [ ] Expand Capability Statement to 8-10 slides with case studies/examples
- [ ] Create new decks: Technical Deep Dive, Product Demo, Government Sales
- [ ] Add proper charts, diagrams, and visual hierarchy

### 1.3 PDF Generation Quality
**Priority:** MEDIUM | **Effort:** Medium

**Current Issues:**
- PDFs are basic markdown conversions
- No professional formatting or branding
- Missing headers, footers, page numbers

**Research Tasks:**
- [ ] Evaluate Puppeteer + HTML/CSS for styled PDFs
- [ ] Research professional PDF templates (letterhead, margins, typography)
- [ ] Find PDF generation libraries with better design control

**Implementation:**
- [ ] Create HTML templates with proper CSS styling
- [ ] Add company branding (logo, colors, fonts)
- [ ] Include professional headers/footers with contact info
- [ ] Generate print-ready versions (proper margins, bleeds)

---

## Phase 2: Tool & Script Enhancement

### 2.1 Document Generation Scripts
**Priority:** HIGH | **Effort:** Medium

**Current Scripts:**
```
scripts/
├── generate-all.cjs
├── generate-capability-docx.cjs
├── generate-capability-pdf-v2.cjs
├── generate-overview-pdfs.cjs
├── generate-presentations.cjs
├── generate-sbir-budget.cjs
└── remove-emojis.js/py
```

**Research Tasks:**
- [ ] Research docx templating libraries (docxtemplater, officegen)
- [ ] Find professional Word/PDF templates to use as base
- [ ] Evaluate pandoc for format conversions

**Implementation:**
- [ ] Consolidate scripts into unified generation pipeline
- [ ] Add template system for consistent branding
- [ ] Create CLI with options for different output formats
- [ ] Add quality checks (spell check, style lint) to pipeline
- [ ] Generate from single source of truth (master data file)

### 2.2 Accounting Tools Expansion
**Priority:** MEDIUM | **Effort:** High

**Current Modules:**
```
src/tools/
├── accounting/    (general ledger, chart of accounts)
├── accounts/      (receivable, payable)
├── banking/       (reconciliation, transactions)
├── budgeting/     (budget management)
├── expenses/      (tracking, categorization)
├── invoicing/     (generation, tracking)
├── payroll/       (calculations, processing)
├── reporting/     (financial statements)
└── shared/        (types, utilities)
```

**Research Tasks:**
- [ ] Study GnuCash, Akaunting, InvoiceNinja APIs for feature parity
- [ ] Research IRS Schedule C requirements for proper categorization
- [ ] Find open-source tax calculation libraries
- [ ] Evaluate double-entry bookkeeping best practices

**Implementation:**
- [ ] Add tax estimation module (quarterly estimates)
- [ ] Add depreciation tracking for assets
- [ ] Add mileage/travel expense tracking
- [ ] Add 1099 contractor tracking
- [ ] Add bank feed import (OFX/QFX parsing)
- [ ] Add receipt OCR integration (Tesseract.js)
- [ ] Create dashboard/reporting CLI tool

### 2.3 New Tools to Build
**Priority:** MEDIUM | **Effort:** High

**Research Tasks:**
- [ ] Research grant application tracking systems
- [ ] Study CRM basics for investor/contact management
- [ ] Find document versioning best practices

**Implementation:**
- [ ] **Grant Tracker** - Track applications, deadlines, status, documents
- [ ] **Contact CRM** - Investors, mentors, partners, customers
- [ ] **Document Version Control** - Track changes to key documents
- [ ] **Deadline Manager** - Upcoming dates, reminders, checklists
- [ ] **Financial Dashboard** - Real-time business health metrics

---

## Phase 3: Research & Intelligence

### 3.1 Competitive Intelligence
**Priority:** MEDIUM | **Effort:** Low

**Research Tasks:**
- [ ] Deep dive on competitor pricing models
- [ ] Analyze competitor marketing copy and positioning
- [ ] Track competitor funding announcements
- [ ] Document feature comparison matrix

**Output:**
- [ ] Create `/docs/research/COMPETITIVE_ANALYSIS.md`
- [ ] Update pitch materials with differentiation points

### 3.2 Market Research
**Priority:** MEDIUM | **Effort:** Medium

**Research Tasks:**
- [ ] Research TAM/SAM/SOM for each product
- [ ] Find industry reports on hosting, security, AI tools markets
- [ ] Identify target customer segments and personas
- [ ] Research pricing sensitivity and willingness to pay

**Output:**
- [ ] Create `/docs/research/MARKET_ANALYSIS.md`
- [ ] Update financial projections with market data

### 3.3 Funding Landscape
**Priority:** HIGH | **Effort:** Medium

**Research Tasks:**
- [ ] Research all Tennessee-specific funding programs
- [ ] Identify SBIR/STTR opportunities by agency
- [ ] Find angel investor networks in Nashville
- [ ] Research accelerator programs nationwide

**Output:**
- [ ] Expand `/docs/phase5-funding/` with detailed opportunities
- [ ] Create application calendar with all deadlines

---

## Phase 4: Infrastructure & Automation

### 4.1 Quality Automation
**Priority:** MEDIUM | **Effort:** Low

**Implementation:**
- [ ] Add pre-commit hooks for spell checking
- [ ] Add markdown linting to CI
- [ ] Automate PDF/PPTX generation on document changes
- [ ] Add link checking for all URLs in docs

### 4.2 Template System
**Priority:** HIGH | **Effort:** Medium

**Implementation:**
- [ ] Create master data file with all company info (single source of truth)
- [ ] Build template engine that populates all documents from master data
- [ ] Ensure one change propagates everywhere
- [ ] Add validation for required fields

### 4.3 Testing Expansion
**Priority:** LOW | **Effort:** Medium

**Current:** 368 tests passing

**Implementation:**
- [ ] Add integration tests for document generation
- [ ] Add snapshot tests for generated content
- [ ] Add E2E tests for accounting workflows

---

## Phase 5: Visual Assets & Branding

### 5.1 Diagram Enhancement
**Priority:** MEDIUM | **Effort:** Medium

**Current Assets:**
```
shareable-documents/branding/
├── logo/
├── assets/diagrams/
└── design-system/
```

**Research Tasks:**
- [ ] Research D3.js for interactive diagrams
- [ ] Find professional diagram templates
- [ ] Study information design principles

**Implementation:**
- [ ] Create product architecture diagrams for each product
- [ ] Create customer journey diagrams
- [ ] Create pricing tier comparison visuals
- [ ] Create timeline/roadmap graphics

### 5.2 Brand Assets
**Priority:** LOW | **Effort:** Medium

**Implementation:**
- [ ] Create icon set for products
- [ ] Create social media templates
- [ ] Create email signature template
- [ ] Create letterhead template

---

## Execution Priority Matrix

| Task | Priority | Effort | Impact | Order |
|------|----------|--------|--------|-------|
| Rewrite shareable docs with authentic voice | HIGH | Medium | HIGH | 1 |
| Expand presentations to full content | HIGH | High | HIGH | 2 |
| Create master data single source of truth | HIGH | Medium | HIGH | 3 |
| Funding landscape research | HIGH | Medium | HIGH | 4 |
| PDF generation with professional styling | MEDIUM | Medium | MEDIUM | 5 |
| Consolidate generation scripts | MEDIUM | Medium | MEDIUM | 6 |
| Accounting tools expansion | MEDIUM | High | MEDIUM | 7 |
| Grant/deadline tracker tool | MEDIUM | Medium | HIGH | 8 |
| Competitive analysis | MEDIUM | Low | MEDIUM | 9 |
| Visual assets enhancement | MEDIUM | Medium | LOW | 10 |

---

## Immediate Next Actions

1. **TODAY:** Rewrite CAPABILITY_STATEMENT.txt and COMPANY_OVERVIEW.txt with authentic voice
2. **TODAY:** Create master company data JSON file
3. **THIS WEEK:** Expand all three presentations to full professional quality
4. **THIS WEEK:** Research and document 10+ additional funding opportunities
5. **THIS WEEK:** Build grant application tracker tool

---

## Success Metrics

- [ ] All documents pass human review without "AI-generated" feel
- [ ] Presentations are 15+ slides with charts, visuals, and complete content
- [ ] Single source of truth eliminates data inconsistencies
- [ ] 20+ funding opportunities documented with deadlines
- [ ] All PDFs have professional formatting with branding
- [ ] 400+ tests passing with new tool coverage

---

## Research Resources to Explore

### Pitch Deck Examples
- YC Demo Day presentations
- Sequoia pitch deck template
- Slidebean pitch deck database

### Document Generation
- docxtemplater (Word templating)
- Carbone (Word/Excel/PDF from JSON)
- PDFKit / Puppeteer (PDF generation)
- Marp (Markdown to slides)

### Financial Tools
- Ledger CLI (plain text accounting)
- Beancount (double-entry bookkeeping)
- Fava (beancount web interface)
- hledger (Haskell accounting)

### Automation
- Husky (git hooks)
- lint-staged (pre-commit)
- Changesets (versioning)

---

*This plan will be updated as research progresses and priorities shift.*
