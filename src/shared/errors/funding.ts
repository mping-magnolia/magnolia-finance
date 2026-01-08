/**
 * Funding opportunity error classes
 */

import { FinanceBaseError } from './base.js';

/**
 * Base error for all funding opportunity operations
 */
export class FundingOpportunityError extends FinanceBaseError {
  constructor(message: string, cause?: Error) {
    super(message, cause);
    this.name = 'FundingOpportunityError';
  }
}

/**
 * Error thrown during eligibility checking operations
 */
export class EligibilityError extends FinanceBaseError {
  constructor(message: string, cause?: Error) {
    super(message, cause);
    this.name = 'EligibilityError';
  }
}

