/**
 * Unit tests for business plan error classes
 */

import { describe, it, expect } from 'vitest';
import { BusinessPlanError, SectionError } from '../../../src/shared/errors/business-plan.js';
import { FinanceBaseError } from '../../../src/shared/errors/base.js';
import { AppError } from 'magnolia-orchestration/src/errors/base.js';

describe('BusinessPlanError', () => {
  it('should extend FinanceBaseError', () => {
    const error = new BusinessPlanError('Test error');
    expect(error).toBeInstanceOf(BusinessPlanError);
    expect(error).toBeInstanceOf(FinanceBaseError);
    expect(error).toBeInstanceOf(AppError);
  });

  it('should have correct name', () => {
    const error = new BusinessPlanError('Test error');
    expect(error.name).toBe('BusinessPlanError');
  });

  it('should have correct message', () => {
    const message = 'Business plan creation failed';
    const error = new BusinessPlanError(message);
    expect(error.message).toBe(message);
  });

  it('should accept cause error', () => {
    const cause = new Error('Original error');
    const error = new BusinessPlanError('Test error', cause);
    expect(error.cause).toBe(cause);
  });
});

describe('SectionError', () => {
  it('should extend FinanceBaseError', () => {
    const error = new SectionError('Test error');
    expect(error).toBeInstanceOf(SectionError);
    expect(error).toBeInstanceOf(FinanceBaseError);
    expect(error).toBeInstanceOf(AppError);
  });

  it('should have correct name', () => {
    const error = new SectionError('Test error');
    expect(error.name).toBe('SectionError');
  });

  it('should have correct message', () => {
    const message = 'Section generation failed';
    const error = new SectionError(message);
    expect(error.message).toBe(message);
  });

  it('should accept cause error', () => {
    const cause = new Error('Original error');
    const error = new SectionError('Test error', cause);
    expect(error.cause).toBe(cause);
  });
});

