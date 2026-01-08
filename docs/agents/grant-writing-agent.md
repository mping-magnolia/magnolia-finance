# Grant Writing Agent

## Overview

The Grant Writing Agent is responsible for drafting grant proposals, writing compelling narratives, creating detailed budgets, and compiling all application materials required for grant submissions.

## Capabilities

- **proposal-writing**: Draft complete grant proposals from start to finish
- **narrative-generation**: Write compelling grant narratives that align with grantor requirements
- **budget-creation**: Create detailed grant budgets with proper categorization and justification
- **application-compilation**: Compile all required attachments and materials for grant applications

## Agent Details

- **Role**: `AgentRole.CODER`
- **Name**: Grant Writing Agent
- **Description**: Drafts grant proposals, writes narratives, creates budgets, and compiles application materials

## Task Types Handled

- `grant-writing` - General grant writing task
- `proposal-writing` - Specific proposal creation
- `narrative-generation` - Narrative writing only
- `budget-creation` - Budget creation only
- `application-compilation` - Compiling application materials

## Memory Usage

### Long-term Memory
- **Grant Templates**: Stores reusable grant proposal templates
- **Proposals**: Stores completed and draft proposals as tool role items
- **Budget Templates**: Stores budget structures for different grant types

### Episodic Memory
- **Writing History**: Tracks successful proposals with quality scores
- **Revision Tracking**: Records revision rounds and improvement patterns
- **Learning Patterns**: Stores patterns from successful grant applications

## Tools

- **Template Manager**: Manages grant proposal templates
- **Narrative Generator**: Generates compelling grant narratives
- **Budget Builder**: Creates detailed grant budgets
- **Compliance Checker**: Validates proposals against grant requirements

## Configuration Constants

- `MAX_GRANT_PROPOSAL_SIZE`: Maximum proposal document size (500,000 bytes)
- `MAX_REVISION_ROUNDS`: Maximum revision rounds before submission (3 rounds)
- `MIN_PROPOSAL_QUALITY_SCORE`: Minimum acceptable quality threshold (0.75)

## Workflow

1. **Extract Requirements**: Parse grant opportunity and requirements from task context
2. **Check Existing Drafts**: Look for existing proposal drafts in memory
3. **Generate Narrative**: Create compelling grant narrative
4. **Create Budget**: Build detailed budget with categories and justification
5. **Compile Attachments**: Gather and format required attachments
6. **Calculate Quality**: Assess proposal quality score
7. **Generate Recommendations**: Provide improvement suggestions
8. **Store Results**: Save proposal and metadata to memory

## Handoffs

- **BusinessPlanAgent**: If a full business plan is needed for the grant application
- **PresentationAgent**: For creating pitch presentations to accompany proposals

## Error Handling

All errors are wrapped in `GrantWritingError` with appropriate context:
- Missing grant opportunity in task context
- Maximum revision rounds exceeded
- Proposal size exceeds limits
- Invalid proposal structure

## Example Usage

```typescript
const task: Task = {
  id: 'task-1',
  type: 'grant-writing',
  description: 'Write grant proposal for innovation grant',
  context: {
    grantOpportunity: {
      id: 'grant-1',
      title: 'Small Business Innovation Grant',
      organization: 'SBA',
      amount: 50000
    },
    requirements: {
      requestedAmount: 50000,
      requireResume: true,
      requireBudgetDetail: true
    }
  },
  metadata: {}
};

const agent = new GrantWritingAgent();
const response = await agent.execute(task, context);

if (response.success) {
  const result = response.result as GrantWritingResult;
  console.log(`Proposal created: ${result.proposal.id}`);
  console.log(`Quality score: ${result.qualityScore}`);
  console.log(`Recommendations: ${result.recommendations.join(', ')}`);
}
```

## Quality Metrics

The agent calculates quality scores based on:
- **Narrative Quality** (40%): Length and completeness of narrative
- **Budget Completeness** (30%): Number and detail of budget categories
- **Attachments** (20%): Presence of required attachments
- **Proposal Completeness** (10%): All required sections present

Proposals with quality scores below `MIN_PROPOSAL_QUALITY_SCORE` (0.75) will receive recommendations for improvement.

## Revision Management

The agent tracks revision rounds and enforces `MAX_REVISION_ROUNDS` (3) to prevent excessive iterations. When the limit is reached, the agent recommends either submitting the current proposal or starting fresh.

