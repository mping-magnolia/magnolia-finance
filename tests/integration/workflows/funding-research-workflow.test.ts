/**
 * Integration tests for Funding Research Workflow
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { AgentCoordinator } from '../../../src/orchestration/agent-coordinator.js';
import { executeFundingResearchWorkflow } from '../../../src/workflows/funding-research-workflow.js';
import type { AgentContext } from 'magnolia-orchestration/src/agents/agent.js';

describe('Funding Research Workflow Integration', () => {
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
    it('should execute funding research workflow', async () => {
      const searchCriteria = {
        organizationType: 'startup',
        industry: 'tech'
      };

      const result = await executeFundingResearchWorkflow(
        coordinator,
        context,
        searchCriteria
      );

      expect(result).toBeDefined();
      expect(typeof result.success).toBe('boolean');
    });

    it('should register all required agents', async () => {
      const searchCriteria = {
        organizationType: 'startup'
      };

      await executeFundingResearchWorkflow(coordinator, context, searchCriteria);

      const agents = coordinator.listAgents();
      expect(agents).toContain('funding');
      expect(agents).toContain('grant-research');
      expect(agents).toContain('presentation');
    });
  });
});

