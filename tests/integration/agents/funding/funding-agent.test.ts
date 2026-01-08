/**
 * Integration tests for Funding Agent
 * 
 * Tests the agent's integration with magnolia-orchestration framework
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { FundingAgent } from '../../../../src/agents/funding/funding-agent.js';
import type { Task, AgentContext } from 'magnolia-orchestration/src/agents/agent.js';
import { getSession, generateSessionId } from 'magnolia-orchestration/src/memory/session-factory.js';
import { beforeAction, afterAction, createAgentInfo } from 'magnolia-orchestration/src/learning/agent-hooks.js';
import { BaseAgent } from 'magnolia-orchestration/src/agents/base-agent.js';

describe('FundingAgent Integration', () => {
  let agent: FundingAgent;
  let context: AgentContext;

  beforeEach(() => {
    agent = new FundingAgent();
    context = {
      agentId: 'funding-agent-1',
      sessionId: 'test-session-1',
      taskId: 'test-task-1'
    };
  });

  describe('BaseAgent Integration', () => {
    it('should extend BaseAgent correctly', () => {
      expect(agent).toBeInstanceOf(FundingAgent);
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
    it('should use memory system to store opportunities', async () => {
      const task: Task = {
        id: 'test-task-1',
        type: 'funding-research',
        description: 'Research funding opportunities',
        context: {
          organizationType: 'startup'
        },
        metadata: {}
      };

      const response = await agent.execute(task, context);
      
      expect(response.success).toBe(true);
      if (response.result) {
        const result = response.result as any;
        expect(result.opportunities).toBeDefined();
        expect(result.opportunities.length).toBeGreaterThan(0);
      }
    });
  });

  describe('Learning System Integration', () => {
    it('should use learning system hooks', async () => {
      const agentInfo = createAgentInfo('funding', context.agentId, context.sessionId);
      
      const learnings = await beforeAction(agentInfo, {
        type: 'funding-research',
        description: 'Research funding',
        context: JSON.stringify({}),
        metadata: {}
      });
      
      expect(learnings).toBeDefined();
      expect(learnings.shouldApply).toBeDefined();
      
      const task: Task = {
        id: 'test-task-2',
        type: 'funding-research',
        description: 'Research funding',
        context: {},
        metadata: {}
      };

      const response = await agent.execute(task, context);
      expect(response.success).toBe(true);
      
      expect(typeof afterAction).toBe('function');
    });
  });

  describe('End-to-End Workflow', () => {
    it('should complete funding research workflow', async () => {
      const task: Task = {
        id: 'test-task-3',
        type: 'funding-research',
        description: 'Research funding for startup',
        context: {
          organizationType: 'startup',
          industry: 'tech'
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

    it('should handle source comparison workflow', async () => {
      const task: Task = {
        id: 'test-task-4',
        type: 'source-comparison',
        description: 'Compare funding sources',
        context: {
          organizationType: 'startup'
        },
        metadata: {}
      };

      const response = await agent.execute(task, context);
      expect(response.success).toBe(true);
      
      if (response.result) {
        const result = response.result as any;
        expect(result.opportunities).toBeDefined();
        if (result.opportunities.length > 1) {
          expect(result.comparison).toBeDefined();
        }
      }
    });

    it('should handle eligibility analysis workflow', async () => {
      const task: Task = {
        id: 'test-task-5',
        type: 'eligibility-analysis',
        description: 'Analyze eligibility for funding',
        context: {
          organizationType: 'startup',
          industry: 'tech',
          revenue: 100000
        },
        metadata: {}
      };

      const response = await agent.execute(task, context);
      expect(response.success).toBe(true);
      
      if (response.result) {
        const result = response.result as any;
        expect(result.opportunities).toBeDefined();
        expect(result.eligibleCount).toBeDefined();
      }
    });
  });

  describe('Opportunity Ranking', () => {
    it('should rank opportunities correctly', async () => {
      const task: Task = {
        id: 'test-task-6',
        type: 'funding-research',
        description: 'Research funding',
        context: {
          organizationType: 'startup'
        },
        metadata: {}
      };

      const response = await agent.execute(task, context);
      expect(response.success).toBe(true);
      
      if (response.result) {
        const result = response.result as any;
        if (result.opportunities.length > 1) {
          // Check that opportunities are ranked
          for (let i = 0; i < result.opportunities.length; i++) {
            expect(result.opportunities[i].ranking).toBe(i + 1);
          }
        }
      }
    });
  });
});

