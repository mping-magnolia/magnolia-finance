/**
 * Unit tests for Presentation Agent
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { PresentationAgent } from '../../../../src/agents/presentation/presentation-agent.js';
import type { Task, AgentContext } from 'magnolia-orchestration/src/agents/agent.js';
import { PresentationError, SlideGenerationError } from '../../../../src/shared/errors/index.js';
import { BaseAgent } from 'magnolia-orchestration/src/agents/base-agent.js';
import { MAX_PRESENTATION_SIZE, MIN_PRESENTATION_SLIDE_COUNT } from '../../../../src/config/constants.js';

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

describe('PresentationAgent', () => {
  let agent: PresentationAgent;
  let mockSession: {
    addItems: ReturnType<typeof vi.fn>;
    getItems: ReturnType<typeof vi.fn>;
  };

  beforeEach(async () => {
    agent = new PresentationAgent();
    
    mockSession = {
      addItems: vi.fn(() => Promise.resolve()),
      getItems: vi.fn(() => Promise.resolve([]))
    };

    const { getSession } = await import('magnolia-orchestration/src/memory/session-factory.js');
    vi.mocked(getSession).mockResolvedValue(mockSession as any);
  });

  describe('Constructor', () => {
    it('should create instance of PresentationAgent', () => {
      expect(agent).toBeInstanceOf(PresentationAgent);
      expect(agent).toBeInstanceOf(BaseAgent);
    });
  });

  describe('canHandle', () => {
    it('should handle presentation tasks', () => {
      const task: Task = {
        id: 'task-1',
        type: 'presentation',
        description: 'Create presentation',
        context: {},
        metadata: {}
      };
      expect(agent.canHandle(task)).toBe(true);
    });

    it('should handle slide-generation tasks', () => {
      const task: Task = {
        id: 'task-2',
        type: 'slide-generation',
        description: 'Generate slide',
        context: {},
        metadata: {}
      };
      expect(agent.canHandle(task)).toBe(true);
    });

    it('should handle presentation-creation tasks', () => {
      const task: Task = {
        id: 'task-3',
        type: 'presentation-creation',
        description: 'Create presentation',
        context: {},
        metadata: {}
      };
      expect(agent.canHandle(task)).toBe(true);
    });

    it('should handle visual-design tasks', () => {
      const task: Task = {
        id: 'task-4',
        type: 'visual-design',
        description: 'Design visuals',
        context: {},
        metadata: {}
      };
      expect(agent.canHandle(task)).toBe(true);
    });

    it('should handle pitch-deck-creation tasks', () => {
      const task: Task = {
        id: 'task-5',
        type: 'pitch-deck-creation',
        description: 'Create pitch deck',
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
        type: 'presentation',
        description: 'Create presentation',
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
        type: 'presentation',
        description: 'Create presentation',
        context: {},
        metadata: {}
      };

      const result = {
        presentation: {
          id: 'pres-1',
          title: 'Test Presentation',
          type: 'pitch-deck' as const,
          slides: Array(MIN_PRESENTATION_SLIDE_COUNT).fill(null).map((_, i) => ({
            id: `slide-${i}`,
            title: `Slide ${i}`,
            type: 'content' as const,
            content: 'Test content',
            order: i
          })),
          theme: 'default',
          status: 'review' as const,
          createdAt: new Date(),
          updatedAt: new Date()
        },
        slideCount: MIN_PRESENTATION_SLIDE_COUNT,
        qualityScore: 0.85,
        recommendations: []
      };

      const isValid = await agent.validate(task, result);
      expect(isValid).toBe(true);
    });

    it('should reject invalid result structure', async () => {
      const task: Task = {
        id: 'task-1',
        type: 'presentation',
        description: 'Create presentation',
        context: {},
        metadata: {}
      };

      const invalidResults = [
        null,
        undefined,
        {},
        { presentation: {} },
        { presentation: { id: 'pres-1' } }, // Missing required fields
        {
          presentation: {
            id: 'pres-1',
            title: 'Test',
            type: 'pitch-deck' as const,
            slides: [], // Too few slides
            theme: 'default',
            status: 'draft' as const,
            createdAt: new Date(),
            updatedAt: new Date()
          },
          slideCount: 0,
          qualityScore: 0.5,
          recommendations: []
        }
      ];

      for (const invalidResult of invalidResults) {
        const isValid = await agent.validate(task, invalidResult);
        expect(isValid).toBe(false);
      }
    });

    it('should reject presentations exceeding size limit', async () => {
      const task: Task = {
        id: 'task-1',
        type: 'presentation',
        description: 'Create presentation',
        context: {},
        metadata: {}
      };

      // Create a presentation that exceeds size limit
      const largeContent = 'x'.repeat(MAX_PRESENTATION_SIZE + 1000);
      const result = {
        presentation: {
          id: 'pres-1',
          title: 'Test Presentation',
          type: 'pitch-deck' as const,
          slides: [{
            id: 'slide-1',
            title: 'Slide 1',
            type: 'content' as const,
            content: largeContent,
            order: 0
          }],
          theme: 'default',
          status: 'draft' as const,
          createdAt: new Date(),
          updatedAt: new Date()
        },
        slideCount: 1,
        qualityScore: 0.5,
        recommendations: []
      };

      const isValid = await agent.validate(task, result);
      expect(isValid).toBe(false);
    });
  });

  describe('execute', () => {
    it('should execute presentation task successfully', async () => {
      const task: Task = {
        id: 'task-1',
        type: 'presentation',
        description: 'Create presentation',
        context: {
          title: 'Test Presentation',
          presentationType: 'pitch-deck'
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
        expect(result.presentation).toBeDefined();
        expect(result.slideCount).toBeDefined();
        expect(result.qualityScore).toBeDefined();
      }
    });

    it('should store presentation in memory', async () => {
      const task: Task = {
        id: 'task-2',
        type: 'presentation',
        description: 'Create presentation',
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
    it('should use MAX_PRESENTATION_SIZE', () => {
      expect(MAX_PRESENTATION_SIZE).toBeDefined();
      expect(MAX_PRESENTATION_SIZE).toBe(10_000_000);
    });

    it('should use MIN_PRESENTATION_SLIDE_COUNT', () => {
      expect(MIN_PRESENTATION_SLIDE_COUNT).toBeDefined();
      expect(MIN_PRESENTATION_SLIDE_COUNT).toBe(8);
    });
  });
});

