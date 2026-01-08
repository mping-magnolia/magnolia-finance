/**
 * Unit tests for funding error classes
 */

import { describe, it, expect } from 'vitest';
import { FundingOpportunityError, EligibilityError } from '../../../src/shared/errors/funding.js';
import { FinanceBaseError } from '../../../src/shared/errors/base.js';
import { AppError } from 'magnolia-orchestration/src/errors/base.js';

describe('FundingOpportunityError', () => {
  it('should extend FinanceBaseError', () => {
    const error = new FundingOpportunityError('Test error');
    expect(error).toBeInstanceOf(FundingOpportunityError);
    expect(error).toBeInstanceOf(FinanceBaseError);
    expect(error).toBeInstanceOf(AppError);
  });

  it('should have correct name', () => {
    const error = new FundingOpportunityError('Test error');
    expect(error.name).toBe('FundingOpportunityError');
  });

  it('should have correct message', () => {
    const message = 'Funding opportunity research failed';
    const error = new FundingOpportunityError(message);
    expect(error.message).toBe(message);
  });

  it('should accept cause error', () => {
    const cause = new Error('Original error');
    const error = new FundingOpportunityError('Test error', cause);
    expect(error.cause).toBe(cause);
  });
});

describe('EligibilityError', () => {
  it('should extend FinanceBaseError', () => {
    const error = new EligibilityError('Test error');
    expect(error).toBeInstanceOf(EligibilityError);
    expect(error).toBeInstanceOf(FinanceBaseError);
    expect(error).toBeInstanceOf(AppError);
  });

  it('should have correct name', () => {
    const error = new EligibilityError('Test error');
    expect(error.name).toBe('EligibilityError');
  });

  it('should have correct message', () => {
    const message = 'Eligibility check failed';
    const error = new EligibilityError(message);
    expect(error.message).toBe(message);
  });

  it('should accept cause error', () => {
    const cause = new Error('Original error');
    const error = new EligibilityError('Test error', cause);
    expect(error.cause).toBe(cause);
  });
});

