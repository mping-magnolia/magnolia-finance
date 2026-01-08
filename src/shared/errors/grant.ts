/**
 * Grant-specific error classes
 */

import { FinanceBaseError } from './base.js';

/**
 * Base error for all grant research operations
 */
export class GrantResearchError extends FinanceBaseError {
  constructor(message: string, cause?: Error) {
    super(message, cause);
    this.name = 'GrantResearchError';
  }
}

/**
 * Base error for all grant writing operations
 */
export class GrantWritingError extends FinanceBaseError {
  constructor(message: string, cause?: Error) {
    super(message, cause);
    this.name = 'GrantWritingError';
  }
}

/**
 * Error thrown during grant application operations
 */
export class GrantApplicationError extends FinanceBaseError {
  constructor(message: string, cause?: Error) {
    super(message, cause);
    this.name = 'GrantApplicationError';
  }
}

