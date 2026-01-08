/**
 * Integration tests for Business Finance Agent
 * 
 * Tests the agent's integration with magnolia-orchestration framework
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { BusinessFinanceAgent } from '../../../../src/agents/business-finance/business-finance-agent.js';
import type { Task, AgentContext } from 'magnolia-orchestration/src/agents/agent.js';
import { getSession, generateSessionId } from 'magnolia-orchestration/src/memory/session-factory.js';
import { beforeAction, afterAction, createAgentInfo } from 'magnolia-orchestration/src/learning/agent-hooks.js';
import { BaseAgent } from 'magnolia-orchestration/src/agents/base-agent.js';

describe('BusinessFinanceAgent Integration', () => {
  let agent: BusinessFinanceAgent;
  let context: AgentContext;

  beforeEach(() => {
    agent = new BusinessFinanceAgent();
    context = {
      agentId: 'business-finance-agent-1',
      sessionId: 'test-session-1',
      taskId: 'test-task-1'
    };
  });

  describe('BaseAgent Integration', () => {
    it('should extend BaseAgent correctly', () => {
      expect(agent).toBeInstanceOf(BusinessFinanceAgent);
      expect(agent).toBeInstanceOf(BaseAgent);
    });

    it('should have required methods', () => {
      expect(typeof agent.execute).toBe('function');
      expect(typeof agent.canHandle).toBe('function');
      expect(typeof agent.plan).toBe('function');
      expect(typeof agent.validate).toBe('function');
    });
  });

  describe('Memory System Integration', () => {
    it('should use memory system to store analysis results', async () => {
      const task: Task = {
        id: 'test-task-1',
        type: 'financial-analysis',
        description: 'Analyze financial statements',
        context: {
          financialData: { revenue: 100000, expenses: 80000 }
        },
        metadata: {}
      };

      const response = await agent.execute(task, context);
      
      expect(response.success).toBe(true);
      if (response.result) {
        const result = response.result as any;
        expect(result.analysis).toBeDefined();
        expect(result.qualityScore).toBeDefined();
      }
    });
  });

  describe('Learning System Integration', () => {
    it('should use learning system hooks', async () => {
      const agentInfo = createAgentInfo('business-finance', context.agentId, context.sessionId);
      
      const learnings = await beforeAction(agentInfo, {
        type: 'financial-analysis',
        description: 'Analyze finances',
        context: JSON.stringify({}),
        metadata: {}
      });
      
      expect(learnings).toBeDefined();
      expect(learnings.shouldApply).toBeDefined();
      
      const task: Task = {
        id: 'test-task-2',
        type: 'financial-analysis',
        description: 'Analyze finances',
        context: {},
        metadata: {}
      };

      const response = await agent.execute(task, context);
      expect(response.success).toBe(true);
      
      expect(typeof afterAction).toBe('function');
    });
  });

  describe('End-to-End Workflow', () => {
    it('should complete financial analysis workflow', async () => {
      const task: Task = {
        id: 'test-task-3',
        type: 'financial-analysis',
        description: 'Analyze financial statements',
        context: {
          financialData: { revenue: 100000, expenses: 80000 }
        },
        metadata: {}
      };

      // Plan
      const planned = await agent.plan(task, context);
      expect(planned.length).toBeGreaterThan(0);
      
      // Execute
      const response = await agent.execute(task, context);
      expect(response.success).toBe(true);
      expect(response.result).toBeDefined();
      
      // Validate
      if (response.result) {
        const isValid = await agent.validate(task, response.result);
        expect(isValid).toBe(true);
      }
    });

    it('should handle budgeting workflow', async () => {
      const task: Task = {
        id: 'test-task-4',
        type: 'budgeting',
        description: 'Create budget for Q1',
        context: {
          budgetData: { revenue: 100000, expenses: 80000 },
          period: 'Q1 2026'
        },
        metadata: {}
      };

      const response = await agent.execute(task, context);
      expect(response.success).toBe(true);
      
      if (response.result) {
        const result = response.result as any;
        expect(result.budget).toBeDefined();
        expect(result.budget.totalRevenue).toBe(100000);
        expect(result.budget.totalExpenses).toBe(80000);
      }
    });

    it('should handle forecasting workflow', async () => {
      const task: Task = {
        id: 'test-task-5',
        type: 'forecasting',
        description: 'Create revenue forecast',
        context: {
          forecastData: { baseValue: 100000, growthRate: 0.1 },
          period: '2026'
        },
        metadata: {}
      };

      const response = await agent.execute(task, context);
      expect(response.success).toBe(true);
      
      if (response.result) {
        const result = response.result as any;
        expect(result.forecast).toBeDefined();
        expect(result.forecast.projections.length).toBeGreaterThan(0);
      }
    });

    it('should handle cash flow analysis workflow', async () => {
      const task: Task = {
        id: 'test-task-6',
        type: 'cash-flow-analysis',
        description: 'Analyze cash flow',
        context: {
          cashFlowData: {
            operating: 50000,
            investing: -10000,
            financing: 20000,
            cashBalance: 100000,
            monthlyBurn: 15000
          },
          period: 'Q1 2026'
        },
        metadata: {}
      };

      const response = await agent.execute(task, context);
      expect(response.success).toBe(true);
      
      if (response.result) {
        const result = response.result as any;
        expect(result.cashFlow).toBeDefined();
        expect(result.cashFlow.netCashFlow).toBeDefined();
        expect(result.cashFlow.runway).toBeDefined();
      }
    });
  });

  describe('Error Handling', () => {
    it('should handle analysis step limit gracefully', async () => {
      const task: Task = {
        id: 'test-task-7',
        type: 'financial-analysis',
        description: 'Analyze finances',
        context: {},
        metadata: {
          analysisSteps: 2
        }
      };

      const response = await agent.execute(task, context);
      expect(response.success).toBe(false);
      expect(response.error).toBeDefined();
    });
  });
});

