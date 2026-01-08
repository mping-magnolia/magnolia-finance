/**
 * Unit tests for Agent Coordinator
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { AgentCoordinator } from '../../../src/orchestration/agent-coordinator.js';
import type { AgentExecutor } from '../../../src/orchestration/workflow-engine.js';
import type { Task, AgentContext } from 'magnolia-orchestration/src/agents/agent.js';

describe('AgentCoordinator', () => {
  let coordinator: AgentCoordinator;
  let mockExecutor: AgentExecutor;

  beforeEach(() => {
    coordinator = new AgentCoordinator();
    mockExecutor = {
      execute: async (task: Task, context: AgentContext) => ({
        success: true,
        result: { data: 'test result' }
      })
    };
  });

  describe('registerAgent', () => {
    it('should register an agent', () => {
      coordinator.registerAgent('test-agent', mockExecutor);
      const agent = coordinator.getAgent('test-agent');
      expect(agent).toBeDefined();
    });

    it('should allow multiple agents', () => {
      coordinator.registerAgent('agent1', mockExecutor);
      coordinator.registerAgent('agent2', mockExecutor);
      expect(coordinator.listAgents().length).toBe(2);
    });
  });

  describe('getAgent', () => {
    it('should return registered agent', () => {
      coordinator.registerAgent('test-agent', mockExecutor);
      const agent = coordinator.getAgent('test-agent');
      expect(agent).toBe(mockExecutor);
    });

    it('should return undefined for unregistered agent', () => {
      const agent = coordinator.getAgent('missing-agent');
      expect(agent).toBeUndefined();
    });
  });

  describe('listAgents', () => {
    it('should return empty list initially', () => {
      const agents = coordinator.listAgents();
      expect(agents).toEqual([]);
    });

    it('should return list of registered agents', () => {
      coordinator.registerAgent('agent1', mockExecutor);
      coordinator.registerAgent('agent2', mockExecutor);
      const agents = coordinator.listAgents();
      expect(agents).toContain('agent1');
      expect(agents).toContain('agent2');
    });
  });

  describe('executeAgent', () => {
    it('should execute registered agent', async () => {
      coordinator.registerAgent('test-agent', mockExecutor);
      
      const task: Task = {
        id: 'task-1',
        type: 'test-task',
        description: 'Test',
        context: {},
        metadata: {}
      };

      const context: AgentContext = {
        agentId: 'test-agent',
        sessionId: 'session-1',
        taskId: 'task-1'
      };

      const result = await coordinator.executeAgent('test-agent', task, context);
      expect(result.success).toBe(true);
    });

    it('should return error for unregistered agent', async () => {
      const task: Task = {
        id: 'task-1',
        type: 'test-task',
        description: 'Test',
        context: {},
        metadata: {}
      };

      const context: AgentContext = {
        agentId: 'missing-agent',
        sessionId: 'session-1',
        taskId: 'task-1'
      };

      const result = await coordinator.executeAgent('missing-agent', task, context);
      expect(result.success).toBe(false);
      expect(result.error).toBeDefined();
    });
  });

  describe('getWorkflowEngine', () => {
    it('should return workflow engine', () => {
      const engine = coordinator.getWorkflowEngine();
      expect(engine).toBeDefined();
    });
  });
});

