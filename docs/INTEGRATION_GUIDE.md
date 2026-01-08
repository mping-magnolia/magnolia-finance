# Integration Guide - magnolia-orchestration

**Last Updated:** 2026-01-06

Step-by-step guide for integrating Magnolia Finance agents with the magnolia-orchestration framework.

## Prerequisites

- Node.js 18+
- npm
- magnolia-orchestration framework (local or published)
- TypeScript knowledge

## Step 1: Dependency Setup

### Option A: npm link (Recommended for Development)

```bash
# Navigate to magnolia-orchestration
cd ../magnolia-orchestration
npm link

# Navigate to Magnolia-Finance
cd ../Magnolia-Finance

# Link to magnolia-orchestration
npm link magnolia-orchestration

# Verify link
npm list magnolia-orchestration
```

### Option B: npm workspaces (Monorepo)

Add to root `package.json`:

```json
{
  "workspaces": [
    "magnolia-orchestration",
    "Magnolia-Finance"
  ]
}
```

Then in Magnolia-Finance `package.json`:

```json
{
  "dependencies": {
    "magnolia-orchestration": "*"
  }
}
```

Run `npm install` from root.

### Option C: Relative Path (Simple)

In Magnolia-Finance `package.json`:

```json
{
  "dependencies": {
    "magnolia-orchestration": "file:../magnolia-orchestration"
  }
}
```

## Step 2: TypeScript Configuration

Ensure TypeScript can resolve magnolia-orchestration types:

```json
{
  "compilerOptions": {
    "baseUrl": ".",
    "paths": {
      "magnolia-orchestration/*": ["../magnolia-orchestration/src/*"]
    }
  }
}
```

## Step 3: Create Error Hierarchy

Create `src/shared/errors/base.ts`:

```typescript
import { AppError, ErrorType, ErrorSeverity, type ErrorContext } from 'magnolia-orchestration/src/errors/base.js';

export class FinanceBaseError extends AppError {
  constructor(
    message: string,
    cause?: Error,
    context: ErrorContext = {}
  ) {
    super(
      message,
      ErrorType.INTERNAL_ERROR,
      ErrorSeverity.MEDIUM,
      500,
      {
        component: 'magnolia-finance',
        ...context
      },
      cause,
      false
    );
    this.name = 'FinanceBaseError';
  }
}
```

Create finance-specific error classes in separate files:
- `grant.ts` - GrantResearchError, GrantWritingError, GrantApplicationError
- `finance.ts` - FinancialAnalysisError, BudgetError, ForecastingError
- `business-plan.ts` - BusinessPlanError, SectionError
- `funding.ts` - FundingOpportunityError, EligibilityError
- `presentation.ts` - PresentationError, SlideGenerationError

## Step 4: Import BaseAgent

```typescript
import { BaseAgent } from 'magnolia-orchestration/src/agents/base-agent.js';
import type { Task, AgentContext, AgentResponse } from 'magnolia-orchestration/src/agents/agent.js';
import { AgentRole } from 'magnolia-orchestration/src/agents/agent.js';

export class GrantResearchAgent extends BaseAgent {
  constructor() {
    super(
      AgentRole.CODER,
      'Grant Research Agent',
      'Researches and evaluates funding opportunities',
      ['grant-research', 'eligibility-evaluation'],
      undefined,
      undefined,
      undefined
    );
  }

  async execute(task: Task, context: AgentContext): Promise<AgentResponse> {
    // Implementation
  }

  canHandle(task: Task): boolean {
    return task.type === 'grant-research';
  }

  async plan(task: Task, context: AgentContext): Promise<Task[]> {
    return [task];
  }

  async validate(task: Task, result: unknown): Promise<boolean> {
    return true;
  }
}
```

## Step 5: Use Memory System

```typescript
import { getSession, generateSessionId } from 'magnolia-orchestration/src/memory/session-factory.js';

// Get or create session
const sessionId = generateSessionId('grant-research');
const session = await getSession(sessionId);

// Store long-term memory
await session.addItems('grant-opportunities', [opportunity1, opportunity2]);

// Retrieve long-term memory
const opportunities = await session.getItems('grant-opportunities');
```

## Step 6: Use Learning System

```typescript
import { beforeAction, afterAction, createAgentInfo } from 'magnolia-orchestration/src/learning/agent-hooks.js';

// Before action
const agentInfo = createAgentInfo('grant-research', 'agent-id', 'session-id');
const learnings = await beforeAction(agentInfo, {
  type: 'grant-research',
  description: 'Research grant opportunities',
  context: 'Small business grants',
  metadata: {}
});

// After action
await afterAction(agentInfo, {
  type: 'grant-research',
  description: 'Research grant opportunities',
  context: 'Small business grants',
  metadata: {}
}, {
  success: true,
  qualityScore: 0.85,
  outcome: 'Found 5 eligible grants'
});
```

## Step 7: Verify Integration

Run integration tests:

```bash
npm test -- tests/integration/setup.test.ts
```

The integration test verifies:
- BaseAgent can be imported and extended
- Memory System API works (getSession)
- Learning System API works (beforeAction/afterAction)
- Error classes extend AppError correctly

## Troubleshooting

### TypeScript Cannot Find Module

1. Verify npm link is set up correctly
2. Check `tsconfig.json` paths configuration
3. Restart TypeScript server in your IDE

### Import Errors

1. Ensure you're using `.js` extensions in imports (ESM)
2. Verify module resolution is set to `NodeNext`
3. Check that magnolia-orchestration exports the modules you're importing

### Test Failures

1. Verify magnolia-orchestration is linked: `npm list magnolia-orchestration`
2. Check that learning database is initialized (if needed)
3. Ensure all dependencies are installed: `npm install`

## Next Steps

- Review [Base Agent API](./BASE_AGENT_API.md) for available methods
- See [Project Plan](../PROJECT_PLAN.md) for agent implementation details
- Check [Agent Prompt](../AGENT_PROMPT.md) for execution guidelines

