/**
 * Grant Research Agent
 * 
 * Finds and evaluates funding opportunities, checks eligibility,
 * tracks deadlines, and ranks opportunities.
 */

import { BaseAgent } from 'magnolia-orchestration/src/agents/base-agent.js';
import type { AgentResponse } from 'magnolia-orchestration/src/agents/agent.js';
import { AgentRole } from 'magnolia-orchestration/src/agents/agent.js';
import type { FinanceTask as Task, FinanceAgentContext as AgentContext } from '../../shared/types/index.js';
import { getSession, generateSessionId } from 'magnolia-orchestration/src/memory/session-factory.js';
import { beforeAction, afterAction, createAgentInfo } from 'magnolia-orchestration/src/learning/agent-hooks.js';
import { GrantResearchError } from '../../shared/errors/index.js';
import { MAX_RESEARCH_ITERATIONS, GRANT_OPPORTUNITIES_CACHE_TTL } from '../../config/constants.js';

/**
 * Grant opportunity data structure
 */
export interface GrantOpportunity {
  id: string;
  title: string;
  organization: string;
  amount?: number;
  deadline?: Date;
  eligibilityCriteria: string[];
  description: string;
  url?: string;
  category?: string;
}

/**
 * Grant research result
 */
export interface GrantResearchResult {
  opportunities: GrantOpportunity[];
  totalFound: number;
  eligibleCount: number;
  researchDate: Date;
  searchCriteria: Record<string, unknown>;
}

/**
 * Grant Research Agent
 * 
 * Capabilities:
 * - grant-discovery: Find grant opportunities
 * - eligibility-evaluation: Evaluate eligibility criteria
 * - deadline-tracking: Track application deadlines
 * - opportunity-ranking: Rank opportunities by relevance
 */
export class GrantResearchAgent extends BaseAgent {
  constructor() {
    super(
      AgentRole.REVIEWER,
      'Grant Research Agent',
      'Researches and evaluates funding opportunities, checks eligibility, and tracks deadlines',
      ['grant-discovery', 'eligibility-evaluation', 'deadline-tracking', 'opportunity-ranking'],
      undefined,
      undefined,
      undefined
    );
  }

  /**
   * Check if this agent can handle the given task
   */
  canHandle(task: Task): boolean {
    return task.type === 'grant-research' || 
           task.type === 'grant-discovery' ||
           task.type === 'eligibility-evaluation';
  }

  /**
   * Plan task execution
   */
  async plan(task: Task, context: AgentContext): Promise<Task[]> {
    // For grant research, typically a single task
    // Could be broken down into: search, filter, evaluate, rank
    return [task];
  }

  /**
   * Execute grant research task
   */
  async execute(task: Task, context: AgentContext): Promise<AgentResponse> {
    const agentInfo = createAgentInfo('grant-research', context.agentId || 'grant-research-agent', context.sessionId);
    
    try {
      // Consult learning system before action
      const learnings = await beforeAction(agentInfo, {
        type: 'grant-research',
        description: task.description,
        context: JSON.stringify(task.context),
        metadata: task.metadata
      });

      // Get or create session for memory storage
      const sessionId = generateSessionId('grant-research');
      const session = await getSession(sessionId);

      // Extract search criteria from task context
      const searchCriteria = this.extractSearchCriteria(task);
      
      // Perform grant research (start with iteration 0)
      const result = await this.performResearch(searchCriteria, session, learnings, 0);

      // Store opportunities in session as tool results
      // Store each opportunity as a session item with tool role
      const opportunityItems = result.opportunities.map(opp => ({
        role: 'tool' as const,
        content: JSON.stringify(opp),
        timestamp: Date.now(),
        toolName: 'grant-opportunity',
        metadata: {
          opportunityId: opp.id,
          grantType: 'opportunity',
          ...opp
        }
      }));
      await session.addItems(opportunityItems);

      // Track research summary as assistant message
      const researchSummary = {
        role: 'assistant' as const,
        content: JSON.stringify({
          taskId: task.id,
          searchCriteria,
          resultCount: result.totalFound,
          eligibleCount: result.eligibleCount,
          researchDate: result.researchDate
        }),
        timestamp: Date.now(),
        metadata: {
          researchType: 'grant-research',
          taskId: task.id
        }
      };
      await session.addItems([researchSummary]);

      // Record learning after action
      await afterAction(agentInfo, {
        type: 'grant-research',
        description: task.description,
        context: JSON.stringify(task.context),
        metadata: task.metadata
      }, {
        success: true,
        qualityScore: this.calculateQualityScore(result),
        outcome: `Found ${result.totalFound} grant opportunities, ${result.eligibleCount} eligible`
      });

      return {
        success: true,
        result,
        metadata: {
          opportunitiesFound: result.totalFound,
          eligibleCount: result.eligibleCount,
          researchDate: result.researchDate
        }
      };
    } catch (error) {
      // Log the actual error for debugging
      const actualError = error as Error;
      const errorMessage = actualError?.message || 'Unknown error';
      const errorStack = actualError?.stack || 'No stack trace';
      
      const grantError = error instanceof GrantResearchError 
        ? error 
        : new GrantResearchError(`Grant research failed: ${errorMessage}`, actualError);
      
      return {
        success: false,
        error: grantError.message,
        metadata: {
          taskId: task.id,
          errorType: 'grant-research-error',
          originalError: errorMessage
        }
      };
    }
  }

  /**
   * Validate task result
   */
  async validate(task: Task, result: unknown): Promise<boolean> {
    if (!result || typeof result !== 'object') {
      return false;
    }

    const researchResult = result as GrantResearchResult;
    
    // Validate result structure
    if (!Array.isArray(researchResult.opportunities)) {
      return false;
    }

    if (typeof researchResult.totalFound !== 'number') {
      return false;
    }

    if (typeof researchResult.eligibleCount !== 'number') {
      return false;
    }

    // Validate opportunities have required fields
    for (const opportunity of researchResult.opportunities) {
      if (!opportunity.id || !opportunity.title || !opportunity.organization) {
        return false;
      }
    }

    return true;
  }

  /**
   * Extract search criteria from task context
   */
  private extractSearchCriteria(task: Task): Record<string, unknown> {
    const criteria: Record<string, unknown> = {
      ...task.context
    };

    // Ensure we have basic criteria
    if (!criteria.category && !criteria.keywords && !criteria.organization) {
      criteria.keywords = task.description;
    }

    return criteria;
  }

  /**
   * Perform grant research
   * 
   * This is a placeholder implementation. In a real system, this would:
   * - Query grant databases
   * - Search funding opportunity websites
   * - Filter by eligibility criteria
   * - Rank by relevance
   * 
   * Respects MAX_RESEARCH_ITERATIONS to prevent excessive research loops.
   */
  private async performResearch(
    criteria: Record<string, unknown>,
    session: Awaited<ReturnType<typeof getSession>>,
    learnings: Awaited<ReturnType<typeof beforeAction>>,
    iterationCount: number = 0
  ): Promise<GrantResearchResult> {
    // Enforce maximum research iterations to prevent analysis paralysis
    if (iterationCount >= MAX_RESEARCH_ITERATIONS) {
      throw new GrantResearchError(
        `Maximum research iterations (${MAX_RESEARCH_ITERATIONS}) reached. Recommend taking action with current results.`
      );
    }
    // Check cache first by looking for recent research results in session
    // Look for assistant messages with researchType metadata
    try {
      const recentItems = await session.getItems({ 
        role: 'assistant',
        limit: 10 
      });
      
      // Check if we have a recent research result (within cache TTL)
      const now = Date.now();
      for (const item of recentItems) {
        if (item.metadata?.researchType === 'grant-research') {
          const researchData = JSON.parse(item.content);
          const researchAge = now - researchData.researchDate;
          // If research is less than cache TTL old, return cached result
          if (researchAge < GRANT_OPPORTUNITIES_CACHE_TTL) {
            // Reconstruct opportunities from session items
            const opportunityItems = await session.getItems({ 
              role: 'tool',
              limit: 100 
            });
            const opportunities = opportunityItems
              .filter(item => item.toolName === 'grant-opportunity')
              .map(item => JSON.parse(item.content) as GrantOpportunity);
            
            return {
              opportunities,
              totalFound: researchData.resultCount,
              eligibleCount: researchData.eligibleCount,
              researchDate: new Date(researchData.researchDate),
              searchCriteria: researchData.searchCriteria
            };
          }
        }
      }
    } catch (error) {
      // Cache check failed, continue with fresh research
      // This is expected if cache doesn't exist yet
    }

    // Apply learnings if available
    if (learnings.shouldApply && learnings.patterns.length > 0) {
      // Use learned patterns to improve research
      // This would inform search strategy, filtering, etc.
    }

    // Simulate grant research (placeholder)
    // In real implementation, this would query actual grant databases
    // Track iteration to prevent excessive research loops
    const opportunities: GrantOpportunity[] = this.simulateGrantSearch(criteria, iterationCount);

    // Evaluate eligibility
    const eligibleOpportunities = opportunities.filter(opp => 
      this.evaluateEligibility(opp, criteria)
    );

    // If no eligible opportunities found and under iteration limit, could refine search
    // For now, we proceed with results (in real implementation, might refine criteria)
    if (eligibleOpportunities.length === 0 && iterationCount < MAX_RESEARCH_ITERATIONS - 1) {
      // Could implement iterative refinement here
      // For now, return empty results rather than looping
    }

    // Rank opportunities
    const rankedOpportunities = this.rankOpportunities(eligibleOpportunities, criteria);

    const result: GrantResearchResult = {
      opportunities: rankedOpportunities,
      totalFound: opportunities.length,
      eligibleCount: eligibleOpportunities.length,
      researchDate: new Date(),
      searchCriteria: criteria
    };

    // Result will be cached when stored in session by execute method
    return result;
  }

  /**
   * Simulate grant search (placeholder)
   * In real implementation, this would query actual grant databases
   * 
   * @param criteria Search criteria
   * @param iteration Current iteration count (for tracking)
   */
  private simulateGrantSearch(
    criteria: Record<string, unknown>,
    iteration: number = 0
  ): GrantOpportunity[] {
    // Placeholder implementation - returns mock data
    // In production, this would query real grant databases
    const mockOpportunities: GrantOpportunity[] = [
      {
        id: 'grant-001',
        title: 'Small Business Innovation Grant',
        organization: 'Small Business Administration',
        amount: 50000,
        deadline: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000), // 90 days from now
        eligibilityCriteria: ['small-business', 'innovation', 'us-based'],
        description: 'Grant for small businesses developing innovative solutions',
        category: 'innovation'
      },
      {
        id: 'grant-002',
        title: 'Technology Development Fund',
        organization: 'Department of Technology',
        amount: 100000,
        deadline: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000), // 60 days from now
        eligibilityCriteria: ['technology', 'development', 'startup'],
        description: 'Funding for technology development projects',
        category: 'technology'
      }
    ];

    // Filter by criteria if provided
    if (criteria.category) {
      return mockOpportunities.filter(opp => opp.category === criteria.category);
    }

    return mockOpportunities;
  }

  /**
   * Evaluate eligibility for a grant opportunity
   */
  private evaluateEligibility(
    opportunity: GrantOpportunity,
    criteria: Record<string, unknown>
  ): boolean {
    // Basic eligibility check
    // In real implementation, this would be more sophisticated
    
    // Check if criteria match opportunity eligibility
    if (criteria.category && opportunity.category !== criteria.category) {
      return false;
    }

    // Check keywords if provided
    if (criteria.keywords) {
      const keywords = String(criteria.keywords).toLowerCase();
      const searchText = `${opportunity.title} ${opportunity.description}`.toLowerCase();
      if (!searchText.includes(keywords)) {
        return false;
      }
    }

    return true;
  }

  /**
   * Rank opportunities by relevance
   */
  private rankOpportunities(
    opportunities: GrantOpportunity[],
    criteria: Record<string, unknown>
  ): GrantOpportunity[] {
    // Simple ranking by deadline (sooner = higher priority)
    // In real implementation, would use more sophisticated ranking
    return opportunities.sort((a, b) => {
      if (!a.deadline && !b.deadline) return 0;
      if (!a.deadline) return 1;
      if (!b.deadline) return -1;
      return a.deadline.getTime() - b.deadline.getTime();
    });
  }

  /**
   * Calculate quality score for research result
   */
  private calculateQualityScore(result: GrantResearchResult): number {
    // Simple quality score based on results
    // In real implementation, would consider more factors
    if (result.totalFound === 0) return 0.0;
    if (result.eligibleCount === 0) return 0.3;
    if (result.eligibleCount < result.totalFound * 0.5) return 0.6;
    return 0.9;
  }
}

