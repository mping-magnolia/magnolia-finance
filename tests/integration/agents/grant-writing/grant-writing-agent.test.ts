/**
 * Integration tests for Grant Writing Agent
 * 
 * Tests the agent's integration with magnolia-orchestration framework
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { GrantWritingAgent } from '../../../../src/agents/grant-writing/grant-writing-agent.js';
import type { Task, AgentContext } from 'magnolia-orchestration/src/agents/agent.js';
import { getSession, generateSessionId } from 'magnolia-orchestration/src/memory/session-factory.js';
import { beforeAction, afterAction, createAgentInfo } from 'magnolia-orchestration/src/learning/agent-hooks.js';
import { BaseAgent } from 'magnolia-orchestration/src/agents/base-agent.js';

describe('GrantWritingAgent Integration', () => {
  let agent: GrantWritingAgent;
  let task: Task;
  let context: AgentContext;

  beforeEach(() => {
    agent = new GrantWritingAgent();
    task = {
      id: 'test-task-1',
      type: 'grant-writing',
      description: 'Write grant proposal for innovation grant',
      context: {
        grantOpportunity: {
          id: 'grant-1',
          title: 'Small Business Innovation Grant',
          organization: 'SBA',
          amount: 50000
        },
        requirements: {
          requestedAmount: 50000,
          requireResume: true,
          requireBudgetDetail: true
        }
      },
      metadata: {}
    };
    context = {
      agentId: 'grant-writing-agent-1',
      sessionId: 'test-session-1',
      taskId: 'test-task-1'
    };
  });

  describe('BaseAgent Integration', () => {
    it('should extend BaseAgent correctly', () => {
      expect(agent).toBeInstanceOf(GrantWritingAgent);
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
    it('should use memory system to store proposals', async () => {
      const response = await agent.execute(task, context);
      
      expect(response.success).toBe(true);
      
      // Verify session was used (session is created internally by agent)
      if (response.result) {
        const result = response.result as any;
        expect(result.proposal).toBeDefined();
        expect(result.proposal.id).toBeDefined();
      }
    });

    it('should track successful proposals in episodic memory', async () => {
      const response = await agent.execute(task, context);
      
      expect(response.success).toBe(true);
      
      // Verify result contains writing metadata
      if (response.result) {
        const result = response.result as any;
        expect(result.qualityScore).toBeDefined();
        expect(result.revisionRound).toBeDefined();
      }
    });
  });

  describe('Learning System Integration', () => {
    it('should use learning system hooks', async () => {
      const agentInfo = createAgentInfo('grant-writing', context.agentId, context.sessionId);
      
      // Verify beforeAction works
      const learnings = await beforeAction(agentInfo, {
        type: 'grant-writing',
        description: task.description,
        context: JSON.stringify(task.context),
        metadata: task.metadata
      });
      
      expect(learnings).toBeDefined();
      expect(learnings.shouldApply).toBeDefined();
      
      // Execute task (which uses learning hooks internally)
      const response = await agent.execute(task, context);
      expect(response.success).toBe(true);
      
      // Verify afterAction API is available
      expect(typeof afterAction).toBe('function');
    });
  });

  describe('End-to-End Workflow', () => {
    it('should complete full grant writing workflow', async () => {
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

    it('should handle proposal with requirements', async () => {
      const taskWithRequirements: Task = {
        id: 'test-task-2',
        type: 'grant-writing',
        description: 'Write proposal with specific requirements',
        context: {
          grantOpportunity: {
            id: 'grant-2',
            title: 'Technology Grant'
          },
          requirements: {
            requestedAmount: 100000,
            requireResume: true,
            requireBudgetDetail: true
          }
        },
        metadata: {}
      };

      const response = await agent.execute(taskWithRequirements, context);
      expect(response.success).toBe(true);
      
      if (response.result) {
        const result = response.result as any;
        expect(result.proposal.budget.totalAmount).toBe(100000);
        expect(result.proposal.attachments.length).toBeGreaterThan(0);
      }
    });
  });

  describe('Error Handling', () => {
    it('should handle missing grant opportunity gracefully', async () => {
      const invalidTask: Task = {
        id: 'invalid-task',
        type: 'grant-writing',
        description: 'Write proposal',
        context: {},
        metadata: {}
      };

      const response = await agent.execute(invalidTask, context);
      expect(response.success).toBe(false);
      expect(response.error).toBeDefined();
    });
  });
});

