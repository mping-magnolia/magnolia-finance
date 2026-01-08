/**
 * Business plan error classes
 */

import { FinanceBaseError } from './base.js';

/**
 * Base error for all business plan operations
 */
export class BusinessPlanError extends FinanceBaseError {
  constructor(message: string, cause?: Error) {
    super(message, cause);
    this.name = 'BusinessPlanError';
  }
}

/**
 * Error thrown during business plan section operations
 */
export class SectionError extends FinanceBaseError {
  constructor(message: string, cause?: Error) {
    super(message, cause);
    this.name = 'SectionError';
  }
}

