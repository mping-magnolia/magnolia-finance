/**
 * Grant Application Workflow
 * 
 * End-to-end workflow implementation for grant applications
 */

import { AgentCoordinator } from '../orchestration/agent-coordinator.js';
import { GRANT_APPLICATION_WORKFLOW } from '../orchestration/workflow-definitions.js';
import type { FinanceAgentContext as AgentContext } from '../shared/types/index.js';
import { GrantResearchAgent } from '../agents/grant-research/index.js';
import { GrantWritingAgent } from '../agents/grant-writing/index.js';
import { BusinessPlanAgent } from '../agents/business-plan/index.js';
import { PresentationAgent } from '../agents/presentation/index.js';
import { PresentationError } from '../shared/errors/index.js';

/**
 * Grant Application Workflow Result
 */
export interface GrantApplicationWorkflowResult {
  grantOpportunities: unknown[];
  proposal: unknown;
  businessPlan: unknown;
  presentation: unknown;
  success: boolean;
  error?: string;
}

/**
 * Execute Grant Application Workflow
 */
export async function executeGrantApplicationWorkflow(
  coordinator: AgentCoordinator,
  context: AgentContext,
  searchCriteria: Record<string, unknown>
): Promise<GrantApplicationWorkflowResult> {
  try {
    // Register agents if not already registered
    if (!coordinator.getAgent('grant-research')) {
      coordinator.registerAgent('grant-research', new GrantResearchAgent());
    }
    if (!coordinator.getAgent('grant-writing')) {
      coordinator.registerAgent('grant-writing', new GrantWritingAgent());
    }
    if (!coordinator.getAgent('business-plan')) {
      coordinator.registerAgent('business-plan', new BusinessPlanAgent());
    }
    if (!coordinator.getAgent('presentation')) {
      coordinator.registerAgent('presentation', new PresentationAgent());
    }

    // Create workflow with search criteria
    const workflow = {
      ...GRANT_APPLICATION_WORKFLOW,
      steps: GRANT_APPLICATION_WORKFLOW.steps.map(step => {
        if (step.id === 'research') {
          return { ...step, taskContext: { ...step.taskContext, ...searchCriteria } };
        }
        return step;
      })
    };

    // Execute workflow
    const engine = coordinator.getWorkflowEngine();
    const result = await engine.executeWorkflow(workflow, context);

    if (!result.success) {
      return {
        grantOpportunities: [],
        proposal: undefined,
        businessPlan: undefined,
        presentation: undefined,
        success: false,
        error: result.error
      };
    }

    // Extract results from workflow steps
    const researchStep = result.steps.find(s => s.stepId === 'research');
    const proposalStep = result.steps.find(s => s.stepId === 'write-proposal');
    const planStep = result.steps.find(s => s.stepId === 'create-plan');
    const presentationStep = result.steps.find(s => s.stepId === 'create-presentation');

    const researchResult = researchStep?.result as { opportunities?: unknown[] } | undefined;
    const proposalResult = proposalStep?.result as { proposal?: unknown } | undefined;
    const planResult = planStep?.result as { plan?: unknown } | undefined;
    const presentationResult = presentationStep?.result as { presentation?: unknown } | undefined;

    return {
      grantOpportunities: researchResult?.opportunities || [],
      proposal: proposalResult?.proposal,
      businessPlan: planResult?.plan,
      presentation: presentationResult?.presentation,
      success: true
    };
  } catch (error) {
    return {
      grantOpportunities: [],
      proposal: undefined,
      businessPlan: undefined,
      presentation: undefined,
      success: false,
      error: error instanceof Error ? error.message : String(error)
    };
  }
}

