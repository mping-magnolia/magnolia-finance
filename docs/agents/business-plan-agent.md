# Business Plan Agent

## Overview

The Business Plan Agent creates comprehensive business plans with financial projections, market analysis, and strategic planning sections. It supports both full plan creation and individual section writing.

## Capabilities

- **plan-creation**: Create complete business plans from start to finish
- **section-writing**: Write individual plan sections (executive summary, company description, etc.)
- **financial-projections**: Generate financial projections and forecasts
- **market-analysis**: Perform market analysis with competition research

## Agent Details

- **Role**: `AgentRole.PLANNER`
- **Name**: Business Plan Agent
- **Description**: Creates comprehensive business plans with financial projections, market analysis, and strategic planning

## Task Types Handled

- `business-plan` - General business plan creation
- `plan-creation` - Full plan creation
- `section-writing` - Writing individual sections
- `financial-projections` - Creating financial projections
- `market-analysis` - Performing market analysis

## Memory Usage

### Long-term Memory
- **Plan Templates**: Stores reusable business plan templates
- **Plans**: Stores completed and draft plans as tool role items
- **Section Templates**: Stores section templates for different plan types

### Episodic Memory
- **Plan History**: Tracks plan creation with completeness and quality scores
- **Version Tracking**: Records plan versions and updates
- **Learning Patterns**: Stores patterns from successful plans

## Tools

- **Section Generator**: Generates plan sections based on templates
- **Template Manager**: Manages business plan templates
- **Projection Calculator**: Calculates financial projections
- **Market Researcher**: Performs market and competition analysis

## Configuration Constants

- `MAX_BUSINESS_PLAN_SIZE`: Maximum business plan document size (1,000,000 bytes)
- `MIN_BUSINESS_PLAN_COMPLETENESS`: Minimum required completeness (0.90 = 90%)

## Plan Sections

The agent creates the following standard sections:

1. **Executive Summary**: Company overview, mission, key highlights, financial summary
2. **Company Description**: Company history, legal structure, location, ownership
3. **Market Analysis**: Target market, market size, trends, customer segments
4. **Organization & Management**: Organizational structure, management team, key personnel
5. **Products & Services**: Product descriptions, features, competitive advantages
6. **Marketing & Sales Strategy**: Marketing approach, sales strategy, customer acquisition
7. **Financial Plan**: Financial projections, funding requirements, use of funds
8. **Appendix**: Supporting documents, charts, additional information

## Workflow

1. **Check Existing Drafts**: Look for existing plan drafts in memory
2. **Create or Update Plan**: Create new plan or continue with existing draft
3. **Generate Sections**: Create all required sections or specific section
4. **Financial Projections**: Generate revenue, expense, and cash flow projections
5. **Market Analysis**: Perform market analysis with competition research
6. **Calculate Completeness**: Assess plan completeness (target: ≥90%)
7. **Calculate Quality**: Assess plan quality score
8. **Generate Recommendations**: Provide improvement suggestions
9. **Store Results**: Save plan and metadata to memory

## Completeness Calculation

Plan completeness is calculated based on:
- **Section Completeness** (40%): Number of completed sections
- **Content Completeness** (30%): Quality and length of section content
- **Financial Completeness** (20%): Presence of financial projections
- **Market Completeness** (10%): Presence of market analysis

Plans with completeness ≥90% are marked as 'review' status, others remain 'draft'.

## Handoffs

- **PresentationAgent**: For creating plan presentations
- **GrantWritingAgent**: For grant-specific business plans

## Error Handling

All errors are wrapped in appropriate error types:
- `BusinessPlanError`: For plan creation failures
- `SectionError`: For section writing failures

## Example Usage

```typescript
// Full Business Plan Creation
const planTask: Task = {
  id: 'task-1',
  type: 'business-plan',
  description: 'Create comprehensive business plan',
  context: {
    title: 'Startup Business Plan',
    projectionData: {
      baseRevenue: 100000,
      growthRate: 0.1
    },
    marketData: {
      targetMarket: 'Tech startups',
      marketSize: 5000000
    }
  },
  metadata: {}
};

// Section Writing
const sectionTask: Task = {
  id: 'task-2',
  type: 'section-writing',
  description: 'Write executive summary',
  context: {
    sectionType: 'executive-summary',
    sectionData: {
      companyName: 'My Company',
      mission: 'Our mission statement'
    }
  },
  metadata: {}
};

const agent = new BusinessPlanAgent();
const response = await agent.execute(planTask, context);

if (response.success) {
  const result = response.result as BusinessPlanResult;
  console.log(`Plan created: ${result.plan.id}`);
  console.log(`Completeness: ${(result.completeness * 100).toFixed(1)}%`);
  console.log(`Quality score: ${result.qualityScore.toFixed(2)}`);
  console.log(`Recommendations: ${result.recommendations.join(', ')}`);
}
```

## Quality Metrics

The agent calculates quality scores based on:
- **Section Completeness** (40%): Number of completed sections
- **Financial Projections** (30%): Quality and quantity of projections
- **Market Analysis** (20%): Depth of market and competition analysis
- **Content Quality** (10%): Average section content length

## Plan Status

- **draft**: Plan completeness < 90% (needs more work)
- **review**: Plan completeness ≥ 90% (ready for review)
- **final**: Plan is finalized (manual status update)

## Recommendations

The agent generates recommendations for:
- Plans below minimum completeness threshold
- Incomplete sections
- Missing financial projections
- Insufficient market analysis

