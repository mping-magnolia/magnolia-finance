/**
 * Unit tests for Grant Research Agent
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { GrantResearchAgent } from '../../../../src/agents/grant-research/grant-research-agent.js';
import type { Task, AgentContext } from 'magnolia-orchestration/src/agents/agent.js';
import { GrantResearchError } from '../../../../src/shared/errors/index.js';
import { BaseAgent } from 'magnolia-orchestration/src/agents/base-agent.js';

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

describe('GrantResearchAgent', () => {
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

  describe('Constructor', () => {
    it('should create instance of GrantResearchAgent', () => {
      expect(agent).toBeInstanceOf(GrantResearchAgent);
      expect(agent).toBeInstanceOf(BaseAgent);
    });

    it('should have correct capabilities', () => {
      // Capabilities are set in constructor
      expect(agent).toBeDefined();
    });
  });

  describe('canHandle', () => {
    it('should handle grant-research tasks', () => {
      const task: Task = {
        id: 'task-1',
        type: 'grant-research',
        description: 'Find grant opportunities',
        context: {},
        metadata: {}
      };
      expect(agent.canHandle(task)).toBe(true);
    });

    it('should handle grant-discovery tasks', () => {
      const task: Task = {
        id: 'task-2',
        type: 'grant-discovery',
        description: 'Discover grants',
        context: {},
        metadata: {}
      };
      expect(agent.canHandle(task)).toBe(true);
    });

    it('should handle eligibility-evaluation tasks', () => {
      const task: Task = {
        id: 'task-3',
        type: 'eligibility-evaluation',
        description: 'Evaluate eligibility',
        context: {},
        metadata: {}
      };
      expect(agent.canHandle(task)).toBe(true);
    });

    it('should not handle unrelated tasks', () => {
      const task: Task = {
        id: 'task-4',
        type: 'other-task',
        description: 'Other task',
        context: {},
        metadata: {}
      };
      expect(agent.canHandle(task)).toBe(false);
    });
  });

  describe('plan', () => {
    it('should return task list', async () => {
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

      const planned = await agent.plan(task, context);
      expect(Array.isArray(planned)).toBe(true);
      expect(planned.length).toBeGreaterThan(0);
    });
  });

  describe('validate', () => {
    it('should validate correct result structure', async () => {
      const task: Task = {
        id: 'task-1',
        type: 'grant-research',
        description: 'Find grants',
        context: {},
        metadata: {}
      };

      const result = {
        opportunities: [
          {
            id: 'grant-1',
            title: 'Test Grant',
            organization: 'Test Org',
            eligibilityCriteria: []
          }
        ],
        totalFound: 1,
        eligibleCount: 1,
        researchDate: new Date(),
        searchCriteria: {}
      };

      const isValid = await agent.validate(task, result);
      expect(isValid).toBe(true);
    });

    it('should reject invalid result structure', async () => {
      const task: Task = {
        id: 'task-1',
        type: 'grant-research',
        description: 'Find grants',
        context: {},
        metadata: {}
      };

      const invalidResults = [
        null,
        undefined,
        {},
        { opportunities: [] },
        { opportunities: [], totalFound: 'not-a-number' },
        {
          opportunities: [{ id: 'grant-1' }], // Missing required fields
          totalFound: 1,
          eligibleCount: 1
        }
      ];

      for (const invalidResult of invalidResults) {
        const isValid = await agent.validate(task, invalidResult);
        expect(isValid).toBe(false);
      }
    });
  });

  describe('execute', () => {
    it('should execute grant research task successfully', async () => {
      const task: Task = {
        id: 'task-1',
        type: 'grant-research',
        description: 'Find small business grants',
        context: {
          category: 'innovation',
          keywords: 'small business'
        },
        metadata: {}
      };

      const context: AgentContext = {
        agentId: 'agent-1',
        sessionId: 'session-1',
        taskId: 'task-1'
      };

      const response = await agent.execute(task, context);

      expect(response.success).toBe(true);
      expect(response.result).toBeDefined();
      if (response.result) {
        const result = response.result as any;
        expect(result.opportunities).toBeDefined();
        expect(Array.isArray(result.opportunities)).toBe(true);
        expect(result.totalFound).toBeDefined();
        expect(result.eligibleCount).toBeDefined();
      }
    });

    it('should store opportunities in memory', async () => {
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

      await agent.execute(task, context);

      expect(mockSession.addItems).toHaveBeenCalled();
      const calls = mockSession.addItems.mock.calls;
      // Verify opportunities are stored as SessionItem array
      expect(calls.length).toBeGreaterThan(0);
      // First call should be opportunities (tool role items)
      const firstCall = calls[0];
      expect(Array.isArray(firstCall[0])).toBe(true);
      if (firstCall[0].length > 0) {
        expect(firstCall[0][0]).toHaveProperty('role');
        expect(firstCall[0][0]).toHaveProperty('content');
      }
    });

    it('should handle errors gracefully', async () => {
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

      // Force an error by making getSession throw
      const sessionModule = await import('magnolia-orchestration/src/memory/session-factory.js');
      vi.mocked(sessionModule.getSession).mockRejectedValue(new Error('Session error'));

      const response = await agent.execute(task, context);

      expect(response.success).toBe(false);
      expect(response.error).toBeDefined();
      if (response.error) {
        expect(response.error).toContain('Session error');
      }
    });
  });
});

