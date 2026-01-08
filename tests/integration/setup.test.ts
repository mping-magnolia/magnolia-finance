/**
 * Integration test to verify magnolia-orchestration setup
 * 
 * This test verifies that:
 * 1. magnolia-orchestration can be imported
 * 2. BaseAgent can be extended
 * 3. Memory system APIs are accessible
 * 4. Learning system APIs are accessible
 * 
 * Requires npm link to be set up:
 * cd ../magnolia-orchestration && npm link
 * cd ../Magnolia-Finance && npm link magnolia-orchestration
 */

import { BaseAgent } from 'magnolia-orchestration/src/agents/base-agent.js';
import type { Task, AgentContext, AgentResponse } from 'magnolia-orchestration/src/agents/agent.js';
import { AgentRole } from 'magnolia-orchestration/src/agents/agent.js';
import { getSession, generateSessionId } from 'magnolia-orchestration/src/memory/session-factory.js';
import { beforeAction, afterAction, createAgentInfo } from 'magnolia-orchestration/src/learning/agent-hooks.js';
import { AppError } from 'magnolia-orchestration/src/errors/base.js';
import { GrantResearchError } from '../../src/shared/errors/index.js';
import { describe, it, expect } from 'vitest';

describe('magnolia-orchestration Integration', () => {
  describe('BaseAgent Import', () => {
    it('should be able to import BaseAgent', () => {
      expect(BaseAgent).toBeDefined();
      expect(typeof BaseAgent).toBe('function');
    });

    it('should be able to extend BaseAgent', () => {
      class TestAgent extends BaseAgent {
        constructor() {
          super(
            AgentRole.CODER,
            'Test Agent',
            'Test agent for integration',
            ['test'],
            undefined,
            undefined,
            undefined
          );
        }

        async execute(task: Task, context: AgentContext): Promise<AgentResponse> {
          return {
            success: true,
            result: { test: true }
          };
        }

        canHandle(task: Task): boolean {
          return task.type === 'test';
        }

        async plan(task: Task, context: AgentContext): Promise<Task[]> {
          return [task];
        }

        async validate(task: Task, result: unknown): Promise<boolean> {
          return true;
        }
      }

      const agent = new TestAgent();
      expect(agent).toBeDefined();
      expect(agent).toBeInstanceOf(BaseAgent);
    });
  });

  describe('Memory System API', () => {
    it('should be able to import memory session factory', () => {
      expect(getSession).toBeDefined();
      expect(typeof getSession).toBe('function');
      expect(generateSessionId).toBeDefined();
      expect(typeof generateSessionId).toBe('function');
    });

    it('should be able to get a session', async () => {
      const sessionId = generateSessionId('test');
      const session = await getSession(sessionId);
      expect(session).toBeDefined();
      expect(session.sessionId).toBe(sessionId);
      expect(session.getItems).toBeDefined();
      expect(session.addItems).toBeDefined();
      expect(session.getMetadata).toBeDefined();
      expect(typeof session.getItems).toBe('function');
      expect(typeof session.addItems).toBe('function');
    });
  });

  describe('Learning System API', () => {
    it('should be able to import learning hooks', () => {
      expect(beforeAction).toBeDefined();
      expect(afterAction).toBeDefined();
      expect(createAgentInfo).toBeDefined();
    });

    it('should be able to use learning hooks', async () => {
      const agentInfo = createAgentInfo('test-agent', 'agent-id', 'test-session-id');
      expect(agentInfo).toBeDefined();
      expect(agentInfo.agentType).toBe('test-agent');
      expect(agentInfo.agentId).toBe('agent-id');
      
      const learnings = await beforeAction(agentInfo, {
        type: 'action',
        description: 'test action',
        context: 'test context',
        metadata: {}
      });
      expect(learnings).toBeDefined();
      expect(learnings.shouldApply).toBeDefined();
      expect(Array.isArray(learnings.patterns)).toBe(true);
      expect(Array.isArray(learnings.mistakes)).toBe(true);
    });
  });

  describe('Error Classes', () => {
    it('should be able to import AppError from magnolia-orchestration', () => {
      expect(AppError).toBeDefined();
      expect(typeof AppError).toBe('function');
    });

    it('should verify GrantResearchError extends AppError', () => {
      const error = new GrantResearchError('Test error');
      expect(error).toBeInstanceOf(GrantResearchError);
      expect(error).toBeInstanceOf(AppError);
    });
  });
});

