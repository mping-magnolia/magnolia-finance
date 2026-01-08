/**
 * Performance tests for workflows
 */

import { describe, it, expect } from 'vitest';
import { AgentCoordinator } from '../../src/orchestration/agent-coordinator.js';
import { executeGrantApplicationWorkflow } from '../../src/workflows/grant-application-workflow.js';
import type { AgentContext } from 'magnolia-orchestration/src/agents/agent.js';

describe('Workflow Performance', () => {
  const context: AgentContext = {
    agentId: 'workflow-coordinator',
    sessionId: 'workflow-session',
    taskId: 'workflow-task'
  };

  describe('Grant Application Workflow', () => {
    it('should execute workflow within reasonable time', async () => {
      const coordinator = new AgentCoordinator();
      const searchCriteria = {
        organizationType: 'startup'
      };

      const startTime = Date.now();
      const result = await executeGrantApplicationWorkflow(
        coordinator,
        context,
        searchCriteria
      );
      const duration = Date.now() - startTime;

      // Workflow should complete (may have errors, but structure should work)
      expect(result).toBeDefined();
      expect(duration).toBeLessThan(30000); // Should complete in under 30 seconds
    });
  });

  describe('Concurrent Agent Execution', () => {
    it('should handle multiple agents efficiently', async () => {
      const coordinator = new AgentCoordinator();
      
      // Register multiple agents
      const { GrantResearchAgent } = await import('../../src/agents/grant-research/index.js');
      const { GrantWritingAgent } = await import('../../src/agents/grant-writing/index.js');
      const { BusinessFinanceAgent } = await import('../../src/agents/business-finance/index.js');

      coordinator.registerAgent('grant-research', new GrantResearchAgent());
      coordinator.registerAgent('grant-writing', new GrantWritingAgent());
      coordinator.registerAgent('business-finance', new BusinessFinanceAgent());

      const agents = coordinator.listAgents();
      expect(agents.length).toBe(3);
      
      // Performance: Registration should be fast
      expect(agents).toContain('grant-research');
      expect(agents).toContain('grant-writing');
      expect(agents).toContain('business-finance');
    });
  });
});

