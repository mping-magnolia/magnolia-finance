# Plan Review Agent

## Overview

The Plan Review Agent is an expert agent for reviewing financial and business plans. It provides comprehensive analysis, validation, and recommendations to ensure plans meet quality standards, compliance requirements, and best practices before submission or use.

## Capabilities

- **plan-review**: Comprehensive review of business and financial plans
- **business-plan-review**: Review business plans for completeness, quality, and compliance
- **financial-plan-review**: Review financial plans for accuracy, consistency, and validity
- **compliance-check**: Check plans for compliance with standards and requirements
- **quality-assessment**: Assess overall plan quality and readiness

## Agent Details

- **Role**: `AgentRole.ANALYST`
- **Name**: Plan Review Agent
- **Description**: Expert agent for reviewing financial and business plans. Provides comprehensive analysis, validation, and recommendations.

## Task Types Handled

- `plan-review` - General plan review (business or financial)
- `business-plan-review` - Review business plans specifically
- `financial-plan-review` - Review financial plans specifically
- `compliance-check` - Check compliance with standards
- `quality-assessment` - Assess plan quality
- `review-plan` - Alias for plan-review

## Review Process

### Business Plan Review

The agent reviews business plans across multiple dimensions:

1. **Completeness Assessment**
   - Verifies all required sections are present and complete
   - Checks section content quality and length
   - Validates minimum completeness threshold (90%)

2. **Financial Projections Review**
   - Validates revenue and expense projections
   - Checks projection period alignment
   - Verifies projection values are logical and positive
   - Ensures assumptions are documented

3. **Market Analysis Review**
   - Validates target market definition
   - Checks competition analysis depth
   - Verifies market size estimates

4. **Section Quality Review**
   - Assesses content length and depth
   - Identifies sections needing expansion
   - Highlights well-developed sections

5. **Compliance Check**
   - Verifies required sections are present
   - Checks plan size limits
   - Validates structural requirements

6. **Consistency Check**
   - Validates section ordering
   - Checks date consistency
   - Verifies cross-references

### Financial Plan Review

The agent reviews financial plans across multiple dimensions:

1. **Data Quality Assessment**
   - Evaluates completeness of financial components
   - Checks presence of analysis, budget, forecast, and model
   - Validates data sufficiency

2. **Calculation Accuracy**
   - Verifies budget calculations
   - Validates cash flow calculations
   - Checks mathematical consistency

3. **Assumption Validity**
   - Reviews forecast assumptions
   - Validates model assumptions
   - Assesses confidence levels

4. **Consistency Check**
   - Validates quality score alignment
   - Checks component consistency
   - Verifies logical relationships

## Review Metrics

The agent calculates comprehensive metrics:

- **Completeness**: Percentage of required components present and complete
- **Accuracy**: Calculation and data accuracy score
- **Compliance**: Adherence to standards and requirements
- **Consistency**: Internal consistency and alignment
- **Overall Score**: Weighted combination of all metrics

## Review Findings

Findings are categorized by:

- **Severity**: critical, high, medium, low, info
- **Category**: completeness, financial, market, content, compliance, accuracy, consistency, data-quality, assumptions
- **Location**: Specific section or component where issue exists
- **Recommendation**: Actionable guidance for improvement

## Approval Status

Plans receive one of three approval statuses:

- **approved**: Quality score ≥ 85%, meets all requirements, no critical issues
- **needs-revision**: Quality score ≥ 60%, some issues need addressing
- **rejected**: Quality score < 60%, significant issues requiring major revision

## Memory Usage

### Long-term Memory
- **Review Templates**: Stores review criteria and templates
- **Review History**: Stores completed reviews as tool role items
- **Quality Patterns**: Stores patterns from high-quality plans

### Episodic Memory
- **Review History**: Tracks reviews with quality scores and approval status
- **Finding Patterns**: Records common issues and their resolutions
- **Learning Data**: Stores insights from review patterns

## Configuration Constants

- `MIN_BUSINESS_PLAN_COMPLETENESS`: Minimum required completeness (0.90 = 90%)
- `MIN_PROPOSAL_QUALITY_SCORE`: Minimum quality score (0.75 = 75%)
- `MIN_REVIEW_APPROVAL_SCORE`: Minimum score for approval (0.85 = 85%)
- `MIN_REVIEW_REVISION_SCORE`: Minimum score for revision (0.60 = 60%)
- `REVIEW_CACHE_TTL`: Review cache TTL (1 hour)

## Workflow

1. **Check Cache**: Look for recent reviews of the same plan
2. **Determine Review Type**: Business plan, financial plan, or combined
3. **Perform Review**: Execute comprehensive review based on type
4. **Calculate Metrics**: Assess completeness, accuracy, compliance, consistency
5. **Generate Findings**: Identify issues with severity and recommendations
6. **Determine Status**: Assign approval status based on quality score
7. **Store Results**: Save review and metadata to memory

## Handoffs

- **BusinessPlanAgent**: For plan revisions based on review findings
- **BusinessFinanceAgent**: For financial plan improvements
- **PresentationAgent**: For creating review summary presentations

## Error Handling

All errors are wrapped in appropriate error types:
- `PlanReviewError`: For review operation failures

## Example Usage

```typescript
// Business Plan Review
const reviewTask: Task = {
  id: 'task-1',
  type: 'business-plan-review',
  description: 'Review business plan for submission',
  context: {
    businessPlan: {
      id: 'plan-123',
      title: 'Startup Business Plan',
      sections: [...],
      financialProjections: {...},
      marketAnalysis: {...},
      completeness: 0.95,
      status: 'review'
    }
  },
  metadata: {}
};

// Financial Plan Review
const financialReviewTask: Task = {
  id: 'task-2',
  type: 'financial-plan-review',
  description: 'Review financial analysis',
  context: {
    financialAnalysis: {
      analysis: {...},
      budget: {...},
      forecast: {...},
      qualityScore: 0.82,
      recommendations: []
    }
  },
  metadata: {}
};

// Combined Review
const combinedReviewTask: Task = {
  id: 'task-3',
  type: 'plan-review',
  description: 'Review complete plan package',
  context: {
    businessPlan: {...},
    financialAnalysis: {...}
  },
  metadata: {}
};

const agent = new PlanReviewAgent();
const response = await agent.execute(reviewTask, context);

if (response.success) {
  const result = response.result as PlanReviewResult;
  console.log(`Review ID: ${result.reviewId}`);
  console.log(`Quality Score: ${(result.qualityScore * 100).toFixed(1)}%`);
  console.log(`Approval Status: ${result.approvalStatus}`);
  console.log(`Findings: ${result.findings.length}`);
  console.log(`Strengths: ${result.strengths.length}`);
  console.log(`Recommendations: ${result.recommendations.length}`);
  
  // Review findings by severity
  const criticalFindings = result.findings.filter(f => f.severity === 'critical');
  const highFindings = result.findings.filter(f => f.severity === 'high');
  
  if (criticalFindings.length > 0) {
    console.log('\nCritical Issues:');
    criticalFindings.forEach(f => {
      console.log(`- ${f.title}: ${f.recommendation}`);
    });
  }
}
```

## Quality Metrics

The agent calculates quality scores based on:

- **Completeness** (30%): Presence and completion of required components
- **Accuracy** (30%): Calculation and data accuracy
- **Compliance** (20%): Adherence to standards and requirements
- **Consistency** (20%): Internal consistency and alignment

## Review Findings Categories

### Completeness
- Missing required sections
- Incomplete section content
- Insufficient data components

### Financial
- Missing revenue projections
- Invalid projection values
- Calculation errors
- Missing assumptions

### Market
- Insufficient target market definition
- Limited competition analysis
- Missing market size data

### Content
- Insufficient section content
- Brief descriptions
- Missing details

### Compliance
- Missing required sections
- Size limit violations
- Structural issues

### Accuracy
- Calculation mismatches
- Data inconsistencies
- Logical errors

### Consistency
- Section ordering issues
- Date inconsistencies
- Cross-reference problems

## Recommendations

The agent provides actionable recommendations for:

- Completing missing sections
- Improving content quality
- Fixing calculation errors
- Documenting assumptions
- Enhancing market analysis
- Addressing compliance issues
- Improving consistency

## Cache Strategy

Reviews are cached for `REVIEW_CACHE_TTL` (1 hour) to avoid redundant reviews while ensuring fresh analysis when plans are updated.

