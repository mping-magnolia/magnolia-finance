/**
 * Base error classes for Magnolia Finance agents
 * Extends magnolia-orchestration AppError
 */

import { AppError, ErrorType, ErrorSeverity, type ErrorContext } from 'magnolia-orchestration/src/errors/base.js';

/**
 * Base error class for all finance-related errors
 * Extends the AppError from magnolia-orchestration
 */
export class FinanceBaseError extends AppError {
  constructor(
    message: string,
    cause?: Error,
    context: ErrorContext = {}
  ) {
    super(
      message,
      ErrorType.INTERNAL_ERROR,
      ErrorSeverity.MEDIUM,
      500,
      {
        component: 'magnolia-finance',
        ...context
      },
      cause,
      false
    );
    this.name = 'FinanceBaseError';
  }
}

