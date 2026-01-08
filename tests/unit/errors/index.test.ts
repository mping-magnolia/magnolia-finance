/**
 * Unit tests for error index barrel exports
 */

import { describe, it, expect } from 'vitest';
import {
  FinanceBaseError,
  GrantResearchError,
  GrantWritingError,
  GrantApplicationError,
  FinancialAnalysisError,
  BudgetError,
  ForecastingError,
  BusinessPlanError,
  SectionError,
  FundingOpportunityError,
  EligibilityError,
  PresentationError,
  SlideGenerationError
} from '../../../src/shared/errors/index.js';
import { AppError } from 'magnolia-orchestration/src/errors/base.js';

describe('Error Index Exports', () => {
  it('should export FinanceBaseError', () => {
    expect(FinanceBaseError).toBeDefined();
    const error = new FinanceBaseError('Test');
    expect(error).toBeInstanceOf(AppError);
  });

  it('should export all grant errors', () => {
    expect(GrantResearchError).toBeDefined();
    expect(GrantWritingError).toBeDefined();
    expect(GrantApplicationError).toBeDefined();
    
    const researchError = new GrantResearchError('Test');
    expect(researchError).toBeInstanceOf(AppError);
  });

  it('should export all finance errors', () => {
    expect(FinancialAnalysisError).toBeDefined();
    expect(BudgetError).toBeDefined();
    expect(ForecastingError).toBeDefined();
    
    const analysisError = new FinancialAnalysisError('Test');
    expect(analysisError).toBeInstanceOf(AppError);
  });

  it('should export all business plan errors', () => {
    expect(BusinessPlanError).toBeDefined();
    expect(SectionError).toBeDefined();
    
    const planError = new BusinessPlanError('Test');
    expect(planError).toBeInstanceOf(AppError);
  });

  it('should export all funding errors', () => {
    expect(FundingOpportunityError).toBeDefined();
    expect(EligibilityError).toBeDefined();
    
    const fundingError = new FundingOpportunityError('Test');
    expect(fundingError).toBeInstanceOf(AppError);
  });

  it('should export all presentation errors', () => {
    expect(PresentationError).toBeDefined();
    expect(SlideGenerationError).toBeDefined();
    
    const presentationError = new PresentationError('Test');
    expect(presentationError).toBeInstanceOf(AppError);
  });
});

