/**
 * Plan review error classes
 */

import { FinanceBaseError } from './base.js';

/**
 * Base error for all plan review operations
 */
export class PlanReviewError extends FinanceBaseError {
  constructor(message: string, cause?: Error) {
    super(message, cause);
    this.name = 'PlanReviewError';
  }
}

