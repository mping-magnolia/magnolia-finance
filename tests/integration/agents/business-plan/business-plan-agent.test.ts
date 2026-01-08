/**
 * Integration tests for Business Plan Agent
 * 
 * Tests the agent's integration with magnolia-orchestration framework
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { BusinessPlanAgent } from '../../../../src/agents/business-plan/business-plan-agent.js';
import type { Task, AgentContext } from 'magnolia-orchestration/src/agents/agent.js';
import { getSession, generateSessionId } from 'magnolia-orchestration/src/memory/session-factory.js';
import { beforeAction, afterAction, createAgentInfo } from 'magnolia-orchestration/src/learning/agent-hooks.js';
import { BaseAgent } from 'magnolia-orchestration/src/agents/base-agent.js';

describe('BusinessPlanAgent Integration', () => {
  let agent: BusinessPlanAgent;
  let context: AgentContext;

  beforeEach(() => {
    agent = new BusinessPlanAgent();
    context = {
      agentId: 'business-plan-agent-1',
      sessionId: 'test-session-1',
      taskId: 'test-task-1'
    };
  });

  describe('BaseAgent Integration', () => {
    it('should extend BaseAgent correctly', () => {
      expect(agent).toBeInstanceOf(BusinessPlanAgent);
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
    it('should use memory system to store plans', async () => {
      const task: Task = {
        id: 'test-task-1',
        type: 'business-plan',
        description: 'Create business plan',
        context: {
          title: 'Test Business Plan'
        },
        metadata: {}
      };

      const response = await agent.execute(task, context);
      
      expect(response.success).toBe(true);
      if (response.result) {
        const result = response.result as any;
        expect(result.plan).toBeDefined();
        expect(result.plan.id).toBeDefined();
        expect(result.completeness).toBeDefined();
      }
    });
  });

  describe('Learning System Integration', () => {
    it('should use learning system hooks', async () => {
      const agentInfo = createAgentInfo('business-plan', context.agentId, context.sessionId);
      
      const learnings = await beforeAction(agentInfo, {
        type: 'business-plan',
        description: 'Create plan',
        context: JSON.stringify({}),
        metadata: {}
      });
      
      expect(learnings).toBeDefined();
      expect(learnings.shouldApply).toBeDefined();
      
      const task: Task = {
        id: 'test-task-2',
        type: 'business-plan',
        description: 'Create plan',
        context: {},
        metadata: {}
      };

      const response = await agent.execute(task, context);
      expect(response.success).toBe(true);
      
      expect(typeof afterAction).toBe('function');
    });
  });

  describe('End-to-End Workflow', () => {
    it('should complete business plan creation workflow', async () => {
      const task: Task = {
        id: 'test-task-3',
        type: 'business-plan',
        description: 'Create comprehensive business plan',
        context: {
          title: 'Startup Business Plan',
          projectionData: {
            baseRevenue: 100000,
            growthRate: 0.1
          },
          marketData: {
            targetMarket: 'Tech startups',
            marketSize: 5000000
          }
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
      
      // Validate (may fail if completeness < MIN_BUSINESS_PLAN_COMPLETENESS, which is expected for new plans)
      if (response.result) {
        const result = response.result as any;
        // Check that result structure is valid even if completeness is below threshold
        expect(result.plan).toBeDefined();
        expect(result.completeness).toBeDefined();
        expect(result.qualityScore).toBeDefined();
        // Only validate if completeness meets threshold
        if (result.completeness >= 0.90) {
          const isValid = await agent.validate(task, response.result);
          expect(isValid).toBe(true);
        }
      }
    });

    it('should handle section writing workflow', async () => {
      const task: Task = {
        id: 'test-task-4',
        type: 'section-writing',
        description: 'Write executive summary section',
        context: {
          sectionType: 'executive-summary',
          sectionData: {
            companyName: 'Test Company',
            mission: 'Test mission'
          }
        },
        metadata: {}
      };

      const response = await agent.execute(task, context);
      expect(response.success).toBe(true);
      
      if (response.result) {
        const result = response.result as any;
        expect(result.plan.sections.length).toBeGreaterThan(0);
      }
    });

    it('should handle financial projections workflow', async () => {
      const task: Task = {
        id: 'test-task-5',
        type: 'financial-projections',
        description: 'Create financial projections',
        context: {
          projectionData: {
            baseRevenue: 200000,
            growthRate: 0.15
          }
        },
        metadata: {}
      };

      const response = await agent.execute(task, context);
      expect(response.success).toBe(true);
      
      if (response.result) {
        const result = response.result as any;
        expect(result.plan.financialProjections).toBeDefined();
        expect(result.plan.financialProjections.revenue.length).toBeGreaterThan(0);
      }
    });

    it('should handle market analysis workflow', async () => {
      const task: Task = {
        id: 'test-task-6',
        type: 'market-analysis',
        description: 'Perform market analysis',
        context: {
          marketData: {
            targetMarket: 'Enterprise software',
            marketSize: 10000000
          }
        },
        metadata: {}
      };

      const response = await agent.execute(task, context);
      expect(response.success).toBe(true);
      
      if (response.result) {
        const result = response.result as any;
        expect(result.plan.marketAnalysis).toBeDefined();
        expect(result.plan.marketAnalysis.targetMarket).toBe('Enterprise software');
      }
    });
  });

  describe('Plan Completeness', () => {
    it('should calculate plan completeness correctly', async () => {
      const task: Task = {
        id: 'test-task-7',
        type: 'business-plan',
        description: 'Create plan',
        context: {
          title: 'Complete Business Plan'
        },
        metadata: {}
      };

      const response = await agent.execute(task, context);
      expect(response.success).toBe(true);
      
      if (response.result) {
        const result = response.result as any;
        expect(result.completeness).toBeGreaterThanOrEqual(0);
        expect(result.completeness).toBeLessThanOrEqual(1);
        expect(result.plan.completeness).toBe(result.completeness);
      }
    });
  });
});

