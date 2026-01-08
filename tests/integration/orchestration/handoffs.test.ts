/**
 * Integration tests for Agent Handoffs
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { WorkflowEngine } from '../../../src/orchestration/workflow-engine.js';
import type { WorkflowDefinition, AgentExecutor } from '../../../src/orchestration/workflow-engine.js';
import type { Task, AgentContext } from 'magnolia-orchestration/src/agents/agent.js';

describe('Agent Handoffs Integration', () => {
  let engine: WorkflowEngine;
  let step1Executor: AgentExecutor;
  let step2Executor: AgentExecutor;

  beforeEach(() => {
    engine = new WorkflowEngine();
    
    step1Executor = {
      execute: async (task: Task, context: AgentContext) => ({
        success: true,
        result: {
          opportunities: [
            { id: 'G001', name: 'Grant 1', amount: 50000 },
            { id: 'G002', name: 'Grant 2', amount: 100000 }
          ],
          totalFound: 2
        }
      })
    };

    step2Executor = {
      execute: async (task: Task, context: AgentContext) => {
        // Verify handoff data is in task context
        const grantOpportunity = task.context.grantOpportunity as { id: string; name: string } | undefined;
        return {
          success: true,
          result: {
            proposal: {
              id: 'proposal-1',
              grantOpportunityId: grantOpportunity?.id || 'unknown',
              title: `Proposal for ${grantOpportunity?.name || 'Grant'}`
            }
          }
        };
      }
    };

    engine.registerAgent('agent1', step1Executor);
    engine.registerAgent('agent2', step2Executor);
  });

  describe('Handoff Data Extraction', () => {
    it('should pass handoff data between steps', async () => {
      const workflow: WorkflowDefinition = {
        id: 'handoff-test',
        name: 'Handoff Test',
        description: 'Test handoff',
        steps: [
          {
            id: 'step1',
            agentType: 'agent1',
            taskType: 'research',
            taskContext: {}
          },
          {
            id: 'step2',
            agentType: 'agent2',
            taskType: 'write',
            taskContext: {},
            dependsOn: ['step1'],
            handoffData: {
              grantOpportunity: 'opportunities[0]'
            }
          }
        ]
      };

      const context: AgentContext = {
        agentId: 'test',
        sessionId: 'session',
        taskId: 'task'
      };

      const result = await engine.executeWorkflow(workflow, context);

      expect(result.success).toBe(true);
      expect(result.steps.length).toBe(2);
      
      // Verify step2 received handoff data
      const step2Result = result.steps.find(s => s.stepId === 'step2');
      expect(step2Result?.success).toBe(true);
      if (step2Result?.result) {
        const proposal = (step2Result.result as { proposal?: { grantOpportunityId: string } }).proposal;
        expect(proposal?.grantOpportunityId).toBe('G001');
      }
    });

    it('should handle multiple dependencies', async () => {
      const step3Executor: AgentExecutor = {
        execute: async (task: Task) => {
          const proposalData = task.context.proposalData as { id?: string } | undefined;
          const planData = task.context.planData as { id?: string } | undefined;
          return {
            success: true,
            result: {
              presentation: {
                id: 'pres-1',
                proposalId: proposalData?.id,
                planId: planData?.id
              }
            }
          };
        }
      };

      engine.registerAgent('agent3', step3Executor);

      const workflow: WorkflowDefinition = {
        id: 'multi-handoff',
        name: 'Multi Handoff',
        description: 'Test multiple handoffs',
        steps: [
          {
            id: 'step1',
            agentType: 'agent1',
            taskType: 'research',
            taskContext: {}
          },
          {
            id: 'step2',
            agentType: 'agent2',
            taskType: 'write',
            taskContext: {},
            dependsOn: ['step1'],
            handoffData: {
              grantOpportunity: 'opportunities[0]'
            }
          },
          {
            id: 'step3',
            agentType: 'agent3',
            taskType: 'create',
            taskContext: {},
            dependsOn: ['step2'],
            handoffData: {
              proposalData: 'proposal',
              planData: 'plan'
            }
          }
        ]
      };

      const context: AgentContext = {
        agentId: 'test',
        sessionId: 'session',
        taskId: 'task'
      };

      const result = await engine.executeWorkflow(workflow, context);

      expect(result.success).toBe(true);
      expect(result.steps.length).toBe(3);
    });
  });
});

