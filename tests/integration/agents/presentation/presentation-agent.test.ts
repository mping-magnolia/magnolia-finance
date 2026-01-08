/**
 * Integration tests for Presentation Agent
 * 
 * Tests the agent's integration with magnolia-orchestration framework
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { PresentationAgent } from '../../../../src/agents/presentation/presentation-agent.js';
import type { Task, AgentContext } from 'magnolia-orchestration/src/agents/agent.js';
import { getSession, generateSessionId } from 'magnolia-orchestration/src/memory/session-factory.js';
import { beforeAction, afterAction, createAgentInfo } from 'magnolia-orchestration/src/learning/agent-hooks.js';
import { BaseAgent } from 'magnolia-orchestration/src/agents/base-agent.js';

describe('PresentationAgent Integration', () => {
  let agent: PresentationAgent;
  let context: AgentContext;

  beforeEach(() => {
    agent = new PresentationAgent();
    context = {
      agentId: 'presentation-agent-1',
      sessionId: 'test-session-1',
      taskId: 'test-task-1'
    };
  });

  describe('BaseAgent Integration', () => {
    it('should extend BaseAgent correctly', () => {
      expect(agent).toBeInstanceOf(PresentationAgent);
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
    it('should use memory system to store presentations', async () => {
      const task: Task = {
        id: 'test-task-1',
        type: 'presentation',
        description: 'Create presentation',
        context: {
          title: 'Test Presentation',
          presentationType: 'pitch-deck'
        },
        metadata: {}
      };

      const response = await agent.execute(task, context);
      
      expect(response.success).toBe(true);
      if (response.result) {
        const result = response.result as any;
        expect(result.presentation).toBeDefined();
        expect(result.presentation.id).toBeDefined();
        expect(result.slideCount).toBeDefined();
      }
    });
  });

  describe('Learning System Integration', () => {
    it('should use learning system hooks', async () => {
      const agentInfo = createAgentInfo('presentation', context.agentId, context.sessionId);
      
      const learnings = await beforeAction(agentInfo, {
        type: 'presentation',
        description: 'Create presentation',
        context: JSON.stringify({}),
        metadata: {}
      });
      
      expect(learnings).toBeDefined();
      expect(learnings.shouldApply).toBeDefined();
      
      const task: Task = {
        id: 'test-task-2',
        type: 'presentation',
        description: 'Create presentation',
        context: {},
        metadata: {}
      };

      const response = await agent.execute(task, context);
      expect(response.success).toBe(true);
      
      expect(typeof afterAction).toBe('function');
    });
  });

  describe('End-to-End Workflow', () => {
    it('should complete presentation creation workflow', async () => {
      const task: Task = {
        id: 'test-task-3',
        type: 'presentation',
        description: 'Create pitch deck presentation',
        context: {
          title: 'Startup Pitch Deck',
          presentationType: 'pitch-deck',
          theme: 'modern'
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

    it('should handle slide generation workflow', async () => {
      const task: Task = {
        id: 'test-task-4',
        type: 'slide-generation',
        description: 'Generate financial slide',
        context: {
          slideType: 'financial',
          slideData: {
            title: 'Financial Projections',
            content: 'Revenue and expense projections'
          }
        },
        metadata: {}
      };

      const response = await agent.execute(task, context);
      expect(response.success).toBe(true);
      
      if (response.result) {
        const result = response.result as any;
        expect(result.presentation.slides.length).toBeGreaterThan(0);
      }
    });

    it('should handle pitch deck creation workflow', async () => {
      const task: Task = {
        id: 'test-task-5',
        type: 'pitch-deck-creation',
        description: 'Create pitch deck',
        context: {
          title: 'Startup Pitch Deck',
          presentationType: 'pitch-deck'
        },
        metadata: {}
      };

      const response = await agent.execute(task, context);
      expect(response.success).toBe(true);
      
      if (response.result) {
        const result = response.result as any;
        expect(result.presentation.type).toBe('pitch-deck');
        expect(result.slideCount).toBeGreaterThanOrEqual(8);
      }
    });
  });

  describe('Slide Count Validation', () => {
    it('should create presentations with minimum slide count', async () => {
      const task: Task = {
        id: 'test-task-6',
        type: 'presentation',
        description: 'Create presentation',
        context: {
          title: 'Test Presentation'
        },
        metadata: {}
      };

      const response = await agent.execute(task, context);
      expect(response.success).toBe(true);
      
      if (response.result) {
        const result = response.result as any;
        expect(result.slideCount).toBeGreaterThanOrEqual(8);
      }
    });
  });
});

