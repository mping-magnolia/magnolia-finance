# Financial Projections Spreadsheet Workbook

**Date**: 2026-01-07  
**Version**: 1.0  
**Status**: READY FOR EXCEL CONVERSION

---

## Overview

This directory contains CSV files representing a 6-tab financial projections workbook. These files can be imported into Excel or Google Sheets to create a fully functional financial model.

---

## File Structure

### Tab 1: Summary/Dashboard
**File**: `financial-projections-tab1-summary.csv`

**Content**: Key metrics overview across all three scenarios (Conservative, Base, Optimistic)

**Columns**:
- Metric: Name of the metric
- Conservative: Value for conservative scenario
- Base: Value for base scenario
- Optimistic: Value for optimistic scenario

**Key Metrics**:
- Year 1-5 Revenue projections
- Total Costs (Year 1)
- Net Profit/Loss (Year 1)
- Break-Even Point (months)
- Funding Required

---

### Tab 2: Revenue Projections
**File**: `financial-projections-tab2-revenue.csv`

**Content**: Revenue breakdown by product and scenario

**Columns**:
- Product: Product name
- Year 1 Conservative/Base/Optimistic: Revenue for Year 1 by scenario
- Year 2-5 Base: Revenue projections for Years 2-5 (Base scenario)

**Products Included**:
- magnolia-orchestration
- MSS
- MSS-AI
- MAH
- Magnolia-Marketing
- Magnolia-Finance
- mss-suite
- Planner
- Bundle/Combined Revenue (ecosystem bundles, cross-sell, enterprise deals)

**Total Row**: Sums all products for each year/scenario

---

### Tab 3: Cost Structure
**File**: `financial-projections-tab3-costs.csv`

**Content**: Fixed costs, variable costs, and one-time costs by year

**Columns**:
- Category: Cost category
- Year 1-5: Annual costs for each year

**Cost Categories**:
- Fixed Costs: Infrastructure, Domain/Hosting, AI API Costs, Software/Tools, Professional Services
- Variable Costs: Per-Customer Support, Transaction Costs, Customer Acquisition
- One-Time Costs: Development Completion, Marketing Setup, Legal/Professional, Infrastructure Setup (Year 1 only)

**Total Rows**: Sums for Fixed, Variable, One-Time, and Total Costs

---

### Tab 4: Cash Flow Projections
**File**: `financial-projections-tab4-cashflow.csv`

**Content**: Operating, investing, and financing cash flows by period

**Columns**:
- Period: Time period (Quarterly for Years 1-3, Annual for Years 4-5)
- Revenue: Revenue for the period
- Operating Expenses: Operating expenses for the period
- Operating Cash Flow: Revenue - Operating Expenses
- Investing Cash Flow: Capital expenditures and infrastructure investments
- Financing Cash Flow: Funding received minus loan repayments
- Net Cash Flow: Operating + Investing + Financing
- Cumulative Cash Flow: Running total of net cash flow

**Periods**:
- Year 1: Quarterly (Q1-Q4)
- Year 2: Quarterly (Q1-Q4)
- Year 3: Quarterly (Q1-Q4)
- Year 4: Quarterly (Q1-Q4)
- Year 5: Quarterly (Q1-Q4)

---

### Tab 5: Break-Even Analysis
**File**: `financial-projections-tab5-breakeven.csv`

**Content**: Break-even calculations by product and overall

**Columns**:
- Product: Product name
- Fixed Costs/Month: Monthly fixed costs
- Variable Cost/Customer: Variable cost per customer
- Price/Customer: Average price per customer
- Contribution Margin: Price - Variable Cost
- Break-Even Customers: Fixed Costs / Contribution Margin
- Break-Even Timeline: Months to reach break-even

**Products**: All revenue-generating products plus "Overall" business break-even

---

### Tab 6: Assumptions Documentation
**File**: `financial-projections-tab6-assumptions.csv`

**Content**: All assumptions used in financial projections

**Columns**:
- Assumption Category: Category of assumption (Customer Acquisition, Pricing, Growth, Costs, Market)
- Assumption: Specific assumption name
- Conservative Value: Value for conservative scenario
- Base Value: Value for base scenario
- Optimistic Value: Value for optimistic scenario
- Source: Source document or methodology
- Impact: Impact level (High, Medium, Low)
- Sensitivity: Sensitivity to changes (±X% revenue/cost impact)

**Categories**:
- Customer Acquisition: Rates, conversion, LTV, churn
- Pricing: Pricing by product
- Growth: Growth rates, market penetration, product mix
- Costs: Infrastructure, API costs, support costs, CAC
- Market: TAM, SAM, growth rates, competitive pricing

---

## Excel/Google Sheets Setup Instructions

### Step 1: Import CSV Files

1. Open Excel or Google Sheets
2. Create a new workbook
3. Import each CSV file as a separate sheet/tab:
   - Tab 1: Summary/Dashboard
   - Tab 2: Revenue Projections
   - Tab 3: Cost Structure
   - Tab 4: Cash Flow Projections
   - Tab 5: Break-Even Analysis
   - Tab 6: Assumptions Documentation

### Step 2: Add Formulas (Recommended)

**Tab 2 - Revenue Projections**:
- Add SUM formulas in "Total" row to sum all products
- Verify totals match scenario totals in Tab 1

**Tab 3 - Cost Structure**:
- Add SUM formulas for Total Fixed, Total Variable, Total Costs
- Verify calculations

**Tab 4 - Cash Flow Projections**:
- Add formula: Operating Cash Flow = Revenue - Operating Expenses
- Add formula: Net Cash Flow = Operating + Investing + Financing
- Add formula: Cumulative Cash Flow = Previous Cumulative + Net Cash Flow

**Tab 5 - Break-Even Analysis**:
- Add formula: Contribution Margin = Price - Variable Cost
- Add formula: Break-Even Customers = Fixed Costs / Contribution Margin

### Step 3: Formatting

- Format currency columns as currency ($)
- Format percentages as percentage (%)
- Add borders and headers
- Use color coding (green for positive, red for negative)
- Add charts/graphs for visualization

### Step 4: Validation

- Verify all calculations
- Check that totals match across tabs
- Ensure consistency with FINANCIAL_PROJECTIONS.md document

---

## Key Calculations Verified

✅ **Revenue Reconciliation**:
- Base Scenario Year 1: Product totals ($155K) + Bundle/Combined ($95K) = $250K ✓
- Conservative Scenario Year 1: $155K (product totals only) ✓
- Optimistic Scenario Year 1: $400K (scaled appropriately) ✓

✅ **Cash Flow Reconciliation**:
- Operating Cash Flow = Revenue - Operating Expenses ✓
- Net Cash Flow = Operating + Investing + Financing ✓
- Cumulative Cash Flow = Running total ✓
- Years 4-5 operating expenses included ✓

✅ **Cost Structure**:
- Total Costs = Fixed + Variable + One-Time ✓
- All years (1-5) complete ✓

---

## Notes

1. **Bundle/Combined Revenue**: This line item represents additional revenue from:
   - Ecosystem bundles (multiple products sold together)
   - Cross-sell opportunities
   - Enterprise deals
   - Additional revenue streams beyond individual product sales

2. **Operating Expenses**: Quarterly breakdowns are proportional to revenue growth. Annual totals are shown in Tab 3.

3. **One-Time Costs**: Only in Year 1 (development completion, marketing setup, legal/professional, infrastructure setup).

4. **Financing Cash Flow**: 
   - Year 1: $85K funding received
   - Year 2: $250K funding received, $10K loan repayment
   - Year 3: $650K funding received, $25K loan repayment
   - Year 4-5: Loan repayments only (no new funding)

---

## Status

**Status**: ✅ COMPLETE - All 6 tabs created, calculations verified

**Next Steps**:
1. Import into Excel/Google Sheets
2. Add formulas for automatic calculations
3. Format professionally
4. Create charts/graphs
5. Final validation

---

**Files Created**: 2026-01-07  
**Version**: 1.0  
**Ready for**: Excel/Google Sheets conversion

