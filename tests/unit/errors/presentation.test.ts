/**
 * Unit tests for presentation error classes
 */

import { describe, it, expect } from 'vitest';
import { PresentationError, SlideGenerationError } from '../../../src/shared/errors/presentation.js';
import { FinanceBaseError } from '../../../src/shared/errors/base.js';
import { AppError } from 'magnolia-orchestration/src/errors/base.js';

describe('PresentationError', () => {
  it('should extend FinanceBaseError', () => {
    const error = new PresentationError('Test error');
    expect(error).toBeInstanceOf(PresentationError);
    expect(error).toBeInstanceOf(FinanceBaseError);
    expect(error).toBeInstanceOf(AppError);
  });

  it('should have correct name', () => {
    const error = new PresentationError('Test error');
    expect(error.name).toBe('PresentationError');
  });

  it('should have correct message', () => {
    const message = 'Presentation creation failed';
    const error = new PresentationError(message);
    expect(error.message).toBe(message);
  });

  it('should accept cause error', () => {
    const cause = new Error('Original error');
    const error = new PresentationError('Test error', cause);
    expect(error.cause).toBe(cause);
  });
});

describe('SlideGenerationError', () => {
  it('should extend FinanceBaseError', () => {
    const error = new SlideGenerationError('Test error');
    expect(error).toBeInstanceOf(SlideGenerationError);
    expect(error).toBeInstanceOf(FinanceBaseError);
    expect(error).toBeInstanceOf(AppError);
  });

  it('should have correct name', () => {
    const error = new SlideGenerationError('Test error');
    expect(error.name).toBe('SlideGenerationError');
  });

  it('should have correct message', () => {
    const message = 'Slide generation failed';
    const error = new SlideGenerationError(message);
    expect(error.message).toBe(message);
  });

  it('should accept cause error', () => {
    const cause = new Error('Original error');
    const error = new SlideGenerationError('Test error', cause);
    expect(error.cause).toBe(cause);
  });
});

