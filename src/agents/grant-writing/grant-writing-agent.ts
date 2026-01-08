/**
 * Grant Writing Agent
 * 
 * Drafts grant proposals, writes narratives, creates budgets,
 * and compiles application materials.
 */

import { BaseAgent } from 'magnolia-orchestration/src/agents/base-agent.js';
import type { AgentResponse } from 'magnolia-orchestration/src/agents/agent.js';
import { AgentRole } from 'magnolia-orchestration/src/agents/agent.js';
import type { FinanceTask as Task, FinanceAgentContext as AgentContext } from '../../shared/types/index.js';
import { getSession, generateSessionId } from 'magnolia-orchestration/src/memory/session-factory.js';
import { beforeAction, afterAction, createAgentInfo } from 'magnolia-orchestration/src/learning/agent-hooks.js';
import { GrantWritingError } from '../../shared/errors/index.js';
import { MAX_GRANT_PROPOSAL_SIZE, MAX_REVISION_ROUNDS, MIN_PROPOSAL_QUALITY_SCORE } from '../../config/constants.js';

/**
 * Grant proposal structure
 */
export interface GrantProposal {
  id: string;
  grantOpportunityId: string;
  title: string;
  narrative: string;
  budget: GrantBudget;
  attachments: ProposalAttachment[];
  status: 'draft' | 'review' | 'submitted';
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Grant budget structure
 */
export interface GrantBudget {
  totalAmount: number;
  categories: BudgetCategory[];
  justification: string;
}

/**
 * Budget category
 */
export interface BudgetCategory {
  name: string;
  amount: number;
  description: string;
}

/**
 * Proposal attachment
 */
export interface ProposalAttachment {
  type: string;
  name: string;
  content: string;
  size: number;
}

/**
 * Grant writing result
 */
export interface GrantWritingResult {
  proposal: GrantProposal;
  qualityScore: number;
  revisionRound: number;
  recommendations: string[];
}

/**
 * Grant Writing Agent
 * 
 * Capabilities:
 * - proposal-writing: Draft complete grant proposals
 * - narrative-generation: Write compelling grant narratives
 * - budget-creation: Create detailed grant budgets
 * - application-compilation: Compile all application materials
 */
export class GrantWritingAgent extends BaseAgent {
  constructor() {
    super(
      AgentRole.CODER,
      'Grant Writing Agent',
      'Drafts grant proposals, writes narratives, creates budgets, and compiles application materials',
      ['proposal-writing', 'narrative-generation', 'budget-creation', 'application-compilation'],
      undefined,
      undefined,
      undefined
    );
  }

  /**
   * Check if this agent can handle the given task
   */
  canHandle(task: Task): boolean {
    return task.type === 'grant-writing' ||
           task.type === 'proposal-writing' ||
           task.type === 'narrative-generation' ||
           task.type === 'budget-creation' ||
           task.type === 'application-compilation';
  }

  /**
   * Plan task execution
   */
  async plan(task: Task, context: AgentContext): Promise<Task[]> {
    // For grant writing, break down into: research, narrative, budget, compile
    return [task];
  }

  /**
   * Execute grant writing task
   */
  async execute(task: Task, context: AgentContext): Promise<AgentResponse> {
    const agentInfo = createAgentInfo('grant-writing', context.agentId || 'grant-writing-agent', context.sessionId);
    
    try {
      // Consult learning system before action
      const learnings = await beforeAction(agentInfo, {
        type: 'grant-writing',
        description: task.description,
        context: JSON.stringify(task.context),
        metadata: task.metadata
      });

      // Get or create session for memory storage
      const sessionId = generateSessionId('grant-writing');
      const session = await getSession(sessionId);

      // Extract grant opportunity and requirements from task context
      const grantOpportunity = this.extractGrantOpportunity(task);
      const requirements = this.extractRequirements(task);
      
      // Perform grant writing
      const result = await this.performGrantWriting(
        grantOpportunity,
        requirements,
        session,
        learnings
      );

      // Store proposal in session
      const proposalItem = {
        role: 'tool' as const,
        content: JSON.stringify(result.proposal),
        timestamp: Date.now(),
        toolName: 'grant-proposal',
        metadata: {
          proposalId: result.proposal.id,
          grantOpportunityId: grantOpportunity.id,
          qualityScore: result.qualityScore,
          status: result.proposal.status
        }
      };
      await session.addItems([proposalItem]);

      // Track successful proposals in episodic memory
      const summaryItem = {
        role: 'assistant' as const,
        content: JSON.stringify({
          taskId: task.id,
          proposalId: result.proposal.id,
          qualityScore: result.qualityScore,
          revisionRound: result.revisionRound,
          createdAt: result.proposal.createdAt
        }),
        timestamp: Date.now(),
        metadata: {
          writingType: 'grant-proposal',
          taskId: task.id
        }
      };
      await session.addItems([summaryItem]);

      // Record learning after action
      await afterAction(agentInfo, {
        type: 'grant-writing',
        description: task.description,
        context: JSON.stringify(task.context),
        metadata: task.metadata
      }, {
        success: true,
        qualityScore: result.qualityScore,
        outcome: `Proposal created with quality score ${result.qualityScore.toFixed(2)}`
      });

      return {
        success: true,
        result,
        metadata: {
          proposalId: result.proposal.id,
          qualityScore: result.qualityScore,
          revisionRound: result.revisionRound
        }
      };
    } catch (error) {
      const grantError = error instanceof GrantWritingError 
        ? error 
        : new GrantWritingError(`Grant writing failed: ${(error as Error).message}`, error as Error);
      
      return {
        success: false,
        error: grantError.message,
        metadata: {
          taskId: task.id,
          errorType: 'grant-writing-error'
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

    const writingResult = result as GrantWritingResult;
    
    // Validate result structure
    if (!writingResult.proposal) {
      return false;
    }

    const proposal = writingResult.proposal;
    
    // Validate proposal has required fields
    if (!proposal.id || !proposal.grantOpportunityId || !proposal.title) {
      return false;
    }

    // Validate narrative exists
    if (!proposal.narrative || proposal.narrative.length === 0) {
      return false;
    }

    // Validate budget exists
    if (!proposal.budget || !proposal.budget.totalAmount) {
      return false;
    }

    // Validate quality score
    if (typeof writingResult.qualityScore !== 'number' || 
        writingResult.qualityScore < 0 || 
        writingResult.qualityScore > 1) {
      return false;
    }

    // Validate proposal size
    const proposalSize = JSON.stringify(proposal).length;
    if (proposalSize > MAX_GRANT_PROPOSAL_SIZE) {
      return false;
    }

    return true;
  }

  /**
   * Extract grant opportunity from task context
   */
  private extractGrantOpportunity(task: Task): { id: string; [key: string]: unknown } {
    const opportunity = task.context.grantOpportunity as { id: string; [key: string]: unknown };
    
    if (!opportunity || !opportunity.id) {
      throw new GrantWritingError('Grant opportunity is required in task context');
    }

    return opportunity;
  }

  /**
   * Extract requirements from task context
   */
  private extractRequirements(task: Task): Record<string, unknown> {
    const contextReqs = task.context.requirements;
    const reqs = typeof contextReqs === 'object' && contextReqs !== null ? contextReqs as Record<string, unknown> : {};
    return {
      ...reqs,
      ...task.metadata
    };
  }

  /**
   * Perform grant writing
   */
  private async performGrantWriting(
    grantOpportunity: { id: string; [key: string]: unknown },
    requirements: Record<string, unknown>,
    session: Awaited<ReturnType<typeof getSession>>,
    learnings: Awaited<ReturnType<typeof beforeAction>>
  ): Promise<GrantWritingResult> {
    // Check for existing proposal drafts
    const existingProposals = await session.getItems({ 
      role: 'tool',
      limit: 10 
    });
    
    const existingProposal = existingProposals
      .filter(item => item.toolName === 'grant-proposal')
      .find(item => {
        try {
          const proposal = JSON.parse(item.content) as GrantProposal;
          return proposal.grantOpportunityId === grantOpportunity.id && 
                 proposal.status === 'draft';
        } catch {
          return false;
        }
      });

    let revisionRound = 0;
    let proposal: GrantProposal;

    if (existingProposal) {
      // Continue with existing draft
      proposal = JSON.parse(existingProposal.content) as GrantProposal;
      revisionRound = (existingProposal.metadata?.revisionRound as number) || 0;
      
      // Check revision limit
      if (revisionRound >= MAX_REVISION_ROUNDS) {
        throw new GrantWritingError(
          `Maximum revision rounds (${MAX_REVISION_ROUNDS}) reached. Submit current proposal or start fresh.`
        );
      }
      revisionRound++;
    } else {
      // Create new proposal
      proposal = await this.createNewProposal(grantOpportunity, requirements);
    }

    // Generate narrative
    proposal.narrative = await this.generateNarrative(grantOpportunity, requirements, learnings);

    // Create budget
    proposal.budget = await this.createBudget(grantOpportunity, requirements);

    // Compile attachments
    proposal.attachments = await this.compileAttachments(grantOpportunity, requirements);

    // Update proposal
    proposal.updatedAt = new Date();
    proposal.status = 'draft';

    // Calculate quality score
    const qualityScore = this.calculateQualityScore(proposal);

    // Generate recommendations
    const recommendations = this.generateRecommendations(proposal, qualityScore);

    return {
      proposal,
      qualityScore,
      revisionRound,
      recommendations
    };
  }

  /**
   * Create new proposal
   */
  private async createNewProposal(
    grantOpportunity: { id: string; [key: string]: unknown },
    requirements: Record<string, unknown>
  ): Promise<GrantProposal> {
    return {
      id: `proposal-${Date.now()}`,
      grantOpportunityId: grantOpportunity.id,
      title: `Grant Proposal for ${grantOpportunity.title || 'Opportunity'}`,
      narrative: '',
      budget: {
        totalAmount: 0,
        categories: [],
        justification: ''
      },
      attachments: [],
      status: 'draft',
      createdAt: new Date(),
      updatedAt: new Date()
    };
  }

  /**
   * Generate grant narrative
   */
  private async generateNarrative(
    grantOpportunity: { id: string; [key: string]: unknown },
    requirements: Record<string, unknown>,
    learnings: Awaited<ReturnType<typeof beforeAction>>
  ): Promise<string> {
    // Placeholder: In real system, this would use AI to generate compelling narrative
    if (learnings.shouldApply && learnings.patterns.length > 0) {
      // Apply learned patterns to improve narrative quality
    }
    return `Grant Proposal Narrative\n\nThis proposal seeks funding for [project description].\n\nProject Goals: [Goal 1], [Goal 2], [Goal 3]\nExpected Outcomes: [Outcome 1], [Outcome 2]\n\nThis project aligns with the grantor's mission and addresses critical needs.`;
  }

  /**
   * Create grant budget
   */
  private async createBudget(
    grantOpportunity: { id: string; [key: string]: unknown },
    requirements: Record<string, unknown>
  ): Promise<GrantBudget> {
    // Placeholder: In real system, this would calculate budget based on project needs
    const requestedAmount = (requirements.requestedAmount as number) || 50000;
    return {
      totalAmount: requestedAmount,
      categories: [
        { name: 'Personnel', amount: requestedAmount * 0.5, description: 'Staff salaries and benefits' },
        { name: 'Equipment', amount: requestedAmount * 0.2, description: 'Required equipment and supplies' },
        { name: 'Travel', amount: requestedAmount * 0.1, description: 'Travel expenses' },
        { name: 'Other', amount: requestedAmount * 0.2, description: 'Other project expenses' }
      ],
      justification: 'Budget breakdown aligns with project requirements and grant guidelines.'
    };
  }

  /**
   * Compile attachments
   */
  private async compileAttachments(
    grantOpportunity: { id: string; [key: string]: unknown },
    requirements: Record<string, unknown>
  ): Promise<ProposalAttachment[]> {
    // Placeholder: In real system, this would gather and format required attachments
    const attachments: ProposalAttachment[] = [];
    if (requirements.requireResume) {
      attachments.push({ type: 'resume', name: 'Project_Lead_Resume.pdf', content: '[Resume content]', size: 50000 });
    }
    if (requirements.requireBudgetDetail) {
      attachments.push({ type: 'budget', name: 'Detailed_Budget.xlsx', content: '[Budget spreadsheet]', size: 30000 });
    }
    return attachments;
  }

  /**
   * Calculate quality score for proposal
   */
  private calculateQualityScore(proposal: GrantProposal): number {
    let score = 0.0;
    // Narrative quality (40%)
    if (proposal.narrative?.length > 500) score += 0.4;
    else if (proposal.narrative?.length > 200) score += 0.2;
    // Budget completeness (30%)
    if (proposal.budget?.categories.length >= 3) score += 0.3;
    else if (proposal.budget?.categories.length > 0) score += 0.15;
    // Attachments (20%)
    if (proposal.attachments?.length >= 2) score += 0.2;
    else if (proposal.attachments?.length > 0) score += 0.1;
    // Proposal completeness (10%)
    if (proposal.title && proposal.narrative && proposal.budget) score += 0.1;
    return Math.min(score, 1.0);
  }

  /**
   * Generate recommendations for improving proposal
   */
  private generateRecommendations(proposal: GrantProposal, qualityScore: number): string[] {
    const recommendations: string[] = [];
    if (qualityScore < MIN_PROPOSAL_QUALITY_SCORE) {
      recommendations.push(`Quality score (${qualityScore.toFixed(2)}) is below minimum threshold (${MIN_PROPOSAL_QUALITY_SCORE}). Consider revisions.`);
    }
    if (proposal.narrative.length < 500) recommendations.push('Expand narrative to provide more detail (target: 500+ words)');
    if (proposal.budget.categories.length < 3) recommendations.push('Add more budget categories for better detail');
    if (proposal.attachments.length === 0) recommendations.push('Add required attachments to strengthen proposal');
    return recommendations;
  }
}

