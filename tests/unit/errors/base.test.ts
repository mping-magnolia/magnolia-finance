/**
 * Unit tests for base error classes
 */

import { describe, it, expect } from 'vitest';
import { FinanceBaseError } from '../../../src/shared/errors/base.js';
import { AppError } from 'magnolia-orchestration/src/errors/base.js';

describe('FinanceBaseError', () => {
  it('should be defined', () => {
    expect(FinanceBaseError).toBeDefined();
    expect(typeof FinanceBaseError).toBe('function');
  });

  it('should extend AppError', () => {
    const error = new FinanceBaseError('Test error');
    expect(error).toBeInstanceOf(FinanceBaseError);
    expect(error).toBeInstanceOf(AppError);
  });

  it('should have correct name', () => {
    const error = new FinanceBaseError('Test error');
    expect(error.name).toBe('FinanceBaseError');
  });

  it('should have correct message', () => {
    const message = 'Test error message';
    const error = new FinanceBaseError(message);
    expect(error.message).toBe(message);
  });

  it('should accept cause error', () => {
    const cause = new Error('Original error');
    const error = new FinanceBaseError('Test error', cause);
    expect(error.cause).toBe(cause);
  });

  it('should accept context', () => {
    const context = { grantId: 'grant-123', proposalId: 'prop-456' };
    const error = new FinanceBaseError('Test error', undefined, context);
    expect(error.context).toBeDefined();
    expect(error.context.component).toBe('magnolia-finance');
  });
});

