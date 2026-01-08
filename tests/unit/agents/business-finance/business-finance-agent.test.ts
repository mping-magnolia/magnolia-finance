/**
 * Unit tests for Business Finance Agent
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { BusinessFinanceAgent } from '../../../../src/agents/business-finance/business-finance-agent.js';
import type { Task, AgentContext } from 'magnolia-orchestration/src/agents/agent.js';
import { FinancialAnalysisError, BudgetError, ForecastingError } from '../../../../src/shared/errors/index.js';
import { BaseAgent } from 'magnolia-orchestration/src/agents/base-agent.js';
import { MAX_FINANCIAL_MODEL_SIZE, MAX_ANALYSIS_STEPS, FINANCIAL_DATA_CACHE_TTL } from '../../../../src/config/constants.js';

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

describe('BusinessFinanceAgent', () => {
  let agent: BusinessFinanceAgent;
  let mockSession: {
    addItems: ReturnType<typeof vi.fn>;
    getItems: ReturnType<typeof vi.fn>;
  };

  beforeEach(async () => {
    agent = new BusinessFinanceAgent();
    
    mockSession = {
      addItems: vi.fn(() => Promise.resolve()),
      getItems: vi.fn(() => Promise.resolve([]))
    };

    const { getSession } = await import('magnolia-orchestration/src/memory/session-factory.js');
    vi.mocked(getSession).mockResolvedValue(mockSession as any);
  });

  describe('Constructor', () => {
    it('should create instance of BusinessFinanceAgent', () => {
      expect(agent).toBeInstanceOf(BusinessFinanceAgent);
      expect(agent).toBeInstanceOf(BaseAgent);
    });
  });

  describe('canHandle', () => {
    it('should handle financial-analysis tasks', () => {
      const task: Task = {
        id: 'task-1',
        type: 'financial-analysis',
        description: 'Analyze financial data',
        context: {},
        metadata: {}
      };
      expect(agent.canHandle(task)).toBe(true);
    });

    it('should handle budgeting tasks', () => {
      const task: Task = {
        id: 'task-2',
        type: 'budgeting',
        description: 'Create budget',
        context: {},
        metadata: {}
      };
      expect(agent.canHandle(task)).toBe(true);
    });

    it('should handle forecasting tasks', () => {
      const task: Task = {
        id: 'task-3',
        type: 'forecasting',
        description: 'Create forecast',
        context: {},
        metadata: {}
      };
      expect(agent.canHandle(task)).toBe(true);
    });

    it('should handle financial-modeling tasks', () => {
      const task: Task = {
        id: 'task-4',
        type: 'financial-modeling',
        description: 'Build model',
        context: {},
        metadata: {}
      };
      expect(agent.canHandle(task)).toBe(true);
    });

    it('should handle cash-flow-analysis tasks', () => {
      const task: Task = {
        id: 'task-5',
        type: 'cash-flow-analysis',
        description: 'Analyze cash flow',
        context: {},
        metadata: {}
      };
      expect(agent.canHandle(task)).toBe(true);
    });

    it('should handle budget-analysis tasks', () => {
      const task: Task = {
        id: 'task-6',
        type: 'budget-analysis',
        description: 'Analyze budget',
        context: {},
        metadata: {}
      };
      expect(agent.canHandle(task)).toBe(true);
    });

    it('should handle ratio-analysis tasks', () => {
      const task: Task = {
        id: 'task-7',
        type: 'ratio-analysis',
        description: 'Analyze ratios',
        context: {},
        metadata: {}
      };
      expect(agent.canHandle(task)).toBe(true);
    });

    it('should not handle unrelated tasks', () => {
      const task: Task = {
        id: 'task-8',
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
        type: 'financial-analysis',
        description: 'Analyze finances',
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
    it('should validate financial analysis result', async () => {
      const task: Task = {
        id: 'task-1',
        type: 'financial-analysis',
        description: 'Analyze finances',
        context: {},
        metadata: {}
      };

      const result = {
        analysis: {
          id: 'analysis-1',
          type: 'ratio-analysis' as const,
          period: 'Q1 2026',
          data: {},
          insights: [],
          createdAt: new Date()
        },
        qualityScore: 0.85,
        recommendations: []
      };

      const isValid = await agent.validate(task, result);
      expect(isValid).toBe(true);
    });

    it('should validate budget result', async () => {
      const task: Task = {
        id: 'task-2',
        type: 'budgeting',
        description: 'Create budget',
        context: {},
        metadata: {}
      };

      const result = {
        budget: {
          id: 'budget-1',
          period: 'Q1 2026',
          totalRevenue: 100000,
          totalExpenses: 80000,
          categories: [],
          variance: [],
          createdAt: new Date()
        },
        qualityScore: 0.75,
        recommendations: []
      };

      const isValid = await agent.validate(task, result);
      expect(isValid).toBe(true);
    });

    it('should reject invalid result structure', async () => {
      const task: Task = {
        id: 'task-1',
        type: 'financial-analysis',
        description: 'Analyze finances',
        context: {},
        metadata: {}
      };

      const invalidResults = [
        null,
        undefined,
        {},
        { qualityScore: 0.5 }, // Missing analysis
        { analysis: {}, qualityScore: 1.5 }, // Invalid quality score
        { analysis: {}, qualityScore: -0.1 } // Invalid quality score
      ];

      for (const invalidResult of invalidResults) {
        const isValid = await agent.validate(task, invalidResult);
        expect(isValid).toBe(false);
      }
    });
  });

  describe('execute', () => {
    it('should execute financial analysis task successfully', async () => {
      const task: Task = {
        id: 'task-1',
        type: 'financial-analysis',
        description: 'Analyze financial data',
        context: {
          financialData: { revenue: 100000, expenses: 80000 }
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
        expect(result.analysis).toBeDefined();
        expect(result.qualityScore).toBeDefined();
      }
    });

    it('should execute budgeting task successfully', async () => {
      const task: Task = {
        id: 'task-2',
        type: 'budgeting',
        description: 'Create budget',
        context: {
          budgetData: { revenue: 100000, expenses: 80000 }
        },
        metadata: {}
      };

      const context: AgentContext = {
        agentId: 'agent-1',
        sessionId: 'session-1',
        taskId: 'task-2'
      };

      const response = await agent.execute(task, context);

      expect(response.success).toBe(true);
      expect(response.result).toBeDefined();
      if (response.result) {
        const result = response.result as any;
        expect(result.budget).toBeDefined();
        expect(result.budget.categories).toBeDefined();
      }
    });

    it('should enforce maximum analysis steps', async () => {
      const task: Task = {
        id: 'task-3',
        type: 'financial-analysis',
        description: 'Analyze finances',
        context: {},
        metadata: {
          analysisSteps: MAX_ANALYSIS_STEPS
        }
      };

      const context: AgentContext = {
        agentId: 'agent-1',
        sessionId: 'session-1',
        taskId: 'task-3'
      };

      const response = await agent.execute(task, context);

      expect(response.success).toBe(false);
      expect(response.error).toBeDefined();
      if (response.error) {
        expect(response.error).toContain('Maximum analysis steps');
      }
    });

    it('should store results in memory', async () => {
      const task: Task = {
        id: 'task-4',
        type: 'financial-analysis',
        description: 'Analyze finances',
        context: {},
        metadata: {}
      };

      const context: AgentContext = {
        agentId: 'agent-1',
        sessionId: 'session-1',
        taskId: 'task-4'
      };

      await agent.execute(task, context);

      expect(mockSession.addItems).toHaveBeenCalled();
      const calls = mockSession.addItems.mock.calls;
      expect(calls.length).toBeGreaterThan(0);
    });
  });

  describe('Configuration Constants', () => {
    it('should use MAX_FINANCIAL_MODEL_SIZE', () => {
      expect(MAX_FINANCIAL_MODEL_SIZE).toBeDefined();
      expect(MAX_FINANCIAL_MODEL_SIZE).toBe(500_000);
    });

    it('should use MAX_ANALYSIS_STEPS', () => {
      expect(MAX_ANALYSIS_STEPS).toBeDefined();
      expect(MAX_ANALYSIS_STEPS).toBe(2);
    });

    it('should use FINANCIAL_DATA_CACHE_TTL', () => {
      expect(FINANCIAL_DATA_CACHE_TTL).toBeDefined();
      expect(FINANCIAL_DATA_CACHE_TTL).toBe(3_600_000);
    });
  });
});

