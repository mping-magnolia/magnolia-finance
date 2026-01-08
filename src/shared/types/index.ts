/**
 * Extended types for Magnolia Finance
 * 
 * These types extend the base types from magnolia-orchestration
 * with additional properties needed for finance agents.
 */

import type { 
  Task as BaseTask, 
  AgentContext as BaseAgentContext
} from 'magnolia-orchestration/src/agents/agent.js';

/**
 * Extended task context with finance-specific properties
 */
export interface FinanceTaskContext {
  /** Additional metadata for finance tasks */
  [key: string]: unknown;
}

/**
 * Extended task with metadata support
 */
export interface FinanceTask extends Omit<BaseTask, 'context'> {
  context: FinanceTaskContext;
  /** Optional metadata for the task */
  metadata?: Record<string, unknown>;
}

/**
 * Extended agent context with session tracking
 */
export interface FinanceAgentContext extends BaseAgentContext {
  /** Agent identifier for learning system */
  agentId?: string;
  /** Session identifier for memory system */
  sessionId?: string;
}

// Re-export base types for convenience
export type { BaseTask, BaseAgentContext };
