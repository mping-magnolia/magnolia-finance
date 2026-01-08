# Grant Research Agent

**Agent Type**: Research Agent  
**Capabilities**: grant-discovery, eligibility-evaluation, deadline-tracking, opportunity-ranking

## Overview

The Grant Research Agent finds and evaluates funding opportunities, checks eligibility criteria, tracks application deadlines, and ranks opportunities by relevance.

## Capabilities

### Grant Discovery
- Searches grant databases and funding opportunity sources
- Filters opportunities based on search criteria
- Returns ranked list of relevant opportunities

### Eligibility Evaluation
- Evaluates eligibility criteria for each opportunity
- Matches opportunities against provided criteria
- Filters out ineligible opportunities

### Deadline Tracking
- Tracks application deadlines for each opportunity
- Prioritizes opportunities by deadline proximity
- Alerts on upcoming deadlines

### Opportunity Ranking
- Ranks opportunities by relevance
- Considers deadline, amount, and eligibility match
- Returns opportunities in priority order

## Usage

### Basic Usage

```typescript
import { GrantResearchAgent } from 'magnolia-finance/src/agents/grant-research/index.js';
import type { Task, AgentContext } from 'magnolia-orchestration/src/agents/agent.js';

const agent = new GrantResearchAgent();

const task: Task = {
  id: 'task-1',
  type: 'grant-research',
  description: 'Find grant opportunities for small business innovation',
  context: {
    category: 'innovation',
    keywords: 'small business',
    minAmount: 50000
  },
  metadata: {}
};

const context: AgentContext = {
  agentId: 'agent-1',
  sessionId: 'session-1',
  taskId: 'task-1'
};

const response = await agent.execute(task, context);

if (response.success && response.result) {
  const result = response.result as GrantResearchResult;
  console.log(`Found ${result.totalFound} opportunities, ${result.eligibleCount} eligible`);
}
```

### Task Types

The agent handles the following task types:
- `grant-research` - General grant research
- `grant-discovery` - Discover new grant opportunities
- `eligibility-evaluation` - Evaluate eligibility for specific grants

### Search Criteria

The agent accepts the following search criteria in task context:

- `category` - Grant category (e.g., 'innovation', 'technology')
- `keywords` - Search keywords
- `organization` - Specific organization name
- `minAmount` - Minimum grant amount
- `maxAmount` - Maximum grant amount
- `deadline` - Deadline filter

## Memory Usage

### Long-Term Memory
- Stores grant opportunities for future reference
- Caches research results (TTL: 24 hours per `GRANT_OPPORTUNITIES_CACHE_TTL`)

### Episodic Memory
- Tracks research history
- Records search criteria and results for each research session
- Enables learning from past research patterns

## Handoffs

The agent can hand off to:
- **GrantWritingAgent** - When a proposal is needed for a specific grant
- **FundingAgent** - For alternative funding sources beyond grants

## Error Handling

The agent uses `GrantResearchError` for all errors. Errors are returned in the `AgentResponse.error` field when `success` is `false`.

## Configuration

The agent uses the following configuration constants:
- `MAX_RESEARCH_ITERATIONS` - Maximum research iterations (5)
- `GRANT_OPPORTUNITIES_CACHE_TTL` - Cache TTL for opportunities (24 hours)

## Testing

Unit and integration tests are available:
- `tests/unit/agents/grant-research/grant-research-agent.test.ts`
- `tests/integration/agents/grant-research/grant-research-agent.test.ts`

## Examples

### Example 1: Basic Grant Search

```typescript
const task: Task = {
  id: 'search-1',
  type: 'grant-research',
  description: 'Find technology grants',
  context: {
    category: 'technology',
    keywords: 'startup'
  },
  metadata: {}
};

const response = await agent.execute(task, context);
```

### Example 2: Eligibility Check

```typescript
const task: Task = {
  id: 'eligibility-1',
  type: 'eligibility-evaluation',
  description: 'Check eligibility for innovation grants',
  context: {
    category: 'innovation',
    organization: 'Small Business Administration'
  },
  metadata: {}
};

const response = await agent.execute(task, context);
```

## Result Structure

The agent returns a `GrantResearchResult` with the following structure:

```typescript
interface GrantResearchResult {
  opportunities: GrantOpportunity[];
  totalFound: number;
  eligibleCount: number;
  researchDate: Date;
  searchCriteria: Record<string, unknown>;
}
```

Each `GrantOpportunity` includes:
- `id` - Unique identifier
- `title` - Grant title
- `organization` - Granting organization
- `amount` - Grant amount (if specified)
- `deadline` - Application deadline
- `eligibilityCriteria` - List of eligibility requirements
- `description` - Grant description
- `url` - Grant information URL (if available)
- `category` - Grant category

