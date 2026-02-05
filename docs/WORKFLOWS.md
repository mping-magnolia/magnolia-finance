# Workflows Guide

**Version:** 1.0.0  
**Date:** 2026-01-20

## Overview

This guide provides detailed information about the predefined workflows available in Magnolia-Finance.

## Available Workflows

### 1. Grant Application Workflow

**Purpose**: Complete grant application process from research to presentation

**Workflow ID**: `grant-application`

**Steps**:
1. **Research** (Grant Research Agent)
   - Finds grant opportunities
   - Evaluates eligibility
   - Ranks opportunities

2. **Write Proposal** (Grant Writing Agent)
   - Creates grant proposal
   - Generates narrative
   - Creates budget
   - Compiles attachments

3. **Create Business Plan** (Business Plan Agent)
   - Creates supporting business plan
   - Includes financial projections
   - Includes market analysis

4. **Create Presentation** (Presentation Agent)
   - Creates pitch deck
   - Includes proposal highlights
   - Includes plan summary

**Input**:
```typescript
{
  organizationType: 'startup' | 'small business' | 'non-profit',
  keywords: string[]
}
```

**Output**:
```typescript
{
  grantOpportunities: GrantOpportunity[],
  proposal: GrantProposal,
  businessPlan: BusinessPlan,
  presentation: Presentation,
  success: boolean
}
```

### 2. Business Planning Workflow

**Purpose**: Create comprehensive business plan with financial analysis

**Workflow ID**: `business-planning`

**Steps**:
1. **Financial Analysis** (Business Finance Agent)
   - Analyzes financial data
   - Creates budgets
   - Generates forecasts

2. **Create Business Plan** (Business Plan Agent)
   - Creates complete business plan
   - Includes financial projections
   - Includes market analysis

3. **Create Presentation** (Presentation Agent)
   - Creates business plan presentation
   - Includes financial slides
   - Includes market analysis slides

**Input**:
```typescript
{
  revenue: number,
  expenses: number,
  // ... other financial data
}
```

**Output**:
```typescript
{
  financialAnalysis: FinancialAnalysis,
  businessPlan: BusinessPlan,
  presentation: Presentation,
  success: boolean
}
```

### 3. Funding Research Workflow

**Purpose**: Research and compare various funding sources

**Workflow ID**: `funding-research`

**Steps**:
1. **Research Funding** (Funding Agent)
   - Researches funding sources
   - Finds loans, equity, etc.

2. **Research Grants** (Grant Research Agent)
   - Finds grant opportunities
   - Evaluates eligibility

3. **Compare Sources** (Funding Agent)
   - Compares funding options
   - Generates recommendations

4. **Create Presentation** (Presentation Agent)
   - Creates comparison presentation
   - Includes funding analysis

**Input**:
```typescript
{
  organizationType: string,
  industry?: string,
  location?: string
}
```

**Output**:
```typescript
{
  fundingOpportunities: FundingOpportunity[],
  grantOpportunities: GrantOpportunity[],
  comparison: FundingComparison,
  presentation: Presentation,
  success: boolean
}
```

## Workflow Execution

### Using Predefined Workflows

```typescript
import { executeGrantApplicationWorkflow } from 'magnolia-finance/src/workflows/index.js';

const result = await executeGrantApplicationWorkflow(
  coordinator,
  context,
  searchCriteria
);
```

### Using Workflow Engine Directly

```typescript
import { AgentCoordinator } from 'magnolia-finance/src/orchestration/index.js';
import { GRANT_APPLICATION_WORKFLOW } from 'magnolia-finance/src/orchestration/workflow-definitions.js';

const coordinator = new AgentCoordinator();
// Register agents...

const engine = coordinator.getWorkflowEngine();
const result = await engine.executeWorkflow(GRANT_APPLICATION_WORKFLOW, context);
```

## Error Handling

Workflows handle errors at multiple levels:

1. **Step-level errors**: Individual step failures are captured
2. **Workflow-level errors**: Workflow stops on critical step failure
3. **Partial results**: Completed steps' results are available even if workflow fails

```typescript
const result = await executeWorkflow(...);

if (!result.success) {
  console.error('Workflow failed:', result.error);
  // Access partial results
  for (const step of result.steps) {
    if (step.success) {
      console.log(`Step ${step.stepId} completed:`, step.result);
    }
  }
}
```

## Best Practices

1. **Register all agents before execution**
2. **Use consistent session IDs for data continuity**
3. **Handle errors gracefully**
4. **Check step results individually**
5. **Validate workflow before execution**

## Examples

See integration tests for complete examples:
- `tests/integration/workflows/grant-application-workflow.test.ts`
- `tests/integration/workflows/business-planning-workflow.test.ts`
- `tests/integration/workflows/funding-research-workflow.test.ts`

