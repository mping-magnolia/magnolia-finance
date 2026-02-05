# Orchestration Guide

**Version:** 1.0.0  
**Date:** 2026-01-20

## Overview

The Magnolia-Finance orchestration system enables multiple agents to work together in coordinated workflows. This guide explains how to use the orchestration system to execute multi-agent workflows.

## Architecture

### Components

1. **WorkflowEngine**: Executes workflows by coordinating agent execution
2. **AgentCoordinator**: Manages agent registration and provides unified interface
3. **WorkflowDefinitions**: Predefined workflow templates
4. **Workflows**: Executable workflow implementations

## Quick Start

### Basic Usage

```typescript
import { AgentCoordinator } from 'magnolia-finance/src/orchestration/index.js';
import { executeGrantApplicationWorkflow } from 'magnolia-finance/src/workflows/index.js';
import { GrantResearchAgent } from 'magnolia-finance/src/agents/grant-research/index.js';
import { GrantWritingAgent } from 'magnolia-finance/src/agents/grant-writing/index.js';
import { BusinessPlanAgent } from 'magnolia-finance/src/agents/business-plan/index.js';
import { PresentationAgent } from 'magnolia-finance/src/agents/presentation/index.js';

// Create coordinator
const coordinator = new AgentCoordinator();

// Register agents
coordinator.registerAgent('grant-research', new GrantResearchAgent());
coordinator.registerAgent('grant-writing', new GrantWritingAgent());
coordinator.registerAgent('business-plan', new BusinessPlanAgent());
coordinator.registerAgent('presentation', new PresentationAgent());

// Execute workflow
const context = {
  agentId: 'workflow-coordinator',
  sessionId: 'workflow-session',
  taskId: 'workflow-task'
};

const result = await executeGrantApplicationWorkflow(
  coordinator,
  context,
  {
    organizationType: 'startup',
    keywords: ['technology', 'innovation']
  }
);

if (result.success) {
  console.log('Grant opportunities:', result.grantOpportunities);
  console.log('Proposal:', result.proposal);
  console.log('Business plan:', result.businessPlan);
  console.log('Presentation:', result.presentation);
}
```

## Available Workflows

### 1. Grant Application Workflow

Complete workflow for grant application from research to presentation.

**Steps**:
1. Research grants (Grant Research Agent)
2. Write proposal (Grant Writing Agent)
3. Create business plan (Business Plan Agent)
4. Create presentation (Presentation Agent)

**Usage**:
```typescript
import { executeGrantApplicationWorkflow } from 'magnolia-finance/src/workflows/index.js';

const result = await executeGrantApplicationWorkflow(
  coordinator,
  context,
  {
    organizationType: 'startup',
    keywords: ['technology']
  }
);
```

### 2. Business Planning Workflow

Complete workflow for business plan creation with financial analysis.

**Steps**:
1. Financial analysis (Business Finance Agent)
2. Create business plan (Business Plan Agent)
3. Create presentation (Presentation Agent)

**Usage**:
```typescript
import { executeBusinessPlanningWorkflow } from 'magnolia-finance/src/workflows/index.js';

const result = await executeBusinessPlanningWorkflow(
  coordinator,
  context,
  {
    revenue: 100000,
    expenses: 80000
  }
);
```

### 3. Funding Research Workflow

Complete workflow for funding research and comparison.

**Steps**:
1. Research funding sources (Funding Agent)
2. Research grants (Grant Research Agent)
3. Compare sources (Funding Agent)
4. Create comparison presentation (Presentation Agent)

**Usage**:
```typescript
import { executeFundingResearchWorkflow } from 'magnolia-finance/src/workflows/index.js';

const result = await executeFundingResearchWorkflow(
  coordinator,
  context,
  {
    organizationType: 'startup',
    industry: 'tech'
  }
);
```

## Creating Custom Workflows

### Define Workflow

```typescript
import { WorkflowDefinition } from 'magnolia-finance/src/orchestration/index.js';

const customWorkflow: WorkflowDefinition = {
  id: 'custom-workflow',
  name: 'Custom Workflow',
  description: 'Custom workflow description',
  steps: [
    {
      id: 'step1',
      agentType: 'grant-research',
      taskType: 'grant-research',
      taskContext: {
        organizationType: 'startup'
      }
    },
    {
      id: 'step2',
      agentType: 'grant-writing',
      taskType: 'grant-writing',
      taskContext: {},
      dependsOn: ['step1'],
      handoffData: {
        grantOpportunity: 'opportunities[0]'
      }
    }
  ]
};
```

### Execute Workflow

```typescript
import { AgentCoordinator } from 'magnolia-finance/src/orchestration/index.js';

const coordinator = new AgentCoordinator();
// Register agents...

const engine = coordinator.getWorkflowEngine();
const result = await engine.executeWorkflow(customWorkflow, context);
```

## Agent Handoffs

### Handoff Data Configuration

Handoff data is configured in workflow step definitions:

```typescript
{
  id: 'step2',
  agentType: 'grant-writing',
  taskType: 'grant-writing',
  taskContext: {},
  dependsOn: ['step1'],
  handoffData: {
    grantOpportunity: 'opportunities[0]'  // Extract first opportunity from step1 result
  }
}
```

### Handoff Data Extraction

The workflow engine automatically extracts handoff data from previous step results:

- **Simple field**: `'fieldName'` - Extracts `result.fieldName`
- **Nested field**: `'field.subfield'` - Extracts `result.field.subfield`
- **Array element**: `'field[0]'` - Extracts first element of `result.field`

## Workflow Execution

### Execution Order

Steps are executed in dependency order:
1. Steps with no dependencies execute first
2. Steps with dependencies wait for all dependencies to complete
3. Handoff data from dependencies is merged into step's task context

### Error Handling

- If a step fails, the workflow stops (unless step is non-critical)
- Error information is included in workflow result
- Partial results from completed steps are available

### Session Management

- All steps in a workflow share the same session ID
- Data persists across workflow steps
- Agents can access data from previous steps via session

## Best Practices

1. **Register Agents First**: Register all required agents before executing workflows
2. **Use Predefined Workflows**: Use predefined workflows when possible
3. **Handle Errors**: Always check `result.success` before accessing results
4. **Session Management**: Use consistent session IDs for workflow continuity
5. **Handoff Data**: Keep handoff data structures simple and well-defined

## Examples

See the workflow test files for complete examples:
- `tests/integration/workflows/grant-application-workflow.test.ts`
- `tests/integration/workflows/business-planning-workflow.test.ts`
- `tests/integration/workflows/funding-research-workflow.test.ts`

