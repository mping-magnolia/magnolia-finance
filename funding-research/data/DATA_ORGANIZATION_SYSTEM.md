# Data Organization System

**Date**: 2026-01-07  
**Purpose**: Organize and store all funding research data systematically

---

## Directory Structure

```
funding-research/data/
├── downloaded/           # Raw downloaded files, PDFs, web pages
│   ├── fund-tennessee/
│   ├── sba/
│   ├── va-osdbu/
│   └── other/
├── organized/           # Processed and organized information
│   ├── programs/       # Program details by organization
│   ├── contacts/       # Contact information
│   ├── deadlines/      # Deadline tracking
│   └── requirements/   # Application requirements
└── DATA_ORGANIZATION_SYSTEM.md (this file)
```

---

## Data Collection Process

### Step 1: Download
- Save web pages as HTML
- Download PDFs and documents
- Capture screenshots of important information
- Store in `downloaded/[program-name]/`

### Step 2: Extract
- Extract key information from downloads
- Parse eligibility requirements
- Document application processes
- Note deadlines and dates

### Step 3: Organize
- Create structured documents in `organized/programs/`
- Update contacts database in `organized/contacts/`
- Add to deadline calendar in `organized/deadlines/`
- Document requirements in `organized/requirements/`

### Step 4: Update Database
- Update OPPORTUNITIES_DATABASE.md
- Update research status documents
- Create application checklists

---

## File Naming Convention

**Downloaded Files**:
- `[program-name]-[date]-[type].html/pdf`
- Example: `fund-tennessee-2026-01-07-homepage.html`

**Organized Files**:
- `[program-name]-program-details.md`
- `[program-name]-requirements.md`
- `[program-name]-application-checklist.md`

---

## Data to Collect for Each Program

### Required Information

1. **Program Overview**
   - Program name
   - Organization/agency
   - Website URL
   - Total funding amount
   - Program status (active/inactive)

2. **Eligibility Requirements**
   - Business type requirements
   - Location requirements
   - Size requirements
   - Industry requirements
   - Veteran status requirements
   - Other specific requirements

3. **Application Process**
   - Application method (online/paper)
   - Required documents
   - Application deadlines
   - Review timeline
   - Notification process

4. **Funding Details**
   - Amount range
   - Use of funds restrictions
   - Repayment terms (if loan)
   - Equity terms (if investment)

5. **Contact Information**
   - Program administrator
   - Phone number
   - Email address
   - Office location
   - Website contact form

6. **Important Dates**
   - Application deadlines
   - Review periods
   - Award announcements
   - Next application cycle

---

## Current Collection Status

### Fund Tennessee
- [ ] Homepage downloaded
- [ ] LendTN details extracted
- [ ] InvestTN details extracted
- [ ] AssistTN details extracted
- [ ] Application requirements documented
- [ ] Contact information collected

---

**Status**: SYSTEM CREATED - READY FOR DATA COLLECTION

