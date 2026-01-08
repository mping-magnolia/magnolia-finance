/**
 * Workflow Engine
 * 
 * Executes multi-agent workflows, coordinating agent execution
 * and managing task handoffs between agents.
 */

import type { FinanceTask as Task, FinanceAgentContext as AgentContext } from '../shared/types/index.js';
import { TaskPriority, TaskStatus } from 'magnolia-orchestration/src/agents/agent.js';
import { PresentationError } from '../shared/errors/index.js';

/**
 * Workflow step definition
 */
export interface WorkflowStep {
  id: string;
  agentType: string;
  taskType: string;
  taskContext: Record<string, unknown>;
  dependsOn?: string[];
  handoffData?: Record<string, unknown>;
}

/**
 * Workflow definition
 */
export interface WorkflowDefinition {
  id: string;
  name: string;
  description: string;
  steps: WorkflowStep[];
}

/**
 * Workflow execution result
 */
export interface WorkflowResult {
  workflowId: string;
  steps: StepResult[];
  success: boolean;
  finalResult?: unknown;
  error?: string;
}

/**
 * Step execution result
 */
export interface StepResult {
  stepId: string;
  agentType: string;
  success: boolean;
  result?: unknown;
  error?: string;
  handoffData?: Record<string, unknown>;
}

/**
 * Agent executor interface
 */
export interface AgentExecutor {
  execute(task: Task, context: AgentContext): Promise<{ success: boolean; result?: unknown; error?: string }>;
}

/**
 * Workflow Engine
 * 
 * Executes workflows by coordinating multiple agents
 */
export class WorkflowEngine {
  private agents: Map<string, AgentExecutor> = new Map();

  /**
   * Register an agent executor
   */
  registerAgent(agentType: string, executor: AgentExecutor): void {
    this.agents.set(agentType, executor);
  }

  /**
   * Execute a workflow
   */
  async executeWorkflow(
    workflow: WorkflowDefinition,
    initialContext: AgentContext
  ): Promise<WorkflowResult> {
    const results: StepResult[] = [];
    const stepResults: Map<string, StepResult> = new Map();
    const handoffData: Map<string, Record<string, unknown>> = new Map();

    try {
      // Execute steps in dependency order
      const executedSteps = new Set<string>();
      
      for (const step of workflow.steps) {
        // Check dependencies
        if (step.dependsOn) {
          const allDependenciesMet = step.dependsOn.every(depId => executedSteps.has(depId));
          if (!allDependenciesMet) {
            throw new PresentationError(`Step ${step.id} dependencies not met: ${step.dependsOn.join(', ')}`);
          }
        }

        // Merge handoff data from previous steps
        const taskContext = { ...step.taskContext };
        if (step.dependsOn) {
          for (const depId of step.dependsOn) {
            const depResult = stepResults.get(depId);
            if (depResult?.result) {
              // Extract handoff data from dependency result
              // Use step's handoffData config to extract specific fields, or use all result data
              const depHandoff = step.handoffData 
                ? this.extractHandoffData(depResult.result, step.handoffData)
                : (depResult.result as Record<string, unknown>);
              if (depHandoff && Object.keys(depHandoff).length > 0) {
                Object.assign(taskContext, depHandoff);
              }
            }
          }
        }

        // Get agent executor
        const executor = this.agents.get(step.agentType);
        if (!executor) {
          throw new PresentationError(`Agent executor not found: ${step.agentType}`);
        }

        // Create task
        const task: Task = {
          id: `workflow-${workflow.id}-step-${step.id}`,
          type: step.taskType,
          description: `Workflow step: ${step.id}`,
          context: taskContext,
          priority: TaskPriority.MEDIUM,
          status: TaskStatus.PENDING,
          dependencies: [],
          createdAt: new Date(),
          metadata: {
            workflowId: workflow.id,
            stepId: step.id
          }
        };

        // Execute step
        const stepContext: AgentContext = {
          ...initialContext,
          agentId: step.agentType,
          sessionId: initialContext.sessionId || `workflow-${workflow.id}`
        };

        const stepResponse = await executor.execute(task, stepContext);

        // Extract handoff data from result
        const extractedHandoff = stepResponse.result 
          ? this.extractHandoffData(stepResponse.result, step.handoffData)
          : {};

        // Store result
        const stepResult: StepResult = {
          stepId: step.id,
          agentType: step.agentType,
          success: stepResponse.success,
          result: stepResponse.result,
          error: stepResponse.error,
          handoffData: extractedHandoff
        };

        results.push(stepResult);
        stepResults.set(step.id, stepResult);
        
        if (stepResult.handoffData) {
          handoffData.set(step.id, stepResult.handoffData);
        }

        executedSteps.add(step.id);

        // Stop on error if step is critical
        if (!stepResponse.success && stepResponse.error) {
          return {
            workflowId: workflow.id,
            steps: results,
            success: false,
            error: stepResponse.error
          };
        }
      }

      // Get final result from last step
      const finalStep = results[results.length - 1];
      const finalResult = finalStep?.result;

      return {
        workflowId: workflow.id,
        steps: results,
        success: true,
        finalResult
      };
    } catch (error) {
      return {
        workflowId: workflow.id,
        steps: results,
        success: false,
        error: (error as Error).message
      };
    }
  }

  /**
   * Validate workflow definition
   */
  validateWorkflow(workflow: WorkflowDefinition): boolean {
    if (!workflow.id || !workflow.name || !workflow.steps || workflow.steps.length === 0) {
      return false;
    }

    // Check all agents are registered
    for (const step of workflow.steps) {
      if (!this.agents.has(step.agentType)) {
        return false;
      }
    }

    // Check dependency graph is valid (no cycles)
    const stepIds = new Set(workflow.steps.map(s => s.id));
    for (const step of workflow.steps) {
      if (step.dependsOn) {
        for (const depId of step.dependsOn) {
          if (!stepIds.has(depId)) {
            return false; // Dependency references non-existent step
          }
        }
      }
    }

    return true;
  }

  /**
   * Extract handoff data from step result
   */
  private extractHandoffData(result: unknown, handoffConfig?: Record<string, unknown>): Record<string, unknown> {
    if (!result || typeof result !== 'object') {
      return {};
    }

    const resultObj = result as Record<string, unknown>;
    
    // If no handoff config, return the result as-is (for simple cases)
    if (!handoffConfig) {
      return resultObj;
    }

    // Extract specific fields based on handoff config
    // Config format: { key: 'fieldPath' } where fieldPath can be 'field' or 'field[0]' or 'field.subfield'
    const handoff: Record<string, unknown> = {};
    for (const [key, fieldPath] of Object.entries(handoffConfig)) {
      if (typeof fieldPath === 'string') {
        const value = this.extractNestedField(resultObj, fieldPath);
        if (value !== undefined) {
          handoff[key] = value;
        }
      } else {
        // Fallback: use key as field name
        handoff[key] = resultObj[key];
      }
    }

    return handoff;
  }

  /**
   * Extract nested field from object (supports array indexing and dot notation)
   */
  private extractNestedField(obj: Record<string, unknown>, path: string): unknown {
    const parts = path.split(/[\.\[\]]/).filter(p => p);
    let current: unknown = obj;
    
    for (const part of parts) {
      if (current === null || current === undefined || typeof current !== 'object') {
        return undefined;
      }
      
      if (Array.isArray(current)) {
        const index = parseInt(part, 10);
        if (isNaN(index) || index < 0 || index >= current.length) {
          return undefined;
        }
        current = current[index];
      } else {
        current = (current as Record<string, unknown>)[part];
      }
    }
    
    return current;
  }
}

