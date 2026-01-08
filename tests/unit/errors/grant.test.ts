/**
 * Unit tests for grant error classes
 */

import { describe, it, expect } from 'vitest';
import { GrantResearchError, GrantWritingError, GrantApplicationError } from '../../../src/shared/errors/grant.js';
import { FinanceBaseError } from '../../../src/shared/errors/base.js';
import { AppError } from 'magnolia-orchestration/src/errors/base.js';

describe('GrantResearchError', () => {
  it('should extend FinanceBaseError', () => {
    const error = new GrantResearchError('Test error');
    expect(error).toBeInstanceOf(GrantResearchError);
    expect(error).toBeInstanceOf(FinanceBaseError);
    expect(error).toBeInstanceOf(AppError);
  });

  it('should have correct name', () => {
    const error = new GrantResearchError('Test error');
    expect(error.name).toBe('GrantResearchError');
  });
});

describe('GrantWritingError', () => {
  it('should extend FinanceBaseError', () => {
    const error = new GrantWritingError('Test error');
    expect(error).toBeInstanceOf(GrantWritingError);
    expect(error).toBeInstanceOf(FinanceBaseError);
    expect(error).toBeInstanceOf(AppError);
  });

  it('should have correct name', () => {
    const error = new GrantWritingError('Test error');
    expect(error.name).toBe('GrantWritingError');
  });
});

describe('GrantApplicationError', () => {
  it('should extend FinanceBaseError', () => {
    const error = new GrantApplicationError('Test error');
    expect(error).toBeInstanceOf(GrantApplicationError);
    expect(error).toBeInstanceOf(FinanceBaseError);
    expect(error).toBeInstanceOf(AppError);
  });

  it('should have correct name', () => {
    const error = new GrantApplicationError('Test error');
    expect(error.name).toBe('GrantApplicationError');
  });
});

