/**
 * Unit tests for Grant Writing Agent
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { GrantWritingAgent } from '../../../../src/agents/grant-writing/grant-writing-agent.js';
import type { Task, AgentContext } from 'magnolia-orchestration/src/agents/agent.js';
import { GrantWritingError } from '../../../../src/shared/errors/index.js';
import { BaseAgent } from 'magnolia-orchestration/src/agents/base-agent.js';
import { MAX_GRANT_PROPOSAL_SIZE, MAX_REVISION_ROUNDS, MIN_PROPOSAL_QUALITY_SCORE } from '../../../../src/config/constants.js';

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

describe('GrantWritingAgent', () => {
  let agent: GrantWritingAgent;
  let mockSession: {
    addItems: ReturnType<typeof vi.fn>;
    getItems: ReturnType<typeof vi.fn>;
  };

  beforeEach(async () => {
    agent = new GrantWritingAgent();
    
    mockSession = {
      addItems: vi.fn(() => Promise.resolve()),
      getItems: vi.fn(() => Promise.resolve([]))
    };

    const { getSession } = await import('magnolia-orchestration/src/memory/session-factory.js');
    vi.mocked(getSession).mockResolvedValue(mockSession as any);
  });

  describe('Constructor', () => {
    it('should create instance of GrantWritingAgent', () => {
      expect(agent).toBeInstanceOf(GrantWritingAgent);
      expect(agent).toBeInstanceOf(BaseAgent);
    });
  });

  describe('canHandle', () => {
    it('should handle grant-writing tasks', () => {
      const task: Task = {
        id: 'task-1',
        type: 'grant-writing',
        description: 'Write grant proposal',
        context: {},
        metadata: {}
      };
      expect(agent.canHandle(task)).toBe(true);
    });

    it('should handle proposal-writing tasks', () => {
      const task: Task = {
        id: 'task-2',
        type: 'proposal-writing',
        description: 'Write proposal',
        context: {},
        metadata: {}
      };
      expect(agent.canHandle(task)).toBe(true);
    });

    it('should handle narrative-generation tasks', () => {
      const task: Task = {
        id: 'task-3',
        type: 'narrative-generation',
        description: 'Generate narrative',
        context: {},
        metadata: {}
      };
      expect(agent.canHandle(task)).toBe(true);
    });

    it('should handle budget-creation tasks', () => {
      const task: Task = {
        id: 'task-4',
        type: 'budget-creation',
        description: 'Create budget',
        context: {},
        metadata: {}
      };
      expect(agent.canHandle(task)).toBe(true);
    });

    it('should handle application-compilation tasks', () => {
      const task: Task = {
        id: 'task-5',
        type: 'application-compilation',
        description: 'Compile application',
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
        type: 'grant-writing',
        description: 'Write proposal',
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
        type: 'grant-writing',
        description: 'Write proposal',
        context: {},
        metadata: {}
      };

      const result = {
        proposal: {
          id: 'proposal-1',
          grantOpportunityId: 'grant-1',
          title: 'Test Proposal',
          narrative: 'Test narrative content',
          budget: {
            totalAmount: 50000,
            categories: [],
            justification: 'Budget justification'
          },
          attachments: [],
          status: 'draft' as const,
          createdAt: new Date(),
          updatedAt: new Date()
        },
        qualityScore: 0.85,
        revisionRound: 0,
        recommendations: []
      };

      const isValid = await agent.validate(task, result);
      expect(isValid).toBe(true);
    });

    it('should reject invalid result structure', async () => {
      const task: Task = {
        id: 'task-1',
        type: 'grant-writing',
        description: 'Write proposal',
        context: {},
        metadata: {}
      };

      const invalidResults = [
        null,
        undefined,
        {},
        { proposal: {} },
        { proposal: { id: 'proposal-1' } }, // Missing required fields
        {
          proposal: {
            id: 'proposal-1',
            grantOpportunityId: 'grant-1',
            title: 'Test',
            narrative: '', // Empty narrative
            budget: { totalAmount: 0, categories: [], justification: '' },
            attachments: [],
            status: 'draft' as const,
            createdAt: new Date(),
            updatedAt: new Date()
          },
          qualityScore: 0.5,
          revisionRound: 0,
          recommendations: []
        }
      ];

      for (const invalidResult of invalidResults) {
        const isValid = await agent.validate(task, invalidResult);
        expect(isValid).toBe(false);
      }
    });

    it('should reject proposals exceeding size limit', async () => {
      const task: Task = {
        id: 'task-1',
        type: 'grant-writing',
        description: 'Write proposal',
        context: {},
        metadata: {}
      };

      // Create a proposal that exceeds size limit
      const largeNarrative = 'x'.repeat(MAX_GRANT_PROPOSAL_SIZE + 1000);
      const result = {
        proposal: {
          id: 'proposal-1',
          grantOpportunityId: 'grant-1',
          title: 'Test Proposal',
          narrative: largeNarrative,
          budget: {
            totalAmount: 50000,
            categories: [],
            justification: 'Budget justification'
          },
          attachments: [],
          status: 'draft' as const,
          createdAt: new Date(),
          updatedAt: new Date()
        },
        qualityScore: 0.85,
        revisionRound: 0,
        recommendations: []
      };

      const isValid = await agent.validate(task, result);
      expect(isValid).toBe(false);
    });
  });

  describe('execute', () => {
    it('should execute grant writing task successfully', async () => {
      const task: Task = {
        id: 'task-1',
        type: 'grant-writing',
        description: 'Write grant proposal',
        context: {
          grantOpportunity: {
            id: 'grant-1',
            title: 'Test Grant'
          },
          requirements: {
            requestedAmount: 50000
          }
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
        expect(result.proposal).toBeDefined();
        expect(result.qualityScore).toBeDefined();
        expect(result.revisionRound).toBeDefined();
      }
    });

    it('should require grant opportunity in context', async () => {
      const task: Task = {
        id: 'task-1',
        type: 'grant-writing',
        description: 'Write proposal',
        context: {},
        metadata: {}
      };

      const context: AgentContext = {
        agentId: 'agent-1',
        sessionId: 'session-1',
        taskId: 'task-1'
      };

      const response = await agent.execute(task, context);

      expect(response.success).toBe(false);
      expect(response.error).toBeDefined();
      if (response.error) {
        expect(response.error).toContain('Grant opportunity is required');
      }
    });

    it('should store proposal in memory', async () => {
      const task: Task = {
        id: 'task-1',
        type: 'grant-writing',
        description: 'Write proposal',
        context: {
          grantOpportunity: {
            id: 'grant-1',
            title: 'Test Grant'
          }
        },
        metadata: {}
      };

      const context: AgentContext = {
        agentId: 'agent-1',
        sessionId: 'session-1',
        taskId: 'task-1'
      };

      await agent.execute(task, context);

      expect(mockSession.addItems).toHaveBeenCalled();
      const calls = mockSession.addItems.mock.calls;
      expect(calls.length).toBeGreaterThan(0);
      // First call should be proposal (tool role item)
      const firstCall = calls[0];
      expect(Array.isArray(firstCall[0])).toBe(true);
      if (firstCall[0].length > 0) {
        expect(firstCall[0][0]).toHaveProperty('role');
        expect(firstCall[0][0]).toHaveProperty('content');
      }
    });
  });

  describe('Configuration Constants', () => {
    it('should use MAX_GRANT_PROPOSAL_SIZE in validation', () => {
      expect(MAX_GRANT_PROPOSAL_SIZE).toBeDefined();
      expect(MAX_GRANT_PROPOSAL_SIZE).toBe(500_000);
    });

    it('should use MAX_REVISION_ROUNDS', () => {
      expect(MAX_REVISION_ROUNDS).toBeDefined();
      expect(MAX_REVISION_ROUNDS).toBe(3);
    });

    it('should use MIN_PROPOSAL_QUALITY_SCORE', () => {
      expect(MIN_PROPOSAL_QUALITY_SCORE).toBeDefined();
      expect(MIN_PROPOSAL_QUALITY_SCORE).toBe(0.75);
    });
  });
});

