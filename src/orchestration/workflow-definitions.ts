/**
 * Workflow Definitions
 * 
 * Predefined workflows for common finance operations
 */

import type { WorkflowDefinition } from './workflow-engine.js';

/**
 * Grant Application Workflow
 * 
 * Complete workflow for grant application:
 * 1. Research grants
 * 2. Write proposal
 * 3. Create business plan (if needed)
 * 4. Create presentation
 */
export const GRANT_APPLICATION_WORKFLOW: WorkflowDefinition = {
  id: 'grant-application',
  name: 'Grant Application Workflow',
  description: 'Complete workflow for grant application from research to presentation',
  steps: [
    {
      id: 'research',
      agentType: 'grant-research',
      taskType: 'grant-research',
      taskContext: {
        organizationType: 'startup',
        keywords: []
      }
    },
    {
      id: 'write-proposal',
      agentType: 'grant-writing',
      taskType: 'grant-writing',
      taskContext: {},
      dependsOn: ['research'],
      handoffData: {
        grantOpportunity: 'opportunities[0]'
      }
    },
    {
      id: 'create-plan',
      agentType: 'business-plan',
      taskType: 'business-plan',
      taskContext: {},
      dependsOn: ['write-proposal'],
      handoffData: {
        proposalData: 'proposal'
      }
    },
    {
      id: 'create-presentation',
      agentType: 'presentation',
      taskType: 'presentation',
      taskContext: {
        presentationType: 'pitch-deck'
      },
      dependsOn: ['write-proposal', 'create-plan'],
      handoffData: {
        proposalData: 'proposal',
        planData: 'plan'
      }
    }
  ]
};

/**
 * Business Planning Workflow
 * 
 * Complete workflow for business plan creation:
 * 1. Financial analysis
 * 2. Create business plan
 * 3. Create presentation
 */
export const BUSINESS_PLANNING_WORKFLOW: WorkflowDefinition = {
  id: 'business-planning',
  name: 'Business Planning Workflow',
  description: 'Complete workflow for business plan creation with financial analysis',
  steps: [
    {
      id: 'financial-analysis',
      agentType: 'business-finance',
      taskType: 'financial-analysis',
      taskContext: {
        financialData: {}
      }
    },
    {
      id: 'create-plan',
      agentType: 'business-plan',
      taskType: 'business-plan',
      taskContext: {},
      dependsOn: ['financial-analysis'],
      handoffData: {
        financialData: 'analysis'
      }
    },
    {
      id: 'create-presentation',
      agentType: 'presentation',
      taskType: 'presentation',
      taskContext: {
        presentationType: 'business-plan'
      },
      dependsOn: ['create-plan'],
      handoffData: {
        planData: 'plan'
      }
    }
  ]
};

/**
 * Funding Research Workflow
 * 
 * Complete workflow for funding research:
 * 1. Research funding sources
 * 2. Analyze eligibility
 * 3. Compare options
 * 4. Create comparison presentation
 */
export const FUNDING_RESEARCH_WORKFLOW: WorkflowDefinition = {
  id: 'funding-research',
  name: 'Funding Research Workflow',
  description: 'Complete workflow for funding research and comparison',
  steps: [
    {
      id: 'research-funding',
      agentType: 'funding',
      taskType: 'funding-research',
      taskContext: {
        organizationType: 'startup'
      }
    },
    {
      id: 'research-grants',
      agentType: 'grant-research',
      taskType: 'grant-research',
      taskContext: {
        organizationType: 'startup'
      }
    },
    {
      id: 'compare-sources',
      agentType: 'funding',
      taskType: 'source-comparison',
      taskContext: {},
      dependsOn: ['research-funding', 'research-grants'],
      handoffData: {
        fundingOpportunities: 'opportunities',
        grantOpportunities: 'opportunities'
      }
    },
    {
      id: 'create-presentation',
      agentType: 'presentation',
      taskType: 'presentation',
      taskContext: {
        presentationType: 'financial-report'
      },
      dependsOn: ['compare-sources'],
      handoffData: {
        comparisonData: 'comparison'
      }
    }
  ]
};

/**
 * Get workflow by ID
 */
export function getWorkflow(workflowId: string): WorkflowDefinition | undefined {
  const workflows: Record<string, WorkflowDefinition> = {
    'grant-application': GRANT_APPLICATION_WORKFLOW,
    'business-planning': BUSINESS_PLANNING_WORKFLOW,
    'funding-research': FUNDING_RESEARCH_WORKFLOW
  };
  return workflows[workflowId];
}

/**
 * List all available workflows
 */
export function listWorkflows(): WorkflowDefinition[] {
  return [
    GRANT_APPLICATION_WORKFLOW,
    BUSINESS_PLANNING_WORKFLOW,
    FUNDING_RESEARCH_WORKFLOW
  ];
}

