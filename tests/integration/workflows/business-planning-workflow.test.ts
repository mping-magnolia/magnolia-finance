/**
 * Integration tests for Business Planning Workflow
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { AgentCoordinator } from '../../../src/orchestration/agent-coordinator.js';
import { executeBusinessPlanningWorkflow } from '../../../src/workflows/business-planning-workflow.js';
import type { AgentContext } from 'magnolia-orchestration/src/agents/agent.js';

describe('Business Planning Workflow Integration', () => {
  let coordinator: AgentCoordinator;
  let context: AgentContext;

  beforeEach(() => {
    coordinator = new AgentCoordinator();
    context = {
      agentId: 'workflow-coordinator',
      sessionId: 'workflow-session',
      taskId: 'workflow-task'
    };
  });

  describe('Workflow Execution', () => {
    it('should execute business planning workflow', async () => {
      const financialData = {
        revenue: 100000,
        expenses: 80000
      };

      const result = await executeBusinessPlanningWorkflow(
        coordinator,
        context,
        financialData
      );

      expect(result).toBeDefined();
      expect(typeof result.success).toBe('boolean');
    });

    it('should register all required agents', async () => {
      const financialData = {};

      await executeBusinessPlanningWorkflow(coordinator, context, financialData);

      const agents = coordinator.listAgents();
      expect(agents).toContain('business-finance');
      expect(agents).toContain('business-plan');
      expect(agents).toContain('presentation');
    });
  });
});

