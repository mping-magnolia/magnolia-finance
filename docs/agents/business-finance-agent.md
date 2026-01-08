# Business Finance Agent

## Overview

The Business Finance Agent performs financial analysis, budgeting, forecasting, financial modeling, and cash-flow analysis to support business decision-making and financial planning.

## Capabilities

- **financial-analysis**: Analyze financial statements, ratios, and performance metrics
- **budgeting**: Create and analyze budgets with variance tracking
- **forecasting**: Generate financial forecasts and projections
- **financial-modeling**: Build comprehensive financial models with scenarios
- **cash-flow-analysis**: Analyze cash flow, burn rate, and runway

## Agent Details

- **Role**: `AgentRole.ANALYST`
- **Name**: Business Finance Agent
- **Description**: Performs financial analysis, budgeting, forecasting, financial modeling, and cash-flow analysis

## Task Types Handled

- `financial-analysis` - General financial analysis
- `ratio-analysis` - Financial ratio analysis
- `budgeting` - Budget creation
- `budget-analysis` - Budget analysis and variance tracking
- `forecasting` - Financial forecasting
- `financial-modeling` - Financial model building
- `cash-flow-analysis` - Cash flow analysis

## Memory Usage

### Long-term Memory
- **Financial Models**: Stores financial models and templates
- **Analysis Results**: Stores completed financial analyses
- **Budget Templates**: Stores budget structures and templates

### Episodic Memory
- **Analysis History**: Tracks analysis results with quality scores
- **Pattern Recognition**: Stores patterns from successful analyses
- **Learning Data**: Records insights and recommendations

## Tools

- **Financial Calculator**: Performs financial calculations
- **Budget Analyzer**: Analyzes budgets and variances
- **Forecast Generator**: Generates financial forecasts
- **Model Builder**: Builds financial models with scenarios

## Configuration Constants

- `MAX_FINANCIAL_MODEL_SIZE`: Maximum financial model file size (500,000 bytes)
- `MAX_ANALYSIS_STEPS`: Maximum analysis-only steps before action (2 steps)
- `FINANCIAL_DATA_CACHE_TTL`: Financial data cache TTL (1 hour)

## Workflow

1. **Check Cache**: Look for recent analysis results in memory
2. **Enforce Step Limit**: Prevent analysis paralysis with MAX_ANALYSIS_STEPS
3. **Perform Analysis**: Execute analysis based on task type
4. **Calculate Quality**: Assess analysis quality score
5. **Generate Recommendations**: Provide actionable insights
6. **Store Results**: Save analysis and metadata to memory

## Analysis Types

### Financial Analysis
- Income statement analysis
- Balance sheet analysis
- Cash flow analysis
- Ratio analysis (profitability, liquidity, efficiency)

### Budget Analysis
- Revenue and expense tracking
- Variance analysis
- Category-level breakdown
- Budget vs. actual comparisons

### Forecasting
- Revenue forecasting
- Expense forecasting
- Growth projections
- Scenario planning

### Financial Modeling
- Startup models
- Growth models
- Mature business models
- Custom model types
- Multiple scenarios (base, optimistic, pessimistic)

### Cash Flow Analysis
- Operating cash flow
- Investing cash flow
- Financing cash flow
- Net cash flow
- Burn rate calculation
- Runway estimation

## Handoffs

- **BusinessPlanAgent**: For financial sections in business plans
- **PresentationAgent**: For financial slides and presentations

## Error Handling

All errors are wrapped in appropriate error types:
- `FinancialAnalysisError`: For analysis failures
- `BudgetError`: For budget-related errors
- `ForecastingError`: For forecasting failures

## Example Usage

```typescript
// Financial Analysis
const analysisTask: Task = {
  id: 'task-1',
  type: 'financial-analysis',
  description: 'Analyze Q1 financial statements',
  context: {
    financialData: {
      revenue: 100000,
      expenses: 80000,
      profit: 20000
    },
    period: 'Q1 2026'
  },
  metadata: {}
};

// Budgeting
const budgetTask: Task = {
  id: 'task-2',
  type: 'budgeting',
  description: 'Create Q1 budget',
  context: {
    budgetData: {
      revenue: 100000,
      expenses: 80000
    },
    period: 'Q1 2026'
  },
  metadata: {}
};

// Cash Flow Analysis
const cashFlowTask: Task = {
  id: 'task-3',
  type: 'cash-flow-analysis',
  description: 'Analyze cash flow and runway',
  context: {
    cashFlowData: {
      operating: 50000,
      investing: -10000,
      financing: 20000,
      cashBalance: 100000,
      monthlyBurn: 15000
    },
    period: 'Q1 2026'
  },
  metadata: {}
};

const agent = new BusinessFinanceAgent();
const response = await agent.execute(analysisTask, context);

if (response.success) {
  const result = response.result as FinanceAnalysisResult;
  console.log(`Analysis quality score: ${result.qualityScore}`);
  console.log(`Recommendations: ${result.recommendations.join(', ')}`);
}
```

## Quality Metrics

The agent calculates quality scores based on:
- **Analysis Completeness**: Presence of required analysis components
- **Data Quality**: Amount and quality of input data
- **Insights Generated**: Number and relevance of insights
- **Recommendations**: Actionability of recommendations

## Analysis Step Limiting

The agent enforces `MAX_ANALYSIS_STEPS` (2) to prevent analysis paralysis. When the limit is reached, the agent recommends taking action with current results rather than continuing to analyze.

## Cache Strategy

Financial data is cached for `FINANCIAL_DATA_CACHE_TTL` (1 hour) to avoid redundant analyses while ensuring data freshness.

