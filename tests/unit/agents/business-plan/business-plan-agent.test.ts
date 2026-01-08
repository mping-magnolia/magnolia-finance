/**
 * Unit tests for Business Plan Agent
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { BusinessPlanAgent } from '../../../../src/agents/business-plan/business-plan-agent.js';
import type { Task, AgentContext } from 'magnolia-orchestration/src/agents/agent.js';
import { BusinessPlanError, SectionError } from '../../../../src/shared/errors/index.js';
import { BaseAgent } from 'magnolia-orchestration/src/agents/base-agent.js';
import { MAX_BUSINESS_PLAN_SIZE, MIN_BUSINESS_PLAN_COMPLETENESS } from '../../../../src/config/constants.js';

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

describe('BusinessPlanAgent', () => {
  let agent: BusinessPlanAgent;
  let mockSession: {
    addItems: ReturnType<typeof vi.fn>;
    getItems: ReturnType<typeof vi.fn>;
  };

  beforeEach(async () => {
    agent = new BusinessPlanAgent();
    
    mockSession = {
      addItems: vi.fn(() => Promise.resolve()),
      getItems: vi.fn(() => Promise.resolve([]))
    };

    const { getSession } = await import('magnolia-orchestration/src/memory/session-factory.js');
    vi.mocked(getSession).mockResolvedValue(mockSession as any);
  });

  describe('Constructor', () => {
    it('should create instance of BusinessPlanAgent', () => {
      expect(agent).toBeInstanceOf(BusinessPlanAgent);
      expect(agent).toBeInstanceOf(BaseAgent);
    });
  });

  describe('canHandle', () => {
    it('should handle business-plan tasks', () => {
      const task: Task = {
        id: 'task-1',
        type: 'business-plan',
        description: 'Create business plan',
        context: {},
        metadata: {}
      };
      expect(agent.canHandle(task)).toBe(true);
    });

    it('should handle plan-creation tasks', () => {
      const task: Task = {
        id: 'task-2',
        type: 'plan-creation',
        description: 'Create plan',
        context: {},
        metadata: {}
      };
      expect(agent.canHandle(task)).toBe(true);
    });

    it('should handle section-writing tasks', () => {
      const task: Task = {
        id: 'task-3',
        type: 'section-writing',
        description: 'Write section',
        context: {},
        metadata: {}
      };
      expect(agent.canHandle(task)).toBe(true);
    });

    it('should handle financial-projections tasks', () => {
      const task: Task = {
        id: 'task-4',
        type: 'financial-projections',
        description: 'Create projections',
        context: {},
        metadata: {}
      };
      expect(agent.canHandle(task)).toBe(true);
    });

    it('should handle market-analysis tasks', () => {
      const task: Task = {
        id: 'task-5',
        type: 'market-analysis',
        description: 'Analyze market',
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
        type: 'business-plan',
        description: 'Create plan',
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
        type: 'business-plan',
        description: 'Create plan',
        context: {},
        metadata: {}
      };

      const result = {
        plan: {
          id: 'plan-1',
          title: 'Test Plan',
          sections: [],
          financialProjections: { revenue: [], expenses: [], cashFlow: [], assumptions: [] },
          marketAnalysis: { targetMarket: 'Test Market', marketSize: 1000000, competition: [], trends: [], opportunities: [] },
          completeness: 0.95,
          status: 'review' as const,
          createdAt: new Date(),
          updatedAt: new Date()
        },
        completeness: 0.95,
        recommendations: [],
        qualityScore: 0.85
      };

      const isValid = await agent.validate(task, result);
      expect(isValid).toBe(true);
    });

    it('should reject invalid result structure', async () => {
      const task: Task = {
        id: 'task-1',
        type: 'business-plan',
        description: 'Create plan',
        context: {},
        metadata: {}
      };

      const invalidResults = [
        null,
        undefined,
        {},
        { plan: {} },
        { plan: { id: 'plan-1' } }, // Missing required fields
        {
          plan: {
            id: 'plan-1',
            title: 'Test',
            sections: [],
            financialProjections: { revenue: [], expenses: [], cashFlow: [], assumptions: [] },
            marketAnalysis: { targetMarket: '', marketSize: 0, competition: [], trends: [], opportunities: [] },
            completeness: 0.5, // Below minimum
            status: 'draft' as const,
            createdAt: new Date(),
            updatedAt: new Date()
          },
          completeness: 0.5,
          recommendations: [],
          qualityScore: 0.5
        }
      ];

      for (const invalidResult of invalidResults) {
        const isValid = await agent.validate(task, invalidResult);
        expect(isValid).toBe(false);
      }
    });

    it('should reject plans exceeding size limit', async () => {
      const task: Task = {
        id: 'task-1',
        type: 'business-plan',
        description: 'Create plan',
        context: {},
        metadata: {}
      };

      // Create a plan that exceeds size limit
      const largeContent = 'x'.repeat(MAX_BUSINESS_PLAN_SIZE + 1000);
      const result = {
        plan: {
          id: 'plan-1',
          title: 'Test Plan',
          sections: [{ id: 's1', name: 'Test', type: 'executive-summary' as const, content: largeContent, order: 0, completed: true }],
          financialProjections: { revenue: [], expenses: [], cashFlow: [], assumptions: [] },
          marketAnalysis: { targetMarket: 'Test', marketSize: 1000000, competition: [], trends: [], opportunities: [] },
          completeness: 0.95,
          status: 'review' as const,
          createdAt: new Date(),
          updatedAt: new Date()
        },
        completeness: 0.95,
        recommendations: [],
        qualityScore: 0.85
      };

      const isValid = await agent.validate(task, result);
      expect(isValid).toBe(false);
    });
  });

  describe('execute', () => {
    it('should execute business plan task successfully', async () => {
      const task: Task = {
        id: 'task-1',
        type: 'business-plan',
        description: 'Create business plan',
        context: {
          title: 'Test Business Plan'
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
        expect(result.plan).toBeDefined();
        expect(result.completeness).toBeDefined();
        expect(result.qualityScore).toBeDefined();
      }
    });

    it('should store plan in memory', async () => {
      const task: Task = {
        id: 'task-2',
        type: 'business-plan',
        description: 'Create plan',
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
    it('should use MAX_BUSINESS_PLAN_SIZE', () => {
      expect(MAX_BUSINESS_PLAN_SIZE).toBeDefined();
      expect(MAX_BUSINESS_PLAN_SIZE).toBe(1_000_000);
    });

    it('should use MIN_BUSINESS_PLAN_COMPLETENESS', () => {
      expect(MIN_BUSINESS_PLAN_COMPLETENESS).toBeDefined();
      expect(MIN_BUSINESS_PLAN_COMPLETENESS).toBe(0.90);
    });
  });
});

