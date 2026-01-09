# Magnolia Cloud - Pending Tasks Tracker

**Last Updated**: 2026-01-09 02:00 UTC  
**Purpose**: Consolidated list of all pending, deferred, and future work items

**R&D Improvement Plan**: See `/docs/RND_IMPROVEMENT_PLAN.md` for comprehensive enhancement roadmap

---

## COMPLETED THIS SESSION (2026-01-09)

### Infrastructure Improvements ✅
- [x] Created master data file (`data/company/master-data.json`) - single source of truth
- [x] Created grant tracker tool (`src/tools/grants/grant-tracker.ts`) with 12 new tests
- [x] Created unified CLI (`scripts/magnolia-cli.cjs`) for document generation
- [x] Added npm scripts: `generate`, `generate:presentations`, `generate:pdfs`, `generate:clean`
- [x] Created competitive analysis (`docs/research/COMPETITIVE_ANALYSIS.md`)
- [x] Created market analysis (`docs/research/MARKET_ANALYSIS.md`)
- [x] Fixed test counts across all documentation (368 tests passing)
- [x] All 368 tests passing

### Applications Submitted ✅
- [x] SAM.gov Entity Registration - SUBMITTED 2026-01-08
- [x] Nashville EC Accelerator - SUBMITTED 2026-01-08

---

## IMMEDIATE PRIORITY (This Session)

### 1. Presentation Enhancement ✅ COMPLETE
**Status**: COMPLETED 2026-01-08
**Files**:
- `shareable-documents/presentations/Magnolia_Cloud_Overview.pptx` (10 slides)
- `shareable-documents/presentations/Magnolia_Cloud_Investor_Pitch.pptx` (8 slides)
- `shareable-documents/presentations/Magnolia_Cloud_Capability_Statement.pptx` (6 slides)

**Completed Enhancements**:
- [x] Comprehensive slide content with full ecosystem details
- [x] Professional visual design with brand colors
- [x] Market opportunity and TAM/SAM/SOM data
- [x] Technology stack details
- [x] Team/leadership slides
- [x] Contact information and call-to-action slides

---

## PENDING USER ACTIONS

### 2. SAM.gov Full Activation
**Status**: Registration SUBMITTED (2026-01-08)
**Expected**: ~2026-01-18 (7-10 business days for IRS validation)
**Blocks**:
- CAGE Code assignment
- Federal contracting eligibility
- SDVOSB self-certification
- VA OSDBU program access

### 3. LendTN Application
**Status**: USER TO COMPLETE
**Priority**: HIGH
**Amount**: Up to $350,000
**Notes**: User indicated will complete later

### 4. TSBDC Consultation
**Status**: TO SCHEDULE
**Priority**: MEDIUM
**Action**: Schedule free business counseling appointment

---

## PHASE 5: GRANT PROPOSALS (Not Started)

### Templates Created ✅
- `funding-research/templates/us-sbir/SBIR_PHASE1_TEMPLATE.md`
- `funding-research/templates/us-sbir/NSF_PROJECT_PITCH_TEMPLATE.md`

### Applications to Prepare
| Program | Status | Priority | Blocks |
|---------|--------|----------|--------|
| SBA Microloan | Templates Ready | HIGH | Personal financial statement |
| SBA Community Advantage | Templates Ready | HIGH | SAM.gov activation |
| VA OSDBU (Vets First) | Package Started | HIGH | SAM.gov activation |
| SBIR/STTR | Future | MEDIUM | SAM.gov + technical proposal |

### Documents Needed
- [ ] Personal financial statement (user to provide)
- [ ] CEO biography (formal version)
- [ ] Technical qualifications document
- [ ] Current/pending support documentation

---

## PHASE 6: CONTRACT PREPARATION (Not Started)

### Deliverables Needed
- [ ] Federal capability statement (SAM.gov format)
- [ ] State capability statement (Edison format)
- [ ] Past performance documentation
- [ ] Rate schedules
- [ ] GSA Schedule preparation (if pursuing)
- [ ] Contract response templates

### Dependencies
- SAM.gov full activation
- Edison already approved (ID: 0000062035)

---

## DEFERRED ITEMS (Phase 4)

### Technical Portfolio
**Reason**: Deferred until UI/UX improvements complete
- [ ] Architecture diagrams (embedded in products)
- [ ] Professional screenshots (after product UI polish)
- [ ] Portfolio/work samples
- [ ] Case studies
- [ ] Demo videos

### Website Deployment
**Status**: DEFERRED (local development complete)
**Infrastructure**: AWS ready (magnoliacloud.net in Route 53)
**Action**: Deploy when site quality-reviewed and ready

---

## QUALITY IMPROVEMENTS (Optional)

### Documentation
- [ ] Run prose-lint on all marketing materials
- [ ] Standardize formatting across all documents
- [ ] Update outdated status references

### Presentations
- [ ] Add data visualizations
- [ ] Include market size charts
- [ ] Add competitive analysis slides
- [ ] Professional design polish

### Website
- [ ] CSRF comprehensive testing (6 scenarios)
- [ ] Lighthouse performance audit
- [ ] Accessibility testing
- [ ] Mobile responsiveness verification

---

## REGISTRATIONS STATUS

| Registration | Status | ID/Details |
|--------------|--------|------------|
| SAM.gov | ✅ SUBMITTED | UEI: QP29PKEBT8F4 |
| Edison (TN) | ✅ APPROVED | ID: 0000062035 |
| EIN | ✅ ACTIVE | 39-3450584 |
| CAGE Code | ⏳ PENDING | Assigned after IRS validation |
| SDVOSB | ⏳ PENDING | After SAM.gov complete |
| DSBS (SBA) | ⏳ PENDING | After SAM.gov complete |

---

## FUNDING OPPORTUNITIES PIPELINE

### Tier 1: Ready Now
1. **LendTN** - State loan guarantee ($350K) - USER ACTION
2. **SBA Microloan** - Up to $50K - Templates ready
3. **SBA Community Advantage** - Up to $350K - Templates ready

### Tier 2: After SAM.gov
4. **VA OSDBU** - Federal set-asides - Package started
5. **Federal contracts** - Via SAM.gov

### Tier 3: Future
6. **SBIR/STTR** - R&D grants ($50K-$2M)
7. **Angel investors** - Pitch deck ready
8. **LaunchTN** - TN startup network

---

## NEXT SESSION RECOMMENDATIONS

### If User Available (30 min)
1. Complete LendTN interest form
2. Schedule TSBDC consultation

### If Agent Work Only
1. Enhance presentation content
2. Complete Phase 5 grant templates
3. Create Phase 6 contract templates
4. Run quality checks on all documentation

---

## FILES REFERENCE

### Key Status Files
- `MASTER_PROJECT_STATUS.md` - Overall project status
- `FUNDING_OPPORTUNITIES_TRACKER.md` - Funding pipeline
- `PROJECT_PLAN.md` - Codebase project (COMPLETE)

### Marketing Materials
- `shareable-documents/` - Finished outputs
- `funding-research/phase4-marketing-materials/output/` - Generated PDFs/PPTXs

### Templates
- `funding-research/templates/us-sbir/` - SBIR templates
- `funding-research/phase5-grant-proposals/templates/` - Grant templates

---

**Next Review**: Next session or upon SAM.gov activation
