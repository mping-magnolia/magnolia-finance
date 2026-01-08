# Funding Agent

## Overview

The Funding Agent researches and analyzes various funding sources including grants, loans, equity, crowdfunding, government programs, and private funding opportunities. It provides comprehensive funding research, eligibility analysis, and source comparison capabilities.

## Capabilities

- **funding-research**: Research various funding sources and opportunities
- **source-comparison**: Compare different funding options side-by-side
- **eligibility-analysis**: Analyze eligibility for specific funding opportunities
- **opportunity-matching**: Match funding opportunities to specific business needs

## Agent Details

- **Role**: `AgentRole.RESEARCHER`
- **Name**: Funding Agent
- **Description**: Researches and analyzes various funding sources including grants, loans, equity, and other opportunities

## Task Types Handled

- `funding-research` - General funding research
- `source-comparison` - Compare funding sources
- `eligibility-analysis` - Analyze eligibility
- `opportunity-matching` - Match opportunities to needs
- `funding-opportunity` - Find funding opportunities

## Memory Usage

### Long-term Memory
- **Funding Databases**: Stores funding opportunity databases
- **Opportunities**: Stores funding opportunities as tool role items
- **Eligibility Data**: Stores eligibility criteria and analysis results

### Episodic Memory
- **Research History**: Tracks funding research with results and dates
- **Pattern Recognition**: Stores patterns from successful funding searches
- **Learning Data**: Records insights and recommendations

## Tools

- **Funding Database Search**: Searches funding opportunity databases
- **Comparison Tool**: Compares funding sources across multiple metrics
- **Eligibility Matcher**: Matches opportunities to eligibility criteria

## Configuration Constants

- `FUNDING_DATABASE_CACHE_TTL`: Funding database cache TTL (7 days)
- `ELIGIBILITY_CHECK_CACHE_TTL`: Eligibility check cache TTL (1 hour)

## Funding Source Types

The agent supports the following funding source types:

- **grant**: Grants (no repayment required)
- **loan**: Loans (repayment with interest)
- **equity**: Equity investments
- **crowdfunding**: Crowdfunding campaigns
- **government**: Government programs
- **private**: Private funding sources
- **other**: Other funding types

## Workflow

1. **Check Cache**: Look for recent research results in memory
2. **Extract Criteria**: Parse search criteria from task context
3. **Search Sources**: Query funding opportunity databases
4. **Evaluate Eligibility**: Check eligibility for each opportunity
5. **Rank Opportunities**: Rank opportunities by relevance and suitability
6. **Compare Sources**: Perform comparison if requested
7. **Store Results**: Save opportunities and research metadata to memory

## Eligibility Analysis

The agent evaluates eligibility based on:
- **Organization Type**: Startup, small business, non-profit, etc.
- **Industry**: Tech, healthcare, education, etc.
- **Location**: Geographic requirements
- **Revenue Range**: Minimum/maximum revenue requirements
- **Employee Count**: Minimum/maximum employee requirements
- **Years in Business**: Business age requirements
- **Other Criteria**: Custom eligibility requirements

## Opportunity Ranking

Opportunities are ranked based on:
- **Amount**: Higher amounts preferred
- **Type**: Grants preferred over loans (no repayment)
- **Interest Rate**: Lower rates preferred for loans
- **Deadline**: Sooner deadlines prioritized
- **Eligibility Match**: Better eligibility matches ranked higher

## Source Comparison

When comparing funding sources, the agent analyzes:
- **Amount**: Funding amounts available
- **Type**: Funding source types
- **Interest Rates**: For loans, compares interest rates
- **Terms**: Loan terms and conditions
- **Requirements**: Application requirements
- **Recommendations**: Provides recommendations based on comparison

## Handoffs

- **GrantResearchAgent**: For grant-specific research
- **BusinessPlanAgent**: For business plan requirements

## Error Handling

All errors are wrapped in appropriate error types:
- `FundingOpportunityError`: For funding research failures
- `EligibilityError`: For eligibility analysis failures

## Example Usage

```typescript
// Funding Research
const researchTask: Task = {
  id: 'task-1',
  type: 'funding-research',
  description: 'Research funding for tech startup',
  context: {
    organizationType: 'startup',
    industry: 'tech',
    minAmount: 50000,
    maxAmount: 200000
  },
  metadata: {}
};

// Source Comparison
const comparisonTask: Task = {
  id: 'task-2',
  type: 'source-comparison',
  description: 'Compare funding sources',
  context: {
    organizationType: 'startup'
  },
  metadata: {}
};

// Eligibility Analysis
const eligibilityTask: Task = {
  id: 'task-3',
  type: 'eligibility-analysis',
  description: 'Analyze eligibility for funding',
  context: {
    organizationType: 'startup',
    industry: 'tech',
    revenue: 100000,
    location: 'US'
  },
  metadata: {}
};

const agent = new FundingAgent();
const response = await agent.execute(researchTask, context);

if (response.success) {
  const result = response.result as FundingResearchResult;
  console.log(`Found ${result.totalFound} opportunities`);
  console.log(`${result.eligibleCount} eligible opportunities`);
  console.log(`Top opportunity: ${result.opportunities[0]?.name}`);
  
  if (result.comparison) {
    console.log('Comparison:', result.comparison.recommendations);
  }
}
```

## Cache Strategy

- **Funding Database**: Cached for 7 days (FUNDING_DATABASE_CACHE_TTL)
- **Eligibility Checks**: Cached for 1 hour (ELIGIBILITY_CHECK_CACHE_TTL)

This ensures efficient research while maintaining data freshness.

