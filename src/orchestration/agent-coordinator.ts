/**
 * Agent Coordinator
 * 
 * Coordinates multiple agents and manages agent registration
 */

import { WorkflowEngine } from './workflow-engine.js';
import type { AgentExecutor } from './workflow-engine.js';
import type { FinanceTask as Task, FinanceAgentContext as AgentContext } from '../shared/types/index.js';

/**
 * Agent Coordinator
 * 
 * Manages agent registration and provides unified interface for workflow execution
 */
export class AgentCoordinator {
  private workflowEngine: WorkflowEngine;
  private agents: Map<string, AgentExecutor> = new Map();

  constructor() {
    this.workflowEngine = new WorkflowEngine();
  }

  /**
   * Register an agent
   */
  registerAgent(agentType: string, executor: AgentExecutor): void {
    this.agents.set(agentType, executor);
    this.workflowEngine.registerAgent(agentType, executor);
  }

  /**
   * Get registered agent
   */
  getAgent(agentType: string): AgentExecutor | undefined {
    return this.agents.get(agentType);
  }

  /**
   * Get workflow engine
   */
  getWorkflowEngine(): WorkflowEngine {
    return this.workflowEngine;
  }

  /**
   * Execute a single agent task (convenience method)
   */
  async executeAgent(
    agentType: string,
    task: Task,
    context: AgentContext
  ): Promise<{ success: boolean; result?: unknown; error?: string }> {
    const executor = this.agents.get(agentType);
    if (!executor) {
      return {
        success: false,
        error: `Agent not registered: ${agentType}`
      };
    }

    return executor.execute(task, context);
  }

  /**
   * List registered agents
   */
  listAgents(): string[] {
    return Array.from(this.agents.keys());
  }
}

