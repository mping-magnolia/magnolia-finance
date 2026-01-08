/**
 * Unit tests for Workflow Engine
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { WorkflowEngine } from '../../../src/orchestration/workflow-engine.js';
import type { WorkflowDefinition, AgentExecutor } from '../../../src/orchestration/workflow-engine.js';
import type { Task, AgentContext } from 'magnolia-orchestration/src/agents/agent.js';

describe('WorkflowEngine', () => {
  let engine: WorkflowEngine;
  let mockExecutor: AgentExecutor;

  beforeEach(() => {
    engine = new WorkflowEngine();
    mockExecutor = {
      execute: async (task: Task, context: AgentContext) => ({
        success: true,
        result: { data: 'test result' }
      })
    };
  });

  describe('registerAgent', () => {
    it('should register an agent executor', () => {
      engine.registerAgent('test-agent', mockExecutor);
      // Registration doesn't throw, test passes if no error
      expect(true).toBe(true);
    });
  });

  describe('validateWorkflow', () => {
    it('should validate valid workflow', () => {
      engine.registerAgent('test-agent', mockExecutor);
      
      const workflow: WorkflowDefinition = {
        id: 'test-workflow',
        name: 'Test Workflow',
        description: 'Test',
        steps: [
          {
            id: 'step1',
            agentType: 'test-agent',
            taskType: 'test-task',
            taskContext: {}
          }
        ]
      };

      const isValid = engine.validateWorkflow(workflow);
      expect(isValid).toBe(true);
    });

    it('should reject workflow with missing agent', () => {
      const workflow: WorkflowDefinition = {
        id: 'test-workflow',
        name: 'Test Workflow',
        description: 'Test',
        steps: [
          {
            id: 'step1',
            agentType: 'missing-agent',
            taskType: 'test-task',
            taskContext: {}
          }
        ]
      };

      const isValid = engine.validateWorkflow(workflow);
      expect(isValid).toBe(false);
    });

    it('should reject workflow with invalid dependency', () => {
      engine.registerAgent('test-agent', mockExecutor);
      
      const workflow: WorkflowDefinition = {
        id: 'test-workflow',
        name: 'Test Workflow',
        description: 'Test',
        steps: [
          {
            id: 'step1',
            agentType: 'test-agent',
            taskType: 'test-task',
            taskContext: {},
            dependsOn: ['nonexistent-step']
          }
        ]
      };

      const isValid = engine.validateWorkflow(workflow);
      expect(isValid).toBe(false);
    });
  });

  describe('executeWorkflow', () => {
    it('should execute simple workflow', async () => {
      engine.registerAgent('test-agent', mockExecutor);
      
      const workflow: WorkflowDefinition = {
        id: 'test-workflow',
        name: 'Test Workflow',
        description: 'Test',
        steps: [
          {
            id: 'step1',
            agentType: 'test-agent',
            taskType: 'test-task',
            taskContext: {}
          }
        ]
      };

      const context: AgentContext = {
        agentId: 'test-agent',
        sessionId: 'test-session',
        taskId: 'test-task'
      };

      const result = await engine.executeWorkflow(workflow, context);
      
      expect(result.success).toBe(true);
      expect(result.steps.length).toBe(1);
      expect(result.steps[0].success).toBe(true);
    });

    it('should execute workflow with dependencies', async () => {
      engine.registerAgent('test-agent', mockExecutor);
      
      const workflow: WorkflowDefinition = {
        id: 'test-workflow',
        name: 'Test Workflow',
        description: 'Test',
        steps: [
          {
            id: 'step1',
            agentType: 'test-agent',
            taskType: 'test-task',
            taskContext: {}
          },
          {
            id: 'step2',
            agentType: 'test-agent',
            taskType: 'test-task',
            taskContext: {},
            dependsOn: ['step1']
          }
        ]
      };

      const context: AgentContext = {
        agentId: 'test-agent',
        sessionId: 'test-session',
        taskId: 'test-task'
      };

      const result = await engine.executeWorkflow(workflow, context);
      
      expect(result.success).toBe(true);
      expect(result.steps.length).toBe(2);
      expect(result.steps[0].success).toBe(true);
      expect(result.steps[1].success).toBe(true);
    });

    it('should handle workflow execution errors', async () => {
      const errorExecutor: AgentExecutor = {
        execute: async () => ({
          success: false,
          error: new Error('Test error')
        })
      };

      engine.registerAgent('error-agent', errorExecutor);
      
      const workflow: WorkflowDefinition = {
        id: 'test-workflow',
        name: 'Test Workflow',
        description: 'Test',
        steps: [
          {
            id: 'step1',
            agentType: 'error-agent',
            taskType: 'test-task',
            taskContext: {}
          }
        ]
      };

      const context: AgentContext = {
        agentId: 'test-agent',
        sessionId: 'test-session',
        taskId: 'test-task'
      };

      const result = await engine.executeWorkflow(workflow, context);
      
      expect(result.success).toBe(false);
      expect(result.error).toBeDefined();
    });
  });
});

