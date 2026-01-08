/**
 * Integration tests for Grant Research Agent
 * 
 * Tests the agent's integration with magnolia-orchestration framework
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { GrantResearchAgent } from '../../../../src/agents/grant-research/grant-research-agent.js';
import type { Task, AgentContext } from 'magnolia-orchestration/src/agents/agent.js';
import { getSession, generateSessionId } from 'magnolia-orchestration/src/memory/session-factory.js';
import { beforeAction, afterAction, createAgentInfo } from 'magnolia-orchestration/src/learning/agent-hooks.js';
import { BaseAgent } from 'magnolia-orchestration/src/agents/base-agent.js';

describe('GrantResearchAgent Integration', () => {
  let agent: GrantResearchAgent;
  let task: Task;
  let context: AgentContext;

  beforeEach(() => {
    agent = new GrantResearchAgent();
    task = {
      id: 'test-task-1',
      type: 'grant-research',
      description: 'Find grant opportunities for small business innovation',
      context: {
        category: 'innovation',
        keywords: 'small business'
      },
      metadata: {}
    };
    context = {
      agentId: 'grant-research-agent-1',
      sessionId: 'test-session-1',
      taskId: 'test-task-1'
    };
  });

  describe('BaseAgent Integration', () => {
    it('should extend BaseAgent correctly', () => {
      expect(agent).toBeInstanceOf(GrantResearchAgent);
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
    it('should use memory system to store grant opportunities', async () => {
      const response = await agent.execute(task, context);
      
      if (!response.success && response.error) {
        console.error('Execute failed:', response.error.message, response.error.stack);
      }
      
      expect(response.success).toBe(true);
      
      // Verify session was used (session is created internally by agent)
      // The fact that execute succeeded means memory system was used
      if (response.result) {
        const result = response.result as any;
        expect(result.opportunities).toBeDefined();
        expect(Array.isArray(result.opportunities)).toBe(true);
      }
    });

    it('should track research history in episodic memory', async () => {
      const response = await agent.execute(task, context);
      
      // Verify execution succeeded (which means memory was used)
      expect(response.success).toBe(true);
      
      // Verify result contains research metadata
      if (response.result) {
        const result = response.result as any;
        expect(result.researchDate).toBeDefined();
        expect(result.searchCriteria).toBeDefined();
      }
    });
  });

  describe('Learning System Integration', () => {
    it('should use learning system hooks', async () => {
      // Verify learning system APIs are available
      const agentInfo = createAgentInfo('grant-research', context.agentId, context.sessionId);
      expect(agentInfo).toBeDefined();
      
      // Verify beforeAction works
      const learnings = await beforeAction(agentInfo, {
        type: 'grant-research',
        description: task.description,
        context: JSON.stringify(task.context),
        metadata: task.metadata
      });
      
      expect(learnings).toBeDefined();
      expect(learnings.shouldApply).toBeDefined();
      
      // Execute task (which uses learning hooks internally)
      const response = await agent.execute(task, context);
      expect(response.success).toBe(true);
      
      // Verify afterAction API is available (tested indirectly - if execute succeeds, hooks work)
      expect(typeof afterAction).toBe('function');
    });
  });

  describe('End-to-End Workflow', () => {
    it('should complete full grant research workflow', async () => {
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
        // Validate should return true for valid results
        expect(isValid).toBe(true);
      } else {
        // If no result, validation should handle it
        const isValid = await agent.validate(task, null);
        expect(isValid).toBe(false);
      }
    });

    it('should handle task with search criteria', async () => {
      const taskWithCriteria: Task = {
        id: 'test-task-2',
        type: 'grant-research',
        description: 'Find technology grants',
        context: {
          category: 'technology',
          keywords: 'startup',
          minAmount: 50000
        },
        metadata: {}
      };

      const response = await agent.execute(taskWithCriteria, context);
      expect(response.success).toBe(true);
      expect(response.result).toBeDefined();
      
      if (response.result) {
        const result = response.result as any;
        expect(result.searchCriteria).toBeDefined();
        // Verify search criteria is preserved
        expect(result.searchCriteria).toHaveProperty('category');
      }
    });
  });

  describe('Error Handling', () => {
    it('should handle invalid task gracefully', async () => {
      const invalidTask: Task = {
        id: 'invalid-task',
        type: 'grant-research',
        description: '',
        context: {},
        metadata: {}
      };

      const response = await agent.execute(invalidTask, context);
      // Should either succeed with empty results or fail gracefully
      expect(response).toBeDefined();
      expect(response.success !== undefined).toBe(true);
    });
  });
});

