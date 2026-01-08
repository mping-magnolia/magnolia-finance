/**
 * Configuration constants for Magnolia Finance agents
 * 
 * These constants define size limits, step budgets, cache TTLs,
 * and other configuration values used throughout the finance agents.
 */

// ============================================================================
// Size Limits (in bytes)
// ============================================================================

/**
 * Maximum size for grant proposal documents (500KB)
 */
export const MAX_GRANT_PROPOSAL_SIZE = 500_000;

/**
 * Maximum size for business plan documents (1MB)
 */
export const MAX_BUSINESS_PLAN_SIZE = 1_000_000;

/**
 * Maximum size for presentation files including images/assets (10MB)
 */
export const MAX_PRESENTATION_SIZE = 10_000_000;

/**
 * Maximum size for financial model files (500KB)
 */
export const MAX_FINANCIAL_MODEL_SIZE = 500_000;

// ============================================================================
// Step Budgets (Analysis Paralysis Prevention)
// ============================================================================

/**
 * Maximum number of analysis-only steps before action is required
 * Prevents analysis paralysis, forces action after 2 analysis-only steps
 */
export const MAX_ANALYSIS_STEPS = 2;

/**
 * Maximum grant research iterations before recommending action (5 iterations)
 */
export const MAX_RESEARCH_ITERATIONS = 5;

/**
 * Maximum proposal revision rounds (3 rounds)
 */
export const MAX_REVISION_ROUNDS = 3;

/**
 * Timeout for step budget enforcement (60 seconds)
 */
export const STEP_BUDGET_TIMEOUT_MS = 60 * 1000;

/**
 * Action trigger threshold - force action after this many analysis steps
 */
export const ACTION_TRIGGER_THRESHOLD = 2;

// ============================================================================
// Cache TTLs (Time To Live in milliseconds)
// ============================================================================

/**
 * Grant opportunities cache TTL (24 hours)
 */
export const GRANT_OPPORTUNITIES_CACHE_TTL = 86_400_000;

/**
 * Funding database cache TTL (7 days)
 */
export const FUNDING_DATABASE_CACHE_TTL = 604_800_000;

/**
 * Eligibility check cache TTL (1 hour)
 */
export const ELIGIBILITY_CHECK_CACHE_TTL = 3_600_000;

/**
 * Financial data cache TTL (1 hour)
 */
export const FINANCIAL_DATA_CACHE_TTL = 3_600_000;

// ============================================================================
// Quality Metrics Thresholds
// ============================================================================

/**
 * Target grant success rate (25% - realistic for competitive grants)
 */
export const TARGET_GRANT_SUCCESS_RATE = 0.25;

/**
 * Minimum proposal quality score (75% - minimum acceptable quality threshold)
 */
export const MIN_PROPOSAL_QUALITY_SCORE = 0.75;

/**
 * Minimum business plan completeness (90% - required sections must be complete)
 */
export const MIN_BUSINESS_PLAN_COMPLETENESS = 0.90;

/**
 * Minimum slides for a complete presentation (8 slides)
 */
export const MIN_PRESENTATION_SLIDE_COUNT = 8;

/**
 * Minimum review quality score for approval (85% - high quality threshold)
 */
export const MIN_REVIEW_APPROVAL_SCORE = 0.85;

/**
 * Minimum review quality score for revision (60% - needs improvement)
 */
export const MIN_REVIEW_REVISION_SCORE = 0.60;

/**
 * Review cache TTL (1 hour)
 */
export const REVIEW_CACHE_TTL = 3_600_000;

// ============================================================================
// RAG Configuration Defaults
// ============================================================================

/**
 * Default topK for RAG context retrieval (10 results)
 */
export const DEFAULT_RAG_TOP_K = 10;

/**
 * Default minimum score for RAG context (0.4)
 */
export const DEFAULT_RAG_MIN_SCORE = 0.4;

// ============================================================================
// Agent Configuration
// ============================================================================

/**
 * Default agent response timeout (30 seconds)
 */
export const DEFAULT_AGENT_TIMEOUT_MS = 30 * 1000;

/**
 * Maximum retry attempts for agent operations
 */
export const MAX_RETRY_ATTEMPTS = 3;

/**
 * Retry delay between attempts (1 second)
 */
export const RETRY_DELAY_MS = 1000;

// ============================================================================
// File Size Limits (for code modularity)
// ============================================================================

/**
 * Maximum recommended file size in lines (500 lines)
 */
export const MAX_FILE_SIZE_LINES = 500;

