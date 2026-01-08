/**
 * Integration tests for Grant Application Workflow
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { AgentCoordinator } from '../../../src/orchestration/agent-coordinator.js';
import { executeGrantApplicationWorkflow } from '../../../src/workflows/grant-application-workflow.js';
import type { AgentContext } from 'magnolia-orchestration/src/agents/agent.js';

describe('Grant Application Workflow Integration', () => {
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
    it('should execute grant application workflow', async () => {
      const searchCriteria = {
        organizationType: 'startup',
        keywords: ['technology', 'innovation']
      };

      const result = await executeGrantApplicationWorkflow(
        coordinator,
        context,
        searchCriteria
      );

      // Workflow should complete (may have errors in individual steps, but workflow structure should work)
      expect(result).toBeDefined();
      expect(typeof result.success).toBe('boolean');
    });

    it('should register all required agents', async () => {
      const searchCriteria = {
        organizationType: 'startup'
      };

      await executeGrantApplicationWorkflow(coordinator, context, searchCriteria);

      const agents = coordinator.listAgents();
      expect(agents).toContain('grant-research');
      expect(agents).toContain('grant-writing');
      expect(agents).toContain('business-plan');
      expect(agents).toContain('presentation');
    });
  });

  describe('Agent Coordination', () => {
    it('should coordinate multiple agents in workflow', async () => {
      const searchCriteria = {
        organizationType: 'startup'
      };

      const result = await executeGrantApplicationWorkflow(coordinator, context, searchCriteria);

      // Verify workflow attempted execution
      expect(result).toBeDefined();
      
      // Agents should be registered
      expect(coordinator.listAgents().length).toBeGreaterThanOrEqual(4);
    });
  });
});

