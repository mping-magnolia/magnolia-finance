/**
 * Unit tests for finance error classes
 */

import { describe, it, expect } from 'vitest';
import { FinancialAnalysisError, BudgetError, ForecastingError } from '../../../src/shared/errors/finance.js';
import { FinanceBaseError } from '../../../src/shared/errors/base.js';
import { AppError } from 'magnolia-orchestration/src/errors/base.js';

describe('FinancialAnalysisError', () => {
  it('should extend FinanceBaseError', () => {
    const error = new FinancialAnalysisError('Test error');
    expect(error).toBeInstanceOf(FinancialAnalysisError);
    expect(error).toBeInstanceOf(FinanceBaseError);
    expect(error).toBeInstanceOf(AppError);
  });

  it('should have correct name', () => {
    const error = new FinancialAnalysisError('Test error');
    expect(error.name).toBe('FinancialAnalysisError');
  });

  it('should have correct message', () => {
    const message = 'Financial analysis failed';
    const error = new FinancialAnalysisError(message);
    expect(error.message).toBe(message);
  });

  it('should accept cause error', () => {
    const cause = new Error('Original error');
    const error = new FinancialAnalysisError('Test error', cause);
    expect(error.cause).toBe(cause);
  });
});

describe('BudgetError', () => {
  it('should extend FinanceBaseError', () => {
    const error = new BudgetError('Test error');
    expect(error).toBeInstanceOf(BudgetError);
    expect(error).toBeInstanceOf(FinanceBaseError);
    expect(error).toBeInstanceOf(AppError);
  });

  it('should have correct name', () => {
    const error = new BudgetError('Test error');
    expect(error.name).toBe('BudgetError');
  });

  it('should have correct message', () => {
    const message = 'Budget calculation failed';
    const error = new BudgetError(message);
    expect(error.message).toBe(message);
  });

  it('should accept cause error', () => {
    const cause = new Error('Original error');
    const error = new BudgetError('Test error', cause);
    expect(error.cause).toBe(cause);
  });
});

describe('ForecastingError', () => {
  it('should extend FinanceBaseError', () => {
    const error = new ForecastingError('Test error');
    expect(error).toBeInstanceOf(ForecastingError);
    expect(error).toBeInstanceOf(FinanceBaseError);
    expect(error).toBeInstanceOf(AppError);
  });

  it('should have correct name', () => {
    const error = new ForecastingError('Test error');
    expect(error.name).toBe('ForecastingError');
  });

  it('should have correct message', () => {
    const message = 'Forecast generation failed';
    const error = new ForecastingError(message);
    expect(error.message).toBe(message);
  });

  it('should accept cause error', () => {
    const cause = new Error('Original error');
    const error = new ForecastingError('Test error', cause);
    expect(error.cause).toBe(cause);
  });
});

