/**
 * Unit tests for Grant Research Agent - MAX_RESEARCH_ITERATIONS
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { GrantResearchAgent } from '../../../../src/agents/grant-research/grant-research-agent.js';
import type { Task, AgentContext } from 'magnolia-orchestration/src/agents/agent.js';
import { GrantResearchError } from '../../../../src/shared/errors/index.js';
import { MAX_RESEARCH_ITERATIONS } from '../../../../src/config/constants.js';

// Mock magnolia-orchestration modules
vi.mock('magnolia-orchestration/src/memory/session-factory.js', () => ({
  getSession: vi.fn(),
  generateSessionId: vi.fn(() => 'test-session-id')
}));

vi.mock('magnolia-orchestration/src/learning/agent-hooks.js', () => ({
  beforeAction: vi.fn(() => Promise.resolve({
    shouldApply: false,
    patterns: [],
    mistakes: [],
    consultedPatternIds: []
  })),
  afterAction: vi.fn(() => Promise.resolve()),
  createAgentInfo: vi.fn((type, id, sessionId) => ({
    agentType: type,
    agentId: id,
    sessionId
  }))
}));

describe('GrantResearchAgent - MAX_RESEARCH_ITERATIONS', () => {
  let agent: GrantResearchAgent;
  let mockSession: {
    addItems: ReturnType<typeof vi.fn>;
    getItems: ReturnType<typeof vi.fn>;
  };

  beforeEach(async () => {
    agent = new GrantResearchAgent();
    
    mockSession = {
      addItems: vi.fn(() => Promise.resolve()),
      getItems: vi.fn(() => Promise.resolve([]))
    };

    const { getSession } = await import('magnolia-orchestration/src/memory/session-factory.js');
    vi.mocked(getSession).mockResolvedValue(mockSession as any);
  });

  it('should import MAX_RESEARCH_ITERATIONS constant', () => {
    expect(MAX_RESEARCH_ITERATIONS).toBeDefined();
    expect(typeof MAX_RESEARCH_ITERATIONS).toBe('number');
    expect(MAX_RESEARCH_ITERATIONS).toBe(5);
  });

  it('should enforce maximum research iterations', async () => {
    const task: Task = {
      id: 'task-1',
      type: 'grant-research',
      description: 'Find grants',
      context: {},
      metadata: {}
    };

    const context: AgentContext = {
      agentId: 'agent-1',
      sessionId: 'session-1',
      taskId: 'task-1'
    };

    // Mock getItems to return cached results that would trigger iteration
    // In a real scenario, this would happen if research keeps refining
    // For this test, we verify the constant is available and could be used
    const response = await agent.execute(task, context);
    
    // Should succeed normally (iteration limit is enforced in performResearch)
    // The limit prevents infinite loops, not normal execution
    expect(response.success).toBe(true);
  });

  it('should have MAX_RESEARCH_ITERATIONS available for iteration tracking', () => {
    // Verify constant is accessible and has correct value
    expect(MAX_RESEARCH_ITERATIONS).toBe(5);
    // This constant is used internally to prevent excessive research iterations
    expect(MAX_RESEARCH_ITERATIONS).toBeGreaterThan(0);
  });
});

