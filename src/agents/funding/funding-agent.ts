/**
 * Funding Agent
 * 
 * Researches and analyzes various funding sources including grants,
 * loans, equity, and other funding opportunities.
 */

import { BaseAgent } from 'magnolia-orchestration/src/agents/base-agent.js';
import type { AgentResponse } from 'magnolia-orchestration/src/agents/agent.js';
import { AgentRole } from 'magnolia-orchestration/src/agents/agent.js';
import type { FinanceTask as Task, FinanceAgentContext as AgentContext } from '../../shared/types/index.js';
import { getSession, generateSessionId } from 'magnolia-orchestration/src/memory/session-factory.js';
import { beforeAction, afterAction, createAgentInfo } from 'magnolia-orchestration/src/learning/agent-hooks.js';
import { FundingOpportunityError, EligibilityError } from '../../shared/errors/index.js';
import { FUNDING_DATABASE_CACHE_TTL, ELIGIBILITY_CHECK_CACHE_TTL } from '../../config/constants.js';

/**
 * Funding source type
 */
export type FundingSourceType = 'grant' | 'loan' | 'equity' | 'crowdfunding' | 'government' | 'private' | 'other';

/**
 * Funding opportunity
 */
export interface FundingOpportunity {
  id: string;
  name: string;
  type: FundingSourceType;
  organization: string;
  amount: number;
  minAmount?: number;
  maxAmount?: number;
  interestRate?: number;
  term?: string;
  eligibility: EligibilityCriteria;
  requirements: string[];
  deadline?: string;
  applicationUrl?: string;
  description: string;
  ranking: number;
}

/**
 * Eligibility criteria
 */
export interface EligibilityCriteria {
  organizationType: string[];
  industry?: string[];
  location?: string[];
  revenueRange?: { min: number; max: number };
  employeeCount?: { min: number; max: number };
  yearsInBusiness?: { min: number; max: number };
  other?: Record<string, unknown>;
}

/**
 * Funding comparison
 */
export interface FundingComparison {
  opportunities: FundingOpportunity[];
  comparison: ComparisonMetric[];
  recommendations: string[];
}

/**
 * Comparison metric
 */
export interface ComparisonMetric {
  metric: string;
  values: Record<string, unknown>;
  bestOption?: string;
}

/**
 * Funding research result
 */
export interface FundingResearchResult {
  opportunities: FundingOpportunity[];
  totalFound: number;
  eligibleCount: number;
  comparison?: FundingComparison;
  researchDate: string;
}

/**
 * Funding Agent
 * 
 * Capabilities:
 * - funding-research: Research various funding sources
 * - source-comparison: Compare different funding options
 * - eligibility-analysis: Analyze eligibility for funding opportunities
 * - opportunity-matching: Match opportunities to specific needs
 */
export class FundingAgent extends BaseAgent {
  constructor() {
    super(
      AgentRole.REVIEWER,
      'Funding Agent',
      'Researches and analyzes various funding sources including grants, loans, equity, and other opportunities',
      ['funding-research', 'source-comparison', 'eligibility-analysis', 'opportunity-matching'],
      undefined,
      undefined,
      undefined
    );
  }

  /**
   * Check if this agent can handle the given task
   */
  canHandle(task: Task): boolean {
    return task.type === 'funding-research' ||
           task.type === 'source-comparison' ||
           task.type === 'eligibility-analysis' ||
           task.type === 'opportunity-matching' ||
           task.type === 'funding-opportunity';
  }

  /**
   * Plan task execution
   */
  async plan(task: Task, context: AgentContext): Promise<Task[]> {
    return [task];
  }

  /**
   * Execute funding research task
   */
  async execute(task: Task, context: AgentContext): Promise<AgentResponse> {
    const agentInfo = createAgentInfo('funding', context.agentId || 'funding-agent', context.sessionId);
    
    try {
      const learnings = await beforeAction(agentInfo, {
        type: 'funding-research',
        description: task.description,
        context: JSON.stringify(task.context),
        metadata: task.metadata
      });

      const sessionId = generateSessionId('funding');
      const session = await getSession(sessionId);

      const result = await this.performFundingResearch(task, session, learnings);

      // Store opportunities in memory
      const opportunityItems = result.opportunities.map(opp => ({
        role: 'tool' as const,
        content: JSON.stringify(opp),
        timestamp: Date.now(),
        toolName: 'funding-opportunity',
        metadata: {
          opportunityId: opp.id,
          type: opp.type,
          amount: opp.amount,
          ranking: opp.ranking
        }
      }));
      await session.addItems(opportunityItems);

      // Track research in episodic memory
      const summaryItem = {
        role: 'assistant' as const,
        content: JSON.stringify({
          taskId: task.id,
          totalFound: result.totalFound,
          eligibleCount: result.eligibleCount,
          researchDate: result.researchDate
        }),
        timestamp: Date.now(),
        metadata: {
          researchType: 'funding-research',
          taskId: task.id
        }
      };
      await session.addItems([summaryItem]);

      await afterAction(agentInfo, {
        type: 'funding-research',
        description: task.description,
        context: JSON.stringify(task.context),
        metadata: task.metadata
      }, {
        success: true,
        qualityScore: 0.9,
        outcome: `Found ${result.totalFound} opportunities, ${result.eligibleCount} eligible`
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
      const fundingError = error instanceof FundingOpportunityError || error instanceof EligibilityError
        ? error 
        : new FundingOpportunityError(`Funding research failed: ${(error as Error).message}`, error as Error);
      
      return {
        success: false,
        error: fundingError.message,
        metadata: {
          taskId: task.id,
          errorType: 'funding-research-error'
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

    const researchResult = result as FundingResearchResult;
    
    // Validate result structure
    if (!researchResult.opportunities || !Array.isArray(researchResult.opportunities)) {
      return false;
    }

    // Validate opportunities have required fields
    for (const opportunity of researchResult.opportunities) {
      if (!opportunity.id || !opportunity.name || !opportunity.type || !opportunity.eligibility) {
        return false;
      }
    }

    // Validate counts
    if (typeof researchResult.totalFound !== 'number' || researchResult.totalFound < 0) {
      return false;
    }

    if (typeof researchResult.eligibleCount !== 'number' || researchResult.eligibleCount < 0) {
      return false;
    }

    return true;
  }

  /**
   * Perform funding research
   */
  private async performFundingResearch(
    task: Task,
    session: Awaited<ReturnType<typeof getSession>>,
    learnings: Awaited<ReturnType<typeof beforeAction>>
  ): Promise<FundingResearchResult> {
    // Check cache for recent research
    const cachedItems = await session.getItems({ role: 'assistant', limit: 10 });
    const now = Date.now();
    for (const item of cachedItems) {
      if (item.metadata?.researchType === 'funding-research') {
        const cachedData = JSON.parse(item.content) as FundingResearchResult;
        const cacheAge = now - item.timestamp;
        if (cacheAge < FUNDING_DATABASE_CACHE_TTL) {
          // Retrieve opportunities from tool items
          const opportunityItems = await session.getItems({ role: 'tool', limit: 100 });
          const opportunities = opportunityItems
            .filter(item => item.toolName === 'funding-opportunity')
            .map(item => JSON.parse(item.content) as FundingOpportunity);
          return { ...cachedData, opportunities };
        }
      }
    }

    // Apply learnings if available
    if (learnings.shouldApply && learnings.patterns.length > 0) {
      // Use learned patterns to improve research strategy
    }

    // Extract search criteria
    const criteria = this.extractSearchCriteria(task);

    // Perform research
    const opportunities = await this.searchFundingSources(criteria);

    // Evaluate eligibility
    const eligibleOpportunities = opportunities.filter(opp => 
      this.evaluateEligibility(opp, criteria)
    );

    // Rank opportunities
    const rankedOpportunities = this.rankOpportunities(eligibleOpportunities, criteria);

    // Perform comparison if requested
    let comparison: FundingComparison | undefined;
    if (task.type === 'source-comparison' && rankedOpportunities.length > 1) {
      comparison = await this.compareFundingSources(rankedOpportunities);
    }

    const result: FundingResearchResult = {
      opportunities: rankedOpportunities,
      totalFound: opportunities.length,
      eligibleCount: eligibleOpportunities.length,
      comparison,
      researchDate: new Date().toISOString()
    };

    return result;
  }

  /**
   * Extract search criteria from task
   */
  private extractSearchCriteria(task: Task): Record<string, unknown> {
    const criteria: Record<string, unknown> = {
      ...task.context
    };

    // Extract from description if needed
    if (task.description) {
      if (task.description.includes('grant')) criteria.type = 'grant';
      if (task.description.includes('loan')) criteria.type = 'loan';
      if (task.description.includes('equity')) criteria.type = 'equity';
    }

    return criteria;
  }

  /**
   * Search funding sources
   */
  private async searchFundingSources(criteria: Record<string, unknown>): Promise<FundingOpportunity[]> {
    // Placeholder: In real system, this would query actual funding databases
    const allOpportunities: FundingOpportunity[] = [
      { id: 'F001', name: 'Small Business Grant', type: 'grant', organization: 'SBA', amount: 50000,
        eligibility: { organizationType: ['small business', 'startup'] }, requirements: ['Business plan', 'Financial statements'],
        description: 'Grant for small businesses', ranking: 0 },
      { id: 'F002', name: 'Startup Loan Program', type: 'loan', organization: 'Local Bank', amount: 100000,
        minAmount: 10000, maxAmount: 100000, interestRate: 5.5, term: '5 years',
        eligibility: { organizationType: ['startup'], yearsInBusiness: { min: 0, max: 2 } },
        requirements: ['Credit check', 'Business plan'], description: 'Low-interest loan for startups', ranking: 0 },
      { id: 'F003', name: 'Angel Investment', type: 'equity', organization: 'Angel Network', amount: 250000,
        minAmount: 50000, maxAmount: 500000, eligibility: { organizationType: ['startup'], industry: ['tech', 'software'] },
        requirements: ['Pitch deck', 'Financial projections'], description: 'Equity investment for tech startups', ranking: 0 },
      { id: 'F004', name: 'Government Grant', type: 'government', organization: 'Federal Agency', amount: 200000,
        eligibility: { organizationType: ['non-profit', 'research'], industry: ['research'] },
        requirements: ['Research proposal', 'Budget'], description: 'Government research grant', ranking: 0 },
      { id: 'F005', name: 'Crowdfunding Campaign', type: 'crowdfunding', organization: 'Platform', amount: 50000,
        minAmount: 1000, maxAmount: 100000, eligibility: { organizationType: ['startup', 'small business'] },
        requirements: ['Campaign page', 'Video'], description: 'Crowdfunding opportunity', ranking: 0 }
    ];

    // Filter based on criteria
    return allOpportunities.filter(opp => {
      if (criteria.type && opp.type !== criteria.type) return false;
      if (criteria.organizationType && !opp.eligibility.organizationType.includes(criteria.organizationType as string)) return false;
      if (criteria.industry && opp.eligibility.industry && !opp.eligibility.industry.includes(criteria.industry as string)) return false;
      if (criteria.minAmount && opp.amount < (criteria.minAmount as number)) return false;
      if (criteria.maxAmount && opp.amount > (criteria.maxAmount as number)) return false;
      return true;
    });
  }

  /**
   * Evaluate eligibility
   */
  private evaluateEligibility(opportunity: FundingOpportunity, criteria: Record<string, unknown>): boolean {
    // Check cache for eligibility results
    // In real system, this would check eligibility cache with ELIGIBILITY_CHECK_CACHE_TTL
    
    const orgType = criteria.organizationType as string;
    if (orgType && !opportunity.eligibility.organizationType.includes(orgType)) {
      return false;
    }

    const industry = criteria.industry as string;
    if (industry && opportunity.eligibility.industry && !opportunity.eligibility.industry.includes(industry)) {
      return false;
    }

    const location = criteria.location as string;
    if (location && opportunity.eligibility.location && !opportunity.eligibility.location.includes(location)) {
      return false;
    }

    const revenue = criteria.revenue as number;
    if (revenue && opportunity.eligibility.revenueRange) {
      if (revenue < opportunity.eligibility.revenueRange.min || revenue > opportunity.eligibility.revenueRange.max) {
        return false;
      }
    }

    return true;
  }

  /**
   * Rank opportunities
   */
  private rankOpportunities(opportunities: FundingOpportunity[], criteria: Record<string, unknown>): FundingOpportunity[] {
    return [...opportunities].sort((a, b) => {
      let scoreA = a.amount;
      let scoreB = b.amount;

      // Prefer grants over loans (no repayment)
      if (a.type === 'grant') scoreA += 10000;
      if (b.type === 'grant') scoreB += 10000;

      // Prefer lower interest rates for loans
      if (a.type === 'loan' && b.type === 'loan') {
        if (a.interestRate && b.interestRate) {
          if (a.interestRate < b.interestRate) scoreA += 5000;
          else if (b.interestRate < a.interestRate) scoreB += 5000;
        }
      }

      // Prefer sooner deadlines
      if (a.deadline && b.deadline) {
        if (new Date(a.deadline) < new Date(b.deadline)) scoreA += 2000;
        else if (new Date(b.deadline) < new Date(a.deadline)) scoreB += 2000;
      }

      return scoreB - scoreA; // Descending order
    }).map((opp, index) => ({ ...opp, ranking: index + 1 }));
  }

  /**
   * Compare funding sources
   */
  private async compareFundingSources(opportunities: FundingOpportunity[]): Promise<FundingComparison> {
    const comparison: ComparisonMetric[] = [];

    // Compare amounts
    const amounts: Record<string, number> = {};
    opportunities.forEach(opp => {
      amounts[opp.id] = opp.amount;
    });
    comparison.push({
      metric: 'Amount',
      values: amounts,
      bestOption: opportunities.reduce((best, opp) => opp.amount > best.amount ? opp : best).id
    });

    // Compare types
    const types: Record<string, string> = {};
    opportunities.forEach(opp => {
      types[opp.id] = opp.type;
    });
    comparison.push({
      metric: 'Type',
      values: types
    });

    // Compare interest rates (for loans)
    const loans = opportunities.filter(opp => opp.type === 'loan');
    if (loans.length > 0) {
      const rates: Record<string, number> = {};
      loans.forEach(opp => {
        if (opp.interestRate) rates[opp.id] = opp.interestRate;
      });
      if (Object.keys(rates).length > 0) {
        comparison.push({
          metric: 'Interest Rate',
          values: rates,
          bestOption: loans.reduce((best, opp) => 
            (opp.interestRate || 999) < (best.interestRate || 999) ? opp : best
          ).id
        });
      }
    }

    const recommendations: string[] = [];
    const grants = opportunities.filter(opp => opp.type === 'grant');
    if (grants.length > 0) {
      recommendations.push('Consider grants first (no repayment required)');
    }
    const lowInterestLoans = opportunities.filter(opp => opp.type === 'loan' && (opp.interestRate || 999) < 6);
    if (lowInterestLoans.length > 0) {
      recommendations.push('Low-interest loans available as alternative');
    }

    return {
      opportunities,
      comparison,
      recommendations
    };
  }
}

