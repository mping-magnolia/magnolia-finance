/**
 * Test utilities and helpers for finance agent tests
 */

import { TaskPriority, TaskStatus } from 'magnolia-orchestration/src/agents/agent.js';
import type { FinanceTask, FinanceAgentContext } from '../../src/shared/types/index.js';

/**
 * Mock Task type (matches FinanceTask interface)
 */
export interface MockTask {
  id: string;
  type: string;
  description: string;
  context: Record<string, unknown>;
  metadata: Record<string, unknown>;
  priority?: TaskPriority;
  status?: TaskStatus;
  dependencies?: string[];
  createdAt?: Date;
}

/**
 * Create a mock task for testing
 */
export function createMockTask(overrides?: Partial<MockTask>): FinanceTask {
  return {
    id: 'test-task-1',
    type: 'test',
    description: 'Test task',
    context: {},
    metadata: {},
    priority: TaskPriority.MEDIUM,
    status: TaskStatus.PENDING,
    dependencies: [],
    createdAt: new Date(),
    ...overrides
  };
}

/**
 * Create a mock agent context
 */
export function createMockAgentContext(overrides?: Record<string, unknown>): FinanceAgentContext {
  return {
    conversationHistory: [],
    sharedKnowledge: new Map(),
    files: new Map(),
    agentId: 'test-agent',
    sessionId: 'test-session',
    ...overrides
  } as FinanceAgentContext;
}

/**
 * Wait for a specified amount of time (for testing timeouts)
 */
export function wait(ms: number): Promise<void> {
  return new Promise(resolve => {
    setTimeout(resolve, ms);
  });
}

/**
 * Create a test error
 */
export function createTestError(message = 'Test error'): Error {
  return new Error(message);
}

/**
 * Verify error is instance of expected class
 */
export function expectError(
  error: unknown,
  ErrorClass: new (...args: unknown[]) => Error
): void {
  expect(error).toBeInstanceOf(ErrorClass);
  if (error instanceof Error) {
    expect(error.message).toBeDefined();
  }
}

// Re-export types for tests
export type { FinanceTask, FinanceAgentContext };
export { TaskPriority, TaskStatus };

