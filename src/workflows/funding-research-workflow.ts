/**
 * Funding Research Workflow
 * 
 * End-to-end workflow implementation for funding research
 */

import { AgentCoordinator } from '../orchestration/agent-coordinator.js';
import { FUNDING_RESEARCH_WORKFLOW } from '../orchestration/workflow-definitions.js';
import type { FinanceAgentContext as AgentContext } from '../shared/types/index.js';
import { FundingAgent } from '../agents/funding/index.js';
import { GrantResearchAgent } from '../agents/grant-research/index.js';
import { PresentationAgent } from '../agents/presentation/index.js';
import { PresentationError } from '../shared/errors/index.js';

/**
 * Funding Research Workflow Result
 */
export interface FundingResearchWorkflowResult {
  fundingOpportunities: unknown[];
  grantOpportunities: unknown[];
  comparison: unknown;
  presentation: unknown;
  success: boolean;
  error?: string;
}

/**
 * Execute Funding Research Workflow
 */
export async function executeFundingResearchWorkflow(
  coordinator: AgentCoordinator,
  context: AgentContext,
  searchCriteria: Record<string, unknown>
): Promise<FundingResearchWorkflowResult> {
  try {
    // Register agents if not already registered
    if (!coordinator.getAgent('funding')) {
      coordinator.registerAgent('funding', new FundingAgent());
    }
    if (!coordinator.getAgent('grant-research')) {
      coordinator.registerAgent('grant-research', new GrantResearchAgent());
    }
    if (!coordinator.getAgent('presentation')) {
      coordinator.registerAgent('presentation', new PresentationAgent());
    }

    // Create workflow with search criteria
    const workflow = {
      ...FUNDING_RESEARCH_WORKFLOW,
      steps: FUNDING_RESEARCH_WORKFLOW.steps.map(step => {
        if (step.id === 'research-funding' || step.id === 'research-grants') {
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
        fundingOpportunities: [],
        grantOpportunities: [],
        comparison: undefined,
        presentation: undefined,
        success: false,
        error: result.error
      };
    }

    // Extract results from workflow steps
    const fundingStep = result.steps.find(s => s.stepId === 'research-funding');
    const grantStep = result.steps.find(s => s.stepId === 'research-grants');
    const comparisonStep = result.steps.find(s => s.stepId === 'compare-sources');
    const presentationStep = result.steps.find(s => s.stepId === 'create-presentation');

    const fundingResult = fundingStep?.result as { opportunities?: unknown[] } | undefined;
    const grantResult = grantStep?.result as { opportunities?: unknown[] } | undefined;
    const comparisonResult = comparisonStep?.result as { comparison?: unknown } | undefined;
    const presentationResult = presentationStep?.result as { presentation?: unknown } | undefined;

    return {
      fundingOpportunities: fundingResult?.opportunities || [],
      grantOpportunities: grantResult?.opportunities || [],
      comparison: comparisonResult?.comparison,
      presentation: presentationResult?.presentation,
      success: true
    };
  } catch (error) {
    return {
      fundingOpportunities: [],
      grantOpportunities: [],
      comparison: undefined,
      presentation: undefined,
      success: false,
      error: error instanceof Error ? error.message : String(error)
    };
  }
}

