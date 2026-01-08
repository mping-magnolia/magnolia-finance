/**
 * Unit tests for configuration constants
 */

import { describe, it, expect } from 'vitest';
import {
  MAX_GRANT_PROPOSAL_SIZE,
  MAX_BUSINESS_PLAN_SIZE,
  MAX_PRESENTATION_SIZE,
  MAX_FINANCIAL_MODEL_SIZE,
  MAX_ANALYSIS_STEPS,
  MAX_RESEARCH_ITERATIONS,
  MAX_REVISION_ROUNDS,
  GRANT_OPPORTUNITIES_CACHE_TTL,
  FUNDING_DATABASE_CACHE_TTL,
  ELIGIBILITY_CHECK_CACHE_TTL,
  FINANCIAL_DATA_CACHE_TTL,
  TARGET_GRANT_SUCCESS_RATE,
  MIN_PROPOSAL_QUALITY_SCORE,
  MIN_BUSINESS_PLAN_COMPLETENESS,
  MIN_PRESENTATION_SLIDE_COUNT
} from '../../../src/config/constants.js';

describe('Size Limits', () => {
  it('should define MAX_GRANT_PROPOSAL_SIZE', () => {
    expect(MAX_GRANT_PROPOSAL_SIZE).toBe(500_000);
  });

  it('should define MAX_BUSINESS_PLAN_SIZE', () => {
    expect(MAX_BUSINESS_PLAN_SIZE).toBe(1_000_000);
  });

  it('should define MAX_PRESENTATION_SIZE', () => {
    expect(MAX_PRESENTATION_SIZE).toBe(10_000_000);
  });

  it('should define MAX_FINANCIAL_MODEL_SIZE', () => {
    expect(MAX_FINANCIAL_MODEL_SIZE).toBe(500_000);
  });
});

describe('Step Budgets', () => {
  it('should define MAX_ANALYSIS_STEPS', () => {
    expect(MAX_ANALYSIS_STEPS).toBe(2);
  });

  it('should define MAX_RESEARCH_ITERATIONS', () => {
    expect(MAX_RESEARCH_ITERATIONS).toBe(5);
  });

  it('should define MAX_REVISION_ROUNDS', () => {
    expect(MAX_REVISION_ROUNDS).toBe(3);
  });
});

describe('Cache TTLs', () => {
  it('should define GRANT_OPPORTUNITIES_CACHE_TTL', () => {
    expect(GRANT_OPPORTUNITIES_CACHE_TTL).toBe(86_400_000); // 24 hours
  });

  it('should define FUNDING_DATABASE_CACHE_TTL', () => {
    expect(FUNDING_DATABASE_CACHE_TTL).toBe(604_800_000); // 7 days
  });

  it('should define ELIGIBILITY_CHECK_CACHE_TTL', () => {
    expect(ELIGIBILITY_CHECK_CACHE_TTL).toBe(3_600_000); // 1 hour
  });

  it('should define FINANCIAL_DATA_CACHE_TTL', () => {
    expect(FINANCIAL_DATA_CACHE_TTL).toBe(3_600_000); // 1 hour
  });
});

describe('Quality Metrics', () => {
  it('should define TARGET_GRANT_SUCCESS_RATE', () => {
    expect(TARGET_GRANT_SUCCESS_RATE).toBe(0.25);
  });

  it('should define MIN_PROPOSAL_QUALITY_SCORE', () => {
    expect(MIN_PROPOSAL_QUALITY_SCORE).toBe(0.75);
  });

  it('should define MIN_BUSINESS_PLAN_COMPLETENESS', () => {
    expect(MIN_BUSINESS_PLAN_COMPLETENESS).toBe(0.90);
  });

  it('should define MIN_PRESENTATION_SLIDE_COUNT', () => {
    expect(MIN_PRESENTATION_SLIDE_COUNT).toBe(8);
  });
});

