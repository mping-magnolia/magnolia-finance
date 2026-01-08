/**
 * Performance tests for agents
 */

import { describe, it, expect } from 'vitest';
import { GrantResearchAgent } from '../../src/agents/grant-research/index.js';
import { GrantWritingAgent } from '../../src/agents/grant-writing/index.js';
import { BusinessFinanceAgent } from '../../src/agents/business-finance/index.js';
import type { Task, AgentContext } from 'magnolia-orchestration/src/agents/agent.js';

describe('Agent Performance', () => {
  const context: AgentContext = {
    agentId: 'test-agent',
    sessionId: 'test-session',
    taskId: 'test-task'
  };

  describe('Grant Research Agent', () => {
    it('should execute within reasonable time', async () => {
      const agent = new GrantResearchAgent();
      const task: Task = {
        id: 'task-1',
        type: 'grant-research',
        description: 'Research grants',
        context: { organizationType: 'startup' },
        metadata: {}
      };

      const startTime = Date.now();
      const response = await agent.execute(task, context);
      const duration = Date.now() - startTime;

      expect(response.success).toBe(true);
      expect(duration).toBeLessThan(5000); // Should complete in under 5 seconds
    });
  });

  describe('Grant Writing Agent', () => {
    it('should execute within reasonable time', async () => {
      const agent = new GrantWritingAgent();
      const task: Task = {
        id: 'task-2',
        type: 'grant-writing',
        description: 'Write proposal',
        context: {
          grantOpportunity: { id: 'grant-1', title: 'Test Grant' }
        },
        metadata: {}
      };

      const startTime = Date.now();
      const response = await agent.execute(task, context);
      const duration = Date.now() - startTime;

      expect(response.success).toBe(true);
      expect(duration).toBeLessThan(5000);
    });
  });

  describe('Business Finance Agent', () => {
    it('should execute within reasonable time', async () => {
      const agent = new BusinessFinanceAgent();
      const task: Task = {
        id: 'task-3',
        type: 'financial-analysis',
        description: 'Analyze finances',
        context: {
          financialData: { revenue: 100000, expenses: 80000 }
        },
        metadata: {}
      };

      const startTime = Date.now();
      const response = await agent.execute(task, context);
      const duration = Date.now() - startTime;

      expect(response.success).toBe(true);
      expect(duration).toBeLessThan(5000);
    });
  });
});

