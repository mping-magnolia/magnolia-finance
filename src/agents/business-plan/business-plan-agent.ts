/**
 * Business Plan Agent
 * 
 * Creates comprehensive business plans with financial projections,
 * market analysis, and strategic planning sections.
 */

import { BaseAgent } from 'magnolia-orchestration/src/agents/base-agent.js';
import type { AgentResponse } from 'magnolia-orchestration/src/agents/agent.js';
import { AgentRole } from 'magnolia-orchestration/src/agents/agent.js';
import type { FinanceTask as Task, FinanceAgentContext as AgentContext } from '../../shared/types/index.js';
import { getSession, generateSessionId } from 'magnolia-orchestration/src/memory/session-factory.js';
import { beforeAction, afterAction, createAgentInfo } from 'magnolia-orchestration/src/learning/agent-hooks.js';
import { BusinessPlanError, SectionError } from '../../shared/errors/index.js';
import { MAX_BUSINESS_PLAN_SIZE, MIN_BUSINESS_PLAN_COMPLETENESS } from '../../config/constants.js';

/**
 * Business plan structure
 */
export interface BusinessPlan {
  id: string;
  title: string;
  sections: PlanSection[];
  financialProjections: FinancialProjections;
  marketAnalysis: MarketAnalysis;
  completeness: number;
  status: 'draft' | 'review' | 'final';
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Plan section
 */
export interface PlanSection {
  id: string;
  name: string;
  type: 'executive-summary' | 'company-description' | 'market-analysis' | 'organization' | 'products' | 'marketing' | 'financial' | 'appendix';
  content: string;
  order: number;
  completed: boolean;
}

/**
 * Financial projections
 */
export interface FinancialProjections {
  revenue: ProjectionData[];
  expenses: ProjectionData[];
  cashFlow: ProjectionData[];
  assumptions: string[];
}

/**
 * Projection data
 */
export interface ProjectionData {
  period: string;
  value: number;
  notes?: string;
}

/**
 * Market analysis
 */
export interface MarketAnalysis {
  targetMarket: string;
  marketSize: number;
  competition: CompetitionAnalysis[];
  trends: string[];
  opportunities: string[];
}

/**
 * Competition analysis
 */
export interface CompetitionAnalysis {
  name: string;
  strengths: string[];
  weaknesses: string[];
  marketShare?: number;
}

/**
 * Business plan result
 */
export interface BusinessPlanResult {
  plan: BusinessPlan;
  completeness: number;
  recommendations: string[];
  qualityScore: number;
}

/**
 * Business Plan Agent
 * 
 * Capabilities:
 * - plan-creation: Create complete business plans
 * - section-writing: Write individual plan sections
 * - financial-projections: Generate financial projections
 * - market-analysis: Perform market analysis
 */
export class BusinessPlanAgent extends BaseAgent {
  constructor() {
    super(
      AgentRole.DOCUMENTATION,
      'Business Plan Agent',
      'Creates comprehensive business plans with financial projections, market analysis, and strategic planning',
      ['plan-creation', 'section-writing', 'financial-projections', 'market-analysis'],
      undefined,
      undefined,
      undefined
    );
  }

  /**
   * Check if this agent can handle the given task
   */
  canHandle(task: Task): boolean {
    return task.type === 'business-plan' ||
           task.type === 'plan-creation' ||
           task.type === 'section-writing' ||
           task.type === 'financial-projections' ||
           task.type === 'market-analysis';
  }

  /**
   * Plan task execution
   */
  async plan(task: Task, context: AgentContext): Promise<Task[]> {
    return [task];
  }

  /**
   * Execute business plan task
   */
  async execute(task: Task, context: AgentContext): Promise<AgentResponse> {
    const agentInfo = createAgentInfo('business-plan', context.agentId || 'business-plan-agent', context.sessionId);
    
    try {
      const learnings = await beforeAction(agentInfo, {
        type: 'business-plan',
        description: task.description,
        context: JSON.stringify(task.context),
        metadata: task.metadata
      });

      const sessionId = generateSessionId('business-plan');
      const session = await getSession(sessionId);

      const result = await this.performPlanCreation(task, session, learnings);

      // Validate plan size
      const planSize = JSON.stringify(result.plan).length;
      if (planSize > MAX_BUSINESS_PLAN_SIZE) {
        throw new BusinessPlanError(
          `Business plan size (${planSize}) exceeds maximum (${MAX_BUSINESS_PLAN_SIZE})`
        );
      }

      // Store plan in memory
      const planItem = {
        role: 'tool' as const,
        content: JSON.stringify(result.plan),
        timestamp: Date.now(),
        toolName: 'business-plan',
        metadata: {
          planId: result.plan.id,
          completeness: result.completeness,
          qualityScore: result.qualityScore,
          status: result.plan.status
        }
      };
      await session.addItems([planItem]);

      // Track plan creation in episodic memory
      const summaryItem = {
        role: 'assistant' as const,
        content: JSON.stringify({
          taskId: task.id,
          planId: result.plan.id,
          completeness: result.completeness,
          qualityScore: result.qualityScore,
          createdAt: result.plan.createdAt
        }),
        timestamp: Date.now(),
        metadata: {
          planType: 'business-plan',
          taskId: task.id
        }
      };
      await session.addItems([summaryItem]);

      await afterAction(agentInfo, {
        type: 'business-plan',
        description: task.description,
        context: JSON.stringify(task.context),
        metadata: task.metadata
      }, {
        success: true,
        qualityScore: result.qualityScore,
        outcome: `Business plan created with completeness ${(result.completeness * 100).toFixed(1)}%`
      });

      return {
        success: true,
        result,
        metadata: {
          planId: result.plan.id,
          completeness: result.completeness,
          qualityScore: result.qualityScore
        }
      };
    } catch (error) {
      const planError = error instanceof BusinessPlanError || error instanceof SectionError
        ? error 
        : new BusinessPlanError(`Business plan creation failed: ${(error as Error).message}`, error as Error);
      
      return {
        success: false,
        error: planError.message,
        metadata: {
          taskId: task.id,
          errorType: 'business-plan-error'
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

    const planResult = result as BusinessPlanResult;
    
    // Validate result structure
    if (!planResult.plan) {
      return false;
    }

    const plan = planResult.plan;
    
    // Validate plan has required fields
    if (!plan.id || !plan.title || !plan.sections) {
      return false;
    }

    // Validate completeness
    if (typeof planResult.completeness !== 'number' || 
        planResult.completeness < 0 || 
        planResult.completeness > 1) {
      return false;
    }

    // Validate quality score
    if (typeof planResult.qualityScore !== 'number' || 
        planResult.qualityScore < 0 || 
        planResult.qualityScore > 1) {
      return false;
    }

    // Validate plan size
    const planSize = JSON.stringify(plan).length;
    if (planSize > MAX_BUSINESS_PLAN_SIZE) {
      return false;
    }

    // Validate minimum completeness
    if (planResult.completeness < MIN_BUSINESS_PLAN_COMPLETENESS) {
      return false;
    }

    return true;
  }

  /**
   * Perform plan creation
   */
  private async performPlanCreation(
    task: Task,
    session: Awaited<ReturnType<typeof getSession>>,
    learnings: Awaited<ReturnType<typeof beforeAction>>
  ): Promise<BusinessPlanResult> {
    // Check for existing plan drafts
    const existingPlans = await session.getItems({ role: 'tool', limit: 10 });
    const existingPlan = existingPlans.filter(item => item.toolName === 'business-plan').find(item => {
      try {
        const plan = JSON.parse(item.content) as BusinessPlan;
        return plan.status === 'draft';
      } catch {
        return false;
      }
    });
    let plan: BusinessPlan;
    if (existingPlan) {
      plan = JSON.parse(existingPlan.content) as BusinessPlan;
      plan.updatedAt = new Date();
    } else {
      plan = await this.createNewPlan(task);
    }
    if (learnings.shouldApply && learnings.patterns.length > 0) {
      // Use learned patterns to improve plan quality
    }

    // Generate sections
    if (task.type === 'section-writing' && task.context.sectionType) {
      await this.writeSection(plan, task.context.sectionType as string, task);
    } else {
      await this.createAllSections(plan, task);
    }
    plan.financialProjections = await this.createFinancialProjections(task);
    plan.marketAnalysis = await this.performMarketAnalysis(task);
    plan.completeness = this.calculateCompleteness(plan);
    plan.updatedAt = new Date();
    plan.status = plan.completeness >= MIN_BUSINESS_PLAN_COMPLETENESS ? 'review' : 'draft';
    const qualityScore = this.calculateQualityScore(plan);
    const recommendations = this.generateRecommendations(plan, plan.completeness);
    return { plan, completeness: plan.completeness, recommendations, qualityScore };
  }

  /**
   * Create new plan
   */
  private async createNewPlan(task: Task): Promise<BusinessPlan> {
    return {
      id: `plan-${Date.now()}`, title: (task.context.title as string) || 'Business Plan', sections: [],
      financialProjections: { revenue: [], expenses: [], cashFlow: [], assumptions: [] },
      marketAnalysis: { targetMarket: '', marketSize: 0, competition: [], trends: [], opportunities: [] },
      completeness: 0, status: 'draft', createdAt: new Date(), updatedAt: new Date()
    };
  }

  /**
   * Create all sections
   */
  private async createAllSections(plan: BusinessPlan, task: Task): Promise<void> {
    const sectionTypes: PlanSection['type'][] = ['executive-summary', 'company-description', 'market-analysis', 'organization', 'products', 'marketing', 'financial', 'appendix'];
    for (const sectionType of sectionTypes) {
      if (!plan.sections.find(s => s.type === sectionType)) {
        await this.writeSection(plan, sectionType, task);
      }
    }
  }

  /**
   * Write plan section
   */
  private async writeSection(plan: BusinessPlan, sectionType: string, task: Task): Promise<void> {
    const sectionData = task.context.sectionData as Record<string, unknown> || {};
    const content = this.generateSectionContent(sectionType as PlanSection['type'], sectionData);
    const existingSection = plan.sections.find(s => s.type === sectionType);
    if (existingSection) {
      existingSection.content = content;
      existingSection.completed = content.length > 100;
    } else {
      plan.sections.push({
        id: `section-${Date.now()}-${sectionType}`, name: this.getSectionName(sectionType as PlanSection['type']),
        type: sectionType as PlanSection['type'], content, order: plan.sections.length, completed: content.length > 100
      });
    }
  }

  /**
   * Generate section content
   */
  private generateSectionContent(sectionType: PlanSection['type'], data: Record<string, unknown>): string {
    // Placeholder: In real system, this would use AI to generate section content
    const templates: Record<string, string> = {
      'executive-summary': 'Executive Summary\n\n[Company overview, mission, key highlights, and financial summary]',
      'company-description': 'Company Description\n\n[Company history, legal structure, location, and ownership]',
      'market-analysis': 'Market Analysis\n\n[Target market, market size, trends, and customer segments]',
      'organization': 'Organization & Management\n\n[Organizational structure, management team, and key personnel]',
      'products': 'Products & Services\n\n[Product descriptions, features, and competitive advantages]',
      'marketing': 'Marketing & Sales Strategy\n\n[Marketing approach, sales strategy, and customer acquisition]',
      'financial': 'Financial Plan\n\n[Financial projections, funding requirements, and use of funds]',
      'appendix': 'Appendix\n\n[Supporting documents, charts, and additional information]'
    };
    return templates[sectionType] || `Section: ${sectionType}\n\n[Content to be generated]`;
  }

  /**
   * Get section name
   */
  private getSectionName(sectionType: PlanSection['type']): string {
    const names: Record<string, string> = {
      'executive-summary': 'Executive Summary', 'company-description': 'Company Description',
      'market-analysis': 'Market Analysis', 'organization': 'Organization & Management',
      'products': 'Products & Services', 'marketing': 'Marketing & Sales Strategy',
      'financial': 'Financial Plan', 'appendix': 'Appendix'
    };
    return names[sectionType] || sectionType;
  }

  /**
   * Create financial projections
   */
  private async createFinancialProjections(task: Task): Promise<FinancialProjections> {
    const projectionData = task.context.projectionData as Record<string, unknown> || {};
    const baseRevenue = (projectionData.baseRevenue as number) || 100000;
    const growthRate = (projectionData.growthRate as number) || 0.1;
    const revenue: ProjectionData[] = [];
    const expenses: ProjectionData[] = [];
    const cashFlow: ProjectionData[] = [];
    for (let i = 1; i <= 4; i++) {
      const period = `Q${i} 2026`;
      const revValue = baseRevenue * Math.pow(1 + growthRate, i);
      revenue.push({ period, value: revValue, notes: `Projected revenue growth ${(growthRate * 100).toFixed(1)}%` });
      expenses.push({ period, value: revValue * 0.8, notes: 'Operating expenses' });
      cashFlow.push({ period, value: revValue * 0.2, notes: 'Net cash flow' });
    }
    return {
      revenue, expenses, cashFlow,
      assumptions: [
        `Base revenue: $${baseRevenue.toLocaleString()}`, `Growth rate: ${(growthRate * 100).toFixed(1)}%`,
        'Expense ratio: 80% of revenue', 'Market conditions remain stable'
      ]
    };
  }

  /**
   * Perform market analysis
   */
  private async performMarketAnalysis(task: Task): Promise<MarketAnalysis> {
    const marketData = task.context.marketData as Record<string, unknown> || {};
    return {
      targetMarket: (marketData.targetMarket as string) || 'General market',
      marketSize: (marketData.marketSize as number) || 1000000,
      competition: [
        { name: 'Competitor A', strengths: ['Strong brand', 'Market leader'], weaknesses: ['High prices'], marketShare: 30 },
        { name: 'Competitor B', strengths: ['Innovation', 'Customer focus'], weaknesses: ['Limited reach'], marketShare: 20 }
      ],
      trends: ['Digital transformation', 'Sustainability focus', 'Customer experience'],
      opportunities: ['Market expansion', 'New product lines', 'Partnership opportunities']
    };
  }

  /**
   * Calculate completeness
   */
  private calculateCompleteness(plan: BusinessPlan): number {
    if (plan.sections.length === 0) return 0;
    const requiredSections = 8;
    const sectionCompleteness = plan.sections.filter(s => s.completed).length / requiredSections;
    const contentCompleteness = plan.sections.reduce((sum, s) => sum + (s.content.length > 100 ? 1 : 0), 0) / plan.sections.length;
    const financialCompleteness = plan.financialProjections.revenue.length > 0 ? 1 : 0;
    const marketCompleteness = plan.marketAnalysis.targetMarket.length > 0 ? 1 : 0;
    return (sectionCompleteness * 0.4 + contentCompleteness * 0.3 + financialCompleteness * 0.2 + marketCompleteness * 0.1);
  }

  /**
   * Calculate quality score
   */
  private calculateQualityScore(plan: BusinessPlan): number {
    let score = 0.0;
    const completedSections = plan.sections.filter(s => s.completed).length;
    score += (completedSections / 8) * 0.4; // Section completeness (40%)
    if (plan.financialProjections.revenue.length >= 3) score += 0.3; // Financial projections (30%)
    else if (plan.financialProjections.revenue.length > 0) score += 0.15;
    if (plan.marketAnalysis.competition.length >= 2) score += 0.2; // Market analysis (20%)
    else if (plan.marketAnalysis.competition.length > 0) score += 0.1;
    const avgContentLength = plan.sections.reduce((sum, s) => sum + s.content.length, 0) / plan.sections.length;
    if (avgContentLength > 500) score += 0.1; // Content quality (10%)
    else if (avgContentLength > 200) score += 0.05;
    return Math.min(score, 1.0);
  }

  /**
   * Generate recommendations
   */
  private generateRecommendations(plan: BusinessPlan, completeness: number): string[] {
    const recommendations: string[] = [];
    if (completeness < MIN_BUSINESS_PLAN_COMPLETENESS) {
      recommendations.push(`Plan completeness (${(completeness * 100).toFixed(1)}%) is below minimum threshold (${(MIN_BUSINESS_PLAN_COMPLETENESS * 100).toFixed(0)}%). Complete missing sections.`);
    }
    const incompleteSections = plan.sections.filter(s => !s.completed);
    if (incompleteSections.length > 0) recommendations.push(`Complete ${incompleteSections.length} incomplete section(s): ${incompleteSections.map(s => s.name).join(', ')}`);
    if (plan.financialProjections.revenue.length < 3) recommendations.push('Add more financial projections (target: 3+ quarters)');
    if (plan.marketAnalysis.competition.length < 2) recommendations.push('Expand market analysis with more competitor information');
    return recommendations;
  }
}

