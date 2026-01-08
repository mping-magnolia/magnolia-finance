/**
 * Unit tests for Funding Agent
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { FundingAgent } from '../../../../src/agents/funding/funding-agent.js';
import type { Task, AgentContext } from 'magnolia-orchestration/src/agents/agent.js';
import { FundingOpportunityError, EligibilityError } from '../../../../src/shared/errors/index.js';
import { BaseAgent } from 'magnolia-orchestration/src/agents/base-agent.js';
import { FUNDING_DATABASE_CACHE_TTL, ELIGIBILITY_CHECK_CACHE_TTL } from '../../../../src/config/constants.js';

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

describe('FundingAgent', () => {
  let agent: FundingAgent;
  let mockSession: {
    addItems: ReturnType<typeof vi.fn>;
    getItems: ReturnType<typeof vi.fn>;
  };

  beforeEach(async () => {
    agent = new FundingAgent();
    
    mockSession = {
      addItems: vi.fn(() => Promise.resolve()),
      getItems: vi.fn(() => Promise.resolve([]))
    };

    const { getSession } = await import('magnolia-orchestration/src/memory/session-factory.js');
    vi.mocked(getSession).mockResolvedValue(mockSession as any);
  });

  describe('Constructor', () => {
    it('should create instance of FundingAgent', () => {
      expect(agent).toBeInstanceOf(FundingAgent);
      expect(agent).toBeInstanceOf(BaseAgent);
    });
  });

  describe('canHandle', () => {
    it('should handle funding-research tasks', () => {
      const task: Task = {
        id: 'task-1',
        type: 'funding-research',
        description: 'Research funding',
        context: {},
        metadata: {}
      };
      expect(agent.canHandle(task)).toBe(true);
    });

    it('should handle source-comparison tasks', () => {
      const task: Task = {
        id: 'task-2',
        type: 'source-comparison',
        description: 'Compare sources',
        context: {},
        metadata: {}
      };
      expect(agent.canHandle(task)).toBe(true);
    });

    it('should handle eligibility-analysis tasks', () => {
      const task: Task = {
        id: 'task-3',
        type: 'eligibility-analysis',
        description: 'Analyze eligibility',
        context: {},
        metadata: {}
      };
      expect(agent.canHandle(task)).toBe(true);
    });

    it('should handle opportunity-matching tasks', () => {
      const task: Task = {
        id: 'task-4',
        type: 'opportunity-matching',
        description: 'Match opportunities',
        context: {},
        metadata: {}
      };
      expect(agent.canHandle(task)).toBe(true);
    });

    it('should handle funding-opportunity tasks', () => {
      const task: Task = {
        id: 'task-5',
        type: 'funding-opportunity',
        description: 'Find opportunities',
        context: {},
        metadata: {}
      };
      expect(agent.canHandle(task)).toBe(true);
    });

    it('should not handle unrelated tasks', () => {
      const task: Task = {
        id: 'task-6',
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
        type: 'funding-research',
        description: 'Research funding',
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
        type: 'funding-research',
        description: 'Research funding',
        context: {},
        metadata: {}
      };

      const result = {
        opportunities: [
          {
            id: 'F001',
            name: 'Test Opportunity',
            type: 'grant' as const,
            organization: 'Test Org',
            amount: 50000,
            eligibility: { organizationType: ['startup'] },
            requirements: [],
            description: 'Test description',
            ranking: 1
          }
        ],
        totalFound: 1,
        eligibleCount: 1,
        researchDate: new Date().toISOString()
      };

      const isValid = await agent.validate(task, result);
      expect(isValid).toBe(true);
    });

    it('should reject invalid result structure', async () => {
      const task: Task = {
        id: 'task-1',
        type: 'funding-research',
        description: 'Research funding',
        context: {},
        metadata: {}
      };

      const invalidResults = [
        null,
        undefined,
        {},
        { opportunities: [] },
        { opportunities: [{ id: 'F001' }] }, // Missing required fields
        { opportunities: [], totalFound: -1 }, // Invalid count
        { opportunities: [], totalFound: 1, eligibleCount: -1 } // Invalid count
      ];

      for (const invalidResult of invalidResults) {
        const isValid = await agent.validate(task, invalidResult);
        expect(isValid).toBe(false);
      }
    });
  });

  describe('execute', () => {
    it('should execute funding research task successfully', async () => {
      const task: Task = {
        id: 'task-1',
        type: 'funding-research',
        description: 'Research funding opportunities',
        context: {
          organizationType: 'startup'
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
        expect(result.totalFound).toBeDefined();
        expect(result.eligibleCount).toBeDefined();
      }
    });

    it('should store opportunities in memory', async () => {
      const task: Task = {
        id: 'task-2',
        type: 'funding-research',
        description: 'Research funding',
        context: {},
        metadata: {}
      };

      const context: AgentContext = {
        agentId: 'agent-1',
        sessionId: 'session-1',
        taskId: 'task-2'
      };

      await agent.execute(task, context);

      expect(mockSession.addItems).toHaveBeenCalled();
      const calls = mockSession.addItems.mock.calls;
      expect(calls.length).toBeGreaterThan(0);
    });
  });

  describe('Configuration Constants', () => {
    it('should use FUNDING_DATABASE_CACHE_TTL', () => {
      expect(FUNDING_DATABASE_CACHE_TTL).toBeDefined();
      expect(FUNDING_DATABASE_CACHE_TTL).toBe(604_800_000);
    });

    it('should use ELIGIBILITY_CHECK_CACHE_TTL', () => {
      expect(ELIGIBILITY_CHECK_CACHE_TTL).toBeDefined();
      expect(ELIGIBILITY_CHECK_CACHE_TTL).toBe(3_600_000);
    });
  });
});

