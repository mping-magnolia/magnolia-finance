/**
 * Financial analysis error classes
 */

import { FinanceBaseError } from './base.js';

/**
 * Base error for all financial analysis operations
 */
export class FinancialAnalysisError extends FinanceBaseError {
  constructor(message: string, cause?: Error) {
    super(message, cause);
    this.name = 'FinancialAnalysisError';
  }
}

/**
 * Error thrown during budget operations
 */
export class BudgetError extends FinanceBaseError {
  constructor(message: string, cause?: Error) {
    super(message, cause);
    this.name = 'BudgetError';
  }
}

/**
 * Error thrown during forecasting operations
 */
export class ForecastingError extends FinanceBaseError {
  constructor(message: string, cause?: Error) {
    super(message, cause);
    this.name = 'ForecastingError';
  }
}

