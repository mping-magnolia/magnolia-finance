/**
 * Presentation error classes
 */

import { FinanceBaseError } from './base.js';

/**
 * Base error for all presentation operations
 */
export class PresentationError extends FinanceBaseError {
  constructor(message: string, cause?: Error) {
    super(message, cause);
    this.name = 'PresentationError';
  }
}

/**
 * Error thrown during slide generation operations
 */
export class SlideGenerationError extends FinanceBaseError {
  constructor(message: string, cause?: Error) {
    super(message, cause);
    this.name = 'SlideGenerationError';
  }
}

