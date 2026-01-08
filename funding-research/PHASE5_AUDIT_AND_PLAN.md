# Phase 5: Grant Proposal Preparation - Audit and Revised Plan

**Date**: 2026-01-08  
**Executive Agent**: Active  
**Status**: AUDIT COMPLETE - READY FOR EXECUTION

---

## Executive Summary

This audit identifies issues, gaps, and opportunities in the original Phase 5 plan and provides a revised execution plan to address them.

---

## Part 1: Audit Findings

### Issues Identified

| # | Issue | Severity | Impact |
|---|-------|----------|--------|
| 1 | Original plan lacks specificity on which grants to prioritize | HIGH | Could waste time on wrong opportunities |
| 2 | No grant proposal templates exist | MEDIUM | Need to create from scratch |
| 3 | Phase 1 research has unchecked action items | HIGH | Prerequisites incomplete |
| 4 | No timeline for actual submissions | HIGH | No accountability |
| 5 | SAM.gov registration still pending | MEDIUM | Blocks federal opportunities |
| 6 | Original plan estimated 4 weeks but lacks daily breakdown | MEDIUM | Hard to track progress |

### Gaps Identified

| # | Gap | Description | Priority |
|---|-----|-------------|----------|
| 1 | Missing: Grant narrative templates | Need standard sections for all proposals | HIGH |
| 2 | Missing: Budget template | Standardized budget format for applications | HIGH |
| 3 | Missing: Program-specific applications | No actual applications drafted | HIGH |
| 4 | Missing: Eligibility quiz results | Fund Tennessee quiz not completed | HIGH |
| 5 | Missing: CDFI lender list | Don't know which lenders to approach | MEDIUM |
| 6 | Missing: Contact log | No tracking of outreach attempts | MEDIUM |
| 7 | Missing: Deadline calendar | No automated tracking | LOW |

### Opportunities Identified

| # | Opportunity | Description | Value |
|---|-------------|-------------|-------|
| 1 | AssistTN is FREE | Technical assistance at no cost - should do first | HIGH |
| 2 | SDVOSB status | Veteran preference on multiple programs | HIGH |
| 3 | Existing business plan | Phase 2 deliverables can be reused | HIGH |
| 4 | Marketing materials ready | Phase 4 pitch deck/capability statement ready | HIGH |
| 5 | Multiple funding paths | Can pursue loans, grants, and equity simultaneously | MEDIUM |
| 6 | Bundling strategy | AssistTN → LendTN → InvestTN is designed pathway | MEDIUM |

---

## Part 2: Root Cause Analysis

### Why These Issues Exist

1. **Phase 1 focused on research, not action** - Identified opportunities but didn't close the loop
2. **No "application execution" phase was defined** - Gap between research and submission
3. **User actions required** - Some items need human intervention (eligibility quiz, SAM.gov)
4. **Template creation deferred** - Focused on business plan, not grant-specific documents

### Critical Path Dependencies

```
SAM.gov Registration (User) ──┬──→ Federal Grants
                              └──→ Federal Contracts

Fund Tennessee Quiz (User) ───────→ AssistTN → LendTN → InvestTN

Phase 2 Business Plan ────────────→ All Applications (READY ✓)

Phase 4 Marketing Materials ──────→ Pitch Decks/Capability (READY ✓)
```

---

## Part 3: Revised Phase 5 Plan

### Objective

Create and submit 5 grant/funding applications within 3 weeks.

### Success Criteria

- [ ] 5 applications submitted or ready for user submission
- [ ] Grant narrative templates created and reusable
- [ ] Budget templates created and reusable
- [ ] Contact log established and maintained
- [ ] User action items clearly documented with instructions

---

### Week 1: Foundation and Templates (Days 1-5)

#### Day 1: Grant Writing Infrastructure

**Deliverables**:
1. Create `phase5-grant-proposals/` directory structure
2. Create master grant narrative template
3. Create standardized budget template
4. Create contact log spreadsheet
5. Document all user action items

**Structure to Create**:
```
phase5-grant-proposals/
├── templates/
│   ├── grant-narrative-template.md
│   ├── budget-template.csv
│   └── contact-log.csv
├── applications/
│   ├── fund-tennessee-assisttn/
│   ├── fund-tennessee-lendtn/
│   ├── sba-microloan/
│   ├── va-osdbu/
│   └── sba-community-advantage/
├── USER_ACTION_ITEMS.md
└── PHASE5_PROGRESS.md
```

#### Day 2: Fund Tennessee Applications

**Deliverables**:
1. AssistTN application package (user-ready)
2. LendTN application narrative
3. CDFI lender research and selection guide

**AssistTN Priority**: This is FREE and prepares for other applications

#### Day 3: SBA Loan Applications

**Deliverables**:
1. SBA Microloan application narrative
2. SBA Community Advantage application narrative
3. Lender contact list for Nashville area

#### Day 4: Federal/Veteran Applications

**Deliverables**:
1. VA OSDBU registration guide
2. SDVOSB capability statement (government format)
3. SAM.gov completion checklist

#### Day 5: Review and Finalization

**Deliverables**:
1. All templates finalized
2. All Week 1 applications reviewed
3. User action items documented
4. Progress report

---

### Week 2: Application Completion (Days 6-10)

#### Days 6-7: Complete All Application Packages

- Finalize all narrative sections
- Complete all budget justifications
- Prepare supporting document checklists
- Create submission instructions

#### Days 8-9: Quality Review

- Cross-check against Phase 2 business plan
- Verify all financial data matches
- Proofread all narratives
- Test all document links

#### Day 10: User Handoff Package

**Deliverables**:
1. Complete application packages for all 5 opportunities
2. Step-by-step submission instructions
3. Required document checklists
4. Expected timeline for each

---

### Week 3: Submission Support (Days 11-15)

#### Focus: Support user through actual submissions

- Monitor for questions
- Provide additional documentation as needed
- Track submission status
- Prepare follow-up materials

---

## Part 4: Priority Applications

### Tier 1: Immediate (Week 1)

| Application | Type | Amount | Timeline | Complexity |
|-------------|------|--------|----------|------------|
| Fund Tennessee AssistTN | Free Technical Assistance | $0 (free services) | Rolling | LOW |
| SBA Microloan | Loan | Up to $50,000 | 30-60 days | MEDIUM |

### Tier 2: Short-Term (Week 2)

| Application | Type | Amount | Timeline | Complexity |
|-------------|------|--------|----------|------------|
| Fund Tennessee LendTN | Loan | Varies by CDFI | 60-90 days | MEDIUM |
| SBA Community Advantage | Loan | Up to $250,000 | 60-90 days | MEDIUM |

### Tier 3: After SAM.gov (Pending User Action)

| Application | Type | Amount | Timeline | Complexity |
|-------------|------|--------|----------|------------|
| VA OSDBU Programs | Contract | Varies | Ongoing | HIGH |
| Federal SDVOSB Set-Asides | Contract | Varies | Ongoing | HIGH |

---

## Part 5: User Action Items

### CRITICAL - Must Be Done by User

| # | Action | Why User | Deadline | Instructions |
|---|--------|----------|----------|--------------|
| 1 | Take Fund Tennessee Eligibility Quiz | Requires personal attestation | ASAP | Go to https://fundtennessee.org/quiz/ |
| 2 | Complete SAM.gov Registration | Legal entity registration | Within 2 weeks | Follow SAM_GOV_DOWNLOAD_GUIDE.md |
| 3 | Contact TSBDC Nashville | Schedule consultation | Within 1 week | Call or email - details provided |
| 4 | Sign loan applications | Legal signature required | When ready | Review packages, sign, submit |
| 5 | Provide missing financial docs | Only user has access | As needed | Bank statements, tax returns |

---

## Part 6: Reusable Assets from Previous Phases

### From Phase 2 (Business Planning)

| Asset | Location | Reuse For |
|-------|----------|-----------|
| Business Plan | `phase2-business-planning/BUSINESS_PLAN.md` | All applications |
| Financial Projections | `phase2-business-planning/FINANCIAL_PROJECTIONS.md` | Budget justifications |
| Market Analysis | `phase2-business-planning/MARKET_ANALYSIS_REPORT.md` | Grant narratives |
| Financial Workbook | `phase2-business-planning/*.csv` | Loan applications |

### From Phase 3 (Information Gathering)

| Asset | Location | Reuse For |
|-------|----------|-----------|
| Business documents | `phase3-information-gathering/business-docs/` | All applications |
| Financial documents | `phase3-information-gathering/financial-docs/` | Loan applications |
| Veteran documents | `phase3-information-gathering/veteran-docs/` | SDVOSB applications |

### From Phase 4 (Marketing Materials)

| Asset | Location | Reuse For |
|-------|----------|-----------|
| Capability Statement | `phase4-marketing-materials/output/*.pdf` | Contract applications |
| Investor Pitch Deck | `phase4-marketing-materials/output/*.pptx` | InvestTN application |
| Company Overview | `phase4-marketing-materials/output/*.pptx` | All applications |

---

## Part 7: Metrics and Tracking

### Weekly Metrics

| Metric | Week 1 Target | Week 2 Target | Week 3 Target |
|--------|---------------|---------------|---------------|
| Templates Created | 3 | 3 | 0 |
| Applications Drafted | 2 | 3 | 0 |
| Applications Submitted | 0 | 0 | 5 (user) |
| User Actions Completed | 2 | 2 | 1 |

### Quality Criteria

- [ ] All narratives align with business plan
- [ ] All financial data matches projections
- [ ] All applications include required documents
- [ ] All submission instructions are clear and complete

---

## Part 8: Risk Mitigation

| Risk | Likelihood | Impact | Mitigation |
|------|------------|--------|------------|
| User doesn't complete SAM.gov | MEDIUM | HIGH | Focus on non-federal opportunities first |
| Loan denial | MEDIUM | MEDIUM | Apply to multiple programs |
| Missing documents | LOW | MEDIUM | Clear checklists provided |
| Missed deadlines | LOW | HIGH | Most programs are rolling admission |

---

## Execution Start

**Status**: READY TO BEGIN  
**First Deliverable**: Phase 5 directory structure and templates  
**Estimated Completion**: 3 weeks (15 business days)

---

**Audit Complete**: 2026-01-08  
**Plan Approved**: Ready for execution  
**Next Action**: Create infrastructure and begin Week 1 deliverables
