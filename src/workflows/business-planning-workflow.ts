/**
 * Business Planning Workflow
 * 
 * End-to-end workflow implementation for business planning
 */

import { AgentCoordinator } from '../orchestration/agent-coordinator.js';
import { BUSINESS_PLANNING_WORKFLOW } from '../orchestration/workflow-definitions.js';
import type { FinanceAgentContext as AgentContext } from '../shared/types/index.js';
import { BusinessFinanceAgent } from '../agents/business-finance/index.js';
import { BusinessPlanAgent } from '../agents/business-plan/index.js';
import { PresentationAgent } from '../agents/presentation/index.js';
import { PresentationError } from '../shared/errors/index.js';

/**
 * Business Planning Workflow Result
 */
export interface BusinessPlanningWorkflowResult {
  financialAnalysis: unknown;
  businessPlan: unknown;
  presentation: unknown;
  success: boolean;
  error?: string;
}

/**
 * Execute Business Planning Workflow
 */
export async function executeBusinessPlanningWorkflow(
  coordinator: AgentCoordinator,
  context: AgentContext,
  financialData: Record<string, unknown>
): Promise<BusinessPlanningWorkflowResult> {
  try {
    // Register agents if not already registered
    if (!coordinator.getAgent('business-finance')) {
      coordinator.registerAgent('business-finance', new BusinessFinanceAgent());
    }
    if (!coordinator.getAgent('business-plan')) {
      coordinator.registerAgent('business-plan', new BusinessPlanAgent());
    }
    if (!coordinator.getAgent('presentation')) {
      coordinator.registerAgent('presentation', new PresentationAgent());
    }

    // Create workflow with financial data
    const workflow = {
      ...BUSINESS_PLANNING_WORKFLOW,
      steps: BUSINESS_PLANNING_WORKFLOW.steps.map(step => {
        if (step.id === 'financial-analysis') {
          return { ...step, taskContext: { ...step.taskContext, financialData } };
        }
        return step;
      })
    };

    // Execute workflow
    const engine = coordinator.getWorkflowEngine();
    const result = await engine.executeWorkflow(workflow, context);

    if (!result.success) {
      return {
        financialAnalysis: undefined,
        businessPlan: undefined,
        presentation: undefined,
        success: false,
        error: result.error
      };
    }

    // Extract results from workflow steps
    const analysisStep = result.steps.find(s => s.stepId === 'financial-analysis');
    const planStep = result.steps.find(s => s.stepId === 'create-plan');
    const presentationStep = result.steps.find(s => s.stepId === 'create-presentation');

    const analysisResult = analysisStep?.result as { analysis?: unknown } | undefined;
    const planResult = planStep?.result as { plan?: unknown } | undefined;
    const presentationResult = presentationStep?.result as { presentation?: unknown } | undefined;

    return {
      financialAnalysis: analysisResult?.analysis,
      businessPlan: planResult?.plan,
      presentation: presentationResult?.presentation,
      success: true
    };
  } catch (error) {
    return {
      financialAnalysis: undefined,
      businessPlan: undefined,
      presentation: undefined,
      success: false,
      error: error instanceof Error ? error.message : String(error)
    };
  }
}

