# Agent Prompt: Magnolia Finance Project Setup

**Purpose**: Set up Magnolia Finance orchestration agents project following the successful Magnolia-Marketing foundation pattern.

**Reference Project**: `../Magnolia-Marketing` - Use this as a template for structure and approach.

**Executive Agent Role**: This document is maintained and executed by the Executive Agent, responsible for:
- Strategic planning and project oversight
- Quality assurance and documentation auditing
- Risk identification and mitigation
- Coordinating multi-agent workflows
- Validating completion criteria and success metrics
- Ensuring consistency with established patterns

---

## Project Overview

Create a new project at `../Magnolia-Finance` that extends the `magnolia-orchestration` framework with specialized finance agents for:

- **Grant Research**: Finding and evaluating funding opportunities
- **Grant Writing**: Drafting grant proposals and applications
- **Business Finance**: Financial planning, analysis, and strategy
- **Funding Opportunities**: Research and analysis of various funding sources
- **Business Plans**: Comprehensive business plan creation
- **Presentations**: Financial presentations and pitch decks
- **Financial Analysis**: Budget analysis, forecasting, financial modeling

## Critical Requirements

### 1. Foundation Setup (Phase 1)

Follow the exact pattern from `Magnolia-Marketing` Phase 1:

**A. Dependency Setup**
- Use npm link to connect to `magnolia-orchestration` (see `../Magnolia-Marketing/docs/INTEGRATION_GUIDE.md`)
- Verify TypeScript can resolve types
- Test import of BaseAgent and related types

**B. Error Hierarchy**
- Create `src/shared/errors/` with finance-specific errors:
  - `base.ts` - Extends AppError from magnolia-orchestration
  - `grant.ts` - GrantResearchError, GrantWritingError, GrantApplicationError
  - `finance.ts` - FinancialAnalysisError, BudgetError, ForecastingError
  - `business-plan.ts` - BusinessPlanError, SectionError
  - `funding.ts` - FundingOpportunityError, EligibilityError
  - `presentation.ts` - PresentationError, SlideGenerationError
  - `index.ts` - Barrel export
- All errors must extend from AppError (see `../Magnolia-Marketing/src/shared/errors/base.ts`)

**C. Configuration Constants**
- Create `src/config/constants.ts` with:
  - **Size Limits**:
    - `MAX_GRANT_PROPOSAL_SIZE = 500_000` (bytes) - Maximum grant proposal document size
    - `MAX_BUSINESS_PLAN_SIZE = 1_000_000` (bytes) - Maximum business plan document size
    - `MAX_PRESENTATION_SIZE = 10_000_000` (bytes) - Maximum presentation file size (includes images/assets)
    - `MAX_FINANCIAL_MODEL_SIZE = 500_000` (bytes) - Maximum financial model file size
  - **Step Budgets**:
    - `MAX_ANALYSIS_STEPS = 2` - Prevent analysis paralysis, force action after 2 analysis-only steps
    - `MAX_RESEARCH_ITERATIONS = 5` - Maximum grant research iterations before recommending action
    - `MAX_REVISION_ROUNDS = 3` - Maximum proposal revision rounds
  - **Cache TTLs** (in milliseconds):
    - `GRANT_OPPORTUNITIES_CACHE_TTL = 86_400_000` (24 hours)
    - `FUNDING_DATABASE_CACHE_TTL = 604_800_000` (7 days)
    - `ELIGIBILITY_CHECK_CACHE_TTL = 3_600_000` (1 hour)
    - `FINANCIAL_DATA_CACHE_TTL = 3_600_000` (1 hour)
  - **Quality Metrics**:
    - `TARGET_GRANT_SUCCESS_RATE = 0.25` (25% - realistic for competitive grants)
    - `MIN_PROPOSAL_QUALITY_SCORE = 0.75` (75% - minimum acceptable quality threshold)
    - `MIN_BUSINESS_PLAN_COMPLETENESS = 0.90` (90% - required sections must be complete)
    - `MIN_PRESENTATION_SLIDE_COUNT = 8` - Minimum slides for a complete presentation
- Follow pattern from `../Magnolia-Marketing/src/config/constants.ts`

**D. Test Infrastructure**
- Create `tests/utils/test-helpers.ts` and `tests/utils/mocks.ts`
- Set up integration test structure in `tests/integration/setup.test.ts`
- Create unit tests for errors and constants
- Follow structure from `../Magnolia-Marketing/tests/`

**E. Integration Verification**
- Create integration tests that verify:
  - BaseAgent can be imported and extended
  - Memory System API (getSession) works
  - Learning System API (beforeAction/afterAction) works
  - Error classes extend AppError correctly
- See `../Magnolia-Marketing/tests/integration/setup.test.ts` for reference

### 2. Documentation Setup

**A. Project Plan**
- Create `PROJECT_PLAN.md` based on `../Magnolia-Marketing/PROJECT_PLAN.md`
- Adapt agent specifications for finance use cases:
  - **GrantResearchAgent**: Research funding opportunities, evaluate eligibility, track deadlines
  - **GrantWritingAgent**: Draft proposals, write narratives, compile application materials
  - **BusinessFinanceAgent**: Financial analysis, budgeting, forecasting, financial modeling
  - **BusinessPlanAgent**: Create comprehensive business plans with financial projections
  - **FundingAgent**: Research and analyze various funding sources (grants, loans, equity, etc.)
  - **PresentationAgent**: Create financial presentations and pitch decks
- Include same development principles, quality metrics, and risk mitigation

**B. API Documentation**
- Reference `../Magnolia-Marketing/docs/API_REFERENCE.md` (same APIs apply)
- Create `docs/INTEGRATION_GUIDE.md` based on marketing version
- Note: All API signatures are the same, just reference the marketing docs

**C. Quick Reference**
- Create `docs/BASE_AGENT_API.md` for quick API reference

### 3. Agent Specifications (For Phase 2 Planning)

**Grant Research Agent**
- **Capabilities**: grant-discovery, eligibility-evaluation, deadline-tracking, opportunity-ranking
- **Memory**: Store grant opportunities in long-term memory, track research history in episodic
- **Tools**: Grant database search, eligibility checker, deadline tracker
- **Handoffs**: GrantWritingAgent (when proposal needed), FundingAgent (for alternatives)

**Grant Writing Agent**
- **Capabilities**: proposal-writing, narrative-generation, budget-creation, application-compilation
- **Memory**: Store grant templates in long-term, track successful proposals in episodic
- **Tools**: Template manager, narrative generator, budget builder, compliance checker
- **Handoffs**: BusinessPlanAgent (if full plan needed), PresentationAgent (for pitches)

**Business Finance Agent**
- **Capabilities**: financial-analysis, budgeting, forecasting, financial-modeling, cash-flow-analysis
- **Memory**: Store financial models in long-term, track analysis results in episodic
- **Tools**: Financial calculator, budget analyzer, forecast generator, model builder
- **Handoffs**: BusinessPlanAgent (for financial sections), PresentationAgent (for financial slides)

**Business Plan Agent**
- **Capabilities**: plan-creation, section-writing, financial-projections, market-analysis
- **Memory**: Store plan templates in long-term, track plan versions in episodic
- **Tools**: Section generator, template manager, projection calculator, market researcher
- **Handoffs**: PresentationAgent (for plan presentations), GrantWritingAgent (for grant-specific plans)

**Funding Agent**
- **Capabilities**: funding-research, source-comparison, eligibility-analysis, opportunity-matching
- **Memory**: Store funding databases in long-term, track research in episodic
- **Tools**: Funding database search, comparison tool, eligibility matcher
- **Handoffs**: GrantResearchAgent, BusinessPlanAgent

**Presentation Agent**
- **Capabilities**: slide-generation, presentation-creation, visual-design, pitch-deck-creation
- **Memory**: Store presentation templates in long-term, track successful presentations in episodic
- **Tools**: Slide generator, template manager, visual designer
- **Handoffs**: None (final output)

## Key Principles (From Marketing Project)

1. **Modular Design**: All files <500 lines, clear separation of concerns
2. **Error Handling**: Complete error hierarchy from day one, consistent patterns
3. **Memory Safety**: Size limits, cache management, resource cleanup
4. **Testing**: Test-driven, 80%+ unit coverage, comprehensive integration tests
5. **Analysis Paralysis Prevention**: MAX_ANALYSIS_STEPS = 2, action triggers
6. **Integration First**: Verify all APIs work before building agents

## Risk Management

### Identified Risks

1. **Path Resolution Issues**
   - **Risk**: Relative paths (`../Magnolia-Marketing`) may break if project is moved
   - **Mitigation**: Use absolute paths or environment variables for critical references
   - **Status**: Monitor during setup

2. **Dependency Version Mismatches**
   - **Risk**: magnolia-orchestration may have breaking changes
   - **Mitigation**: Pin dependency versions, test integration early
   - **Status**: Validate during npm link setup

3. **Scope Creep**
   - **Risk**: Agent specifications may expand beyond initial scope
   - **Mitigation**: Stick to Phase 1 foundation only, defer agent implementation to Phase 2
   - **Status**: Executive Agent to enforce phase boundaries

4. **Incomplete Reference Documentation**
   - **Risk**: Marketing project may have undocumented patterns
   - **Mitigation**: Review actual source code, not just docs
   - **Status**: Validate all referenced files exist

5. **Test Infrastructure Complexity**
   - **Risk**: Complex test setup may delay foundation completion
   - **Mitigation**: Start with minimal working tests, expand iteratively
   - **Status**: Follow marketing project test patterns exactly

### Validation Checkpoints

- **Checkpoint 1**: After directory structure - verify all paths exist
- **Checkpoint 2**: After npm link - verify imports work, run test import script
- **Checkpoint 3**: After error hierarchy - verify all errors extend AppError
- **Checkpoint 4**: After constants - verify all values are defined and tested
- **Checkpoint 5**: After test infrastructure - verify tests can run
- **Checkpoint 6**: Final - all success criteria met before Phase 2

## File Structure

Follow this structure (mirror `../Magnolia-Marketing`):

```
Magnolia-Finance/
├── src/
│   ├── agents/
│   │   ├── grant-research/
│   │   ├── grant-writing/
│   │   ├── business-finance/
│   │   ├── business-plan/
│   │   ├── funding/
│   │   └── presentation/
│   ├── shared/
│   │   ├── errors/
│   │   ├── models/
│   │   ├── types/
│   │   └── utils/
│   ├── config/
│   ├── tools/
│   └── index.ts
├── tests/
│   ├── unit/
│   ├── integration/
│   ├── e2e/
│   └── utils/
├── docs/
│   ├── API_REFERENCE.md (reference marketing version)
│   ├── INTEGRATION_GUIDE.md
│   ├── BASE_AGENT_API.md
│   └── ARCHITECTURE.md
├── .ai-agents/
│   ├── executive/
│   └── evidence/
├── package.json
├── tsconfig.json
├── vitest.config.ts
├── PROJECT_PLAN.md
├── IMPLEMENTATION_ROADMAP.md
└── README.md
```

## Executive Agent Workflow

### Phase 0: Pre-Setup Audit (Executive Agent)

Before beginning implementation, the Executive Agent should:

1. **Reference Project Validation**
   - Verify `../Magnolia-Marketing` exists and is accessible
   - Review `../Magnolia-Marketing/PROJECT_PLAN.md` for patterns
   - Check `../Magnolia-Marketing/src/shared/errors/base.ts` structure
   - Verify `../Magnolia-Marketing/docs/INTEGRATION_GUIDE.md` exists
   - Confirm `../magnolia-orchestration` is accessible for npm linking

2. **Environment Validation**
   - Verify Node.js and npm are installed
   - Check TypeScript is available
   - Confirm git is initialized in parent directory (if using version control)
   - Validate workspace structure

3. **Risk Assessment**
   - Identify potential path resolution issues (relative paths)
   - Note any missing dependencies in reference project
   - Flag potential integration points that may need updates
   - Document any deviations from marketing project structure

4. **Plan Validation**
   - Review this AGENT_PROMPT.md for completeness
   - Verify all referenced files exist in marketing project
   - Confirm agent specifications align with business requirements
   - Validate success criteria are measurable

### Phase 1 Checklist (Order Matters)

**Foundation Setup**:
- [ ] Create project directory structure (all directories from File Structure section)
- [ ] Initialize git repository (if using version control)
  - [ ] Create `.gitignore` (mirror marketing project)
  - [ ] Initial commit with structure only
- [ ] Initialize package.json (name: "magnolia-finance", version: "0.1.0")
  - [ ] Add dependencies: typescript, vitest, @types/node
  - [ ] Add scripts: build, test, test:watch, lint
  - [ ] Set up npm link to magnolia-orchestration
- [ ] Set up TypeScript configuration (mirror marketing `tsconfig.json`)
  - [ ] Verify paths resolve correctly
  - [ ] Test TypeScript compilation
- [ ] Set up Vitest configuration (mirror marketing `vitest.config.ts`)
  - [ ] Configure test paths
  - [ ] Set up coverage reporting

**Error Hierarchy**:
- [ ] Create `src/shared/errors/base.ts` - Extends AppError from magnolia-orchestration
- [ ] Create `src/shared/errors/grant.ts` - GrantResearchError, GrantWritingError, GrantApplicationError
- [ ] Create `src/shared/errors/finance.ts` - FinancialAnalysisError, BudgetError, ForecastingError
- [ ] Create `src/shared/errors/business-plan.ts` - BusinessPlanError, SectionError
- [ ] Create `src/shared/errors/funding.ts` - FundingOpportunityError, EligibilityError
- [ ] Create `src/shared/errors/presentation.ts` - PresentationError, SlideGenerationError
- [ ] Create `src/shared/errors/index.ts` - Barrel export for all errors
- [ ] Verify all errors extend AppError correctly (unit tests)

**Configuration**:
- [ ] Create `src/config/constants.ts` with all constants listed above
- [ ] Create unit tests for constants (verify values, types)
- [ ] Document each constant with JSDoc comments

**Test Infrastructure**:
- [ ] Create `tests/utils/test-helpers.ts` with utility functions
- [ ] Create `tests/utils/mocks.ts` with mock implementations
- [ ] Create `tests/integration/setup.test.ts` - Integration test structure
- [ ] Create unit tests for error classes (tests/unit/errors/)
  - [ ] Test each error class extends AppError correctly
  - [ ] Test error constructors and message handling
  - [ ] Test error context and cause propagation
- [ ] Create unit tests for constants (tests/unit/config/)
  - [ ] Verify all constant values are correct
  - [ ] Verify constant types match specifications
  - [ ] Test constant usage in size validation
- [ ] Verify test count meets threshold (target: 40+ tests minimum)

**Integration Verification**:
- [ ] Test BaseAgent import and extension
  - [ ] Verify BaseAgent can be imported from magnolia-orchestration
  - [ ] Create test class extending BaseAgent
  - [ ] Verify BaseAgent methods are accessible
- [ ] Test Memory System API (getSession) integration
  - [ ] Verify getSession() can be called
  - [ ] Test session creation and retrieval
  - [ ] Verify session storage works (store/retrieve data)
  - [ ] Test session cleanup
- [ ] Test Learning System API (beforeAction/afterAction) integration
  - [ ] Verify beforeAction hook can be registered
  - [ ] Verify afterAction hook can be registered
  - [ ] Test hooks execute correctly during agent actions
  - [ ] Verify hook context and parameters are passed correctly
- [ ] Verify error classes extend AppError correctly
  - [ ] Test error instanceof AppError
  - [ ] Verify error properties (type, severity, code)
  - [ ] Test error serialization
- [ ] All integration tests passing
- [ ] Integration tests verify actual API functionality (not just imports)

**Documentation**:
- [ ] Create `PROJECT_PLAN.md` with finance-specific agent specifications
- [ ] Create `docs/INTEGRATION_GUIDE.md` based on marketing version
- [ ] Create `docs/BASE_AGENT_API.md` for quick API reference
- [ ] Create `README.md` with project overview and quick start
- [ ] Create `IMPLEMENTATION_ROADMAP.md` with phase breakdown (if needed)

**Final Validation**:
- [ ] Run full test suite (all tests passing)
- [ ] TypeScript compilation passes with no errors (`npx tsc --noEmit`)
- [ ] npm link verified working (can import from magnolia-orchestration)
- [ ] All files under 500 lines (modular design)
  - [ ] Verify file line counts: `find src tests -name "*.ts" -exec wc -l {} \;`
  - [ ] Refactor any files exceeding 500 lines
- [ ] Test coverage verification
  - [ ] Run coverage report: `npm run test:coverage`
  - [ ] Verify coverage ≥80% for core modules (src/shared/errors/, src/config/)
  - [ ] Document coverage results in evidence file
  - [ ] Address any coverage gaps if below threshold
- [ ] Test count verification
  - [ ] Verify test count ≥40 tests total
  - [ ] Document test count in evidence file
- [ ] Evidence file creation (use template from `.ai-agents/evidence/templates/`)
  - [ ] Create `.ai-agents/evidence/directory-structure-complete.md`
  - [ ] Create `.ai-agents/evidence/npm-link-verified.md`
  - [ ] Create `.ai-agents/evidence/error-hierarchy-complete.md`
  - [ ] Create `.ai-agents/evidence/config-constants-complete.md`
  - [ ] Create `.ai-agents/evidence/test-infrastructure-complete.md`
  - [ ] Create `.ai-agents/evidence/integration-tests-passing.md`
  - [ ] Create `.ai-agents/evidence/documentation-complete.md`
  - [ ] Create `.ai-agents/evidence/phase1-complete.md` (final completion report)

## Critical Files to Reference

From `../Magnolia-Marketing`:
- `src/shared/errors/base.ts` - Error base class pattern
- `src/config/constants.ts` - Configuration pattern
- `tests/integration/setup.test.ts` - Integration test pattern
- `docs/API_REFERENCE.md` - API documentation (use as reference)
- `docs/INTEGRATION_GUIDE.md` - Integration setup (use as reference)
- `PROJECT_PLAN.md` - Overall structure and approach

## Success Criteria

Phase 1 is complete when:
1. ✅ npm link verified and working
2. ✅ Error hierarchy created (7 error files, all extend AppError)
3. ✅ Configuration constants created (20+ constants, tested)
4. ✅ Test infrastructure set up (utilities, mocks, integration tests)
5. ✅ Integration tests passing (BaseAgent, Memory, Learning, Errors)
6. ✅ TypeScript compilation passing
7. ✅ All tests passing (40+ tests)
8. ✅ Documentation complete (PROJECT_PLAN.md, README.md)

## Important Notes

1. **Don't reinvent**: Use `../Magnolia-Marketing` as a template. The structure works.
2. **Same APIs**: All magnolia-orchestration APIs are identical - reference marketing docs
3. **Finance-specific**: Only adapt the agent capabilities and use cases, not the foundation
4. **Test first**: Verify integration works before building agents
5. **Follow principles**: All development principles from marketing project apply
6. **Evidence files**: Use templates from `.ai-agents/evidence/templates/` for all milestone documentation
7. **Coverage required**: Ensure ≥80% test coverage for core modules before Phase 1 completion
8. **File size limits**: All files must be under 500 lines - refactor if necessary

## Quick Start Commands

**Note**: These commands assume you're starting from the `Magnolia-Development` parent directory.

```bash
# 1. Navigate to project (already in Magnolia-Finance)
cd /c/Users/mping/Desktop/Magnolia-Development/Magnolia-Finance

# 2. Initialize git (if using version control)
git init
# Create .gitignore (reference ../Magnolia-Marketing/.gitignore)

# 3. Initialize package.json
npm init -y
# Edit package.json with:
#   - name: "magnolia-finance"
#   - version: "0.1.0"
#   - Add dependencies: typescript, vitest, @types/node
#   - Add scripts: build, test, test:watch

# 4. Set up npm link to magnolia-orchestration
cd ../magnolia-orchestration && npm link
cd ../Magnolia-Finance && npm link magnolia-orchestration

# 5. Install TypeScript and testing dependencies
npm install --save-dev typescript vitest @vitest/ui @types/node

# 6. Copy configuration files (reference from ../Magnolia-Marketing)
# - tsconfig.json
# - vitest.config.ts

# 7. Create directory structure (see File Structure section above)

# 8. Verify TypeScript setup
npx tsc --noEmit

# 9. Run tests (after test infrastructure is set up)
npm test

# 10. Build (after code is written)
npm run build
```

**Path Clarifications**:
- Project root: `C:\Users\mping\Desktop\Magnolia-Development\Magnolia-Finance`
- Reference project: `C:\Users\mping\Desktop\Magnolia-Development\Magnolia-Marketing`
- Framework: `C:\Users\mping\Desktop\Magnolia-Development\magnolia-orchestration`

## Expected Timeline

- **Phase 1**: Foundation setup (similar to marketing, ~same time)
- **Phase 2+**: Agent implementation (finance-specific)

---

## Executive Agent Execution Plan

### Step 1: Pre-Setup Audit
- [ ] Execute Phase 0: Pre-Setup Audit (see Executive Agent Workflow above)
- [ ] Document findings in `.ai-agents/executive/audit-report.md`
- [ ] Address any blockers before proceeding

### Step 2: Foundation Setup
- [ ] Follow Phase 1 Checklist in order
- [ ] Create evidence files in `.ai-agents/evidence/` for each major milestone:
  - `evidence/directory-structure-complete.md`
  - `evidence/npm-link-verified.md`
  - `evidence/error-hierarchy-complete.md`
  - `evidence/config-constants-complete.md`
  - `evidence/test-infrastructure-complete.md`
  - `evidence/integration-tests-passing.md`
  - `evidence/documentation-complete.md`

### Step 3: Validation & Quality Check
- [ ] Verify all success criteria met (see Success Criteria section)
- [ ] Run final test suite
- [ ] Document any deviations from plan
- [ ] Create Phase 1 completion report

### Step 4: Handoff Preparation
- [ ] Update PROJECT_PLAN.md with Phase 2 agent specifications
- [ ] Prepare handoff documentation for Phase 2 agents
- [ ] Archive Phase 1 evidence and artifacts

**Action**: Executive Agent should begin with Phase 0 audit, then proceed through Phase 1 following this prompt and the Magnolia-Marketing template. Verify each step before proceeding. Create evidence files in `.ai-agents/evidence/` as you complete each task.

