/**
 * Plan Review Agent
 * 
 * Expert agent for reviewing financial and business plans.
 * Provides comprehensive analysis, validation, and recommendations
 * for business plans and financial documents.
 */

import { BaseAgent } from 'magnolia-orchestration/src/agents/base-agent.js';
import type { AgentResponse } from 'magnolia-orchestration/src/agents/agent.js';
import { AgentRole } from 'magnolia-orchestration/src/agents/agent.js';
import type { FinanceTask as Task, FinanceAgentContext as AgentContext } from '../../shared/types/index.js';
import { getSession, generateSessionId } from 'magnolia-orchestration/src/memory/session-factory.js';
import { beforeAction, afterAction, createAgentInfo } from 'magnolia-orchestration/src/learning/agent-hooks.js';
import { PlanReviewError } from '../../shared/errors/index.js';
import { MIN_BUSINESS_PLAN_COMPLETENESS, MIN_PROPOSAL_QUALITY_SCORE } from '../../config/constants.js';
import type { BusinessPlan, BusinessPlanResult } from '../business-plan/business-plan-agent.js';
import type { FinanceAnalysisResult } from '../business-finance/business-finance-agent.js';

/**
 * Review finding severity
 */
export type FindingSeverity = 'critical' | 'high' | 'medium' | 'low' | 'info';

/**
 * Review finding
 */
export interface ReviewFinding {
  id: string;
  category: string;
  severity: FindingSeverity;
  title: string;
  description: string;
  location?: string;
  recommendation: string;
  evidence?: string[];
}

/**
 * Review metrics
 */
export interface ReviewMetrics {
  completeness: number;
  accuracy: number;
  compliance: number;
  consistency: number;
  overallScore: number;
}

/**
 * Plan review result
 */
export interface PlanReviewResult {
  reviewId: string;
  planType: 'business-plan' | 'financial-plan' | 'combined';
  reviewedAt: Date;
  metrics: ReviewMetrics;
  findings: ReviewFinding[];
  strengths: string[];
  recommendations: string[];
  approvalStatus: 'approved' | 'needs-revision' | 'rejected';
  qualityScore: number;
}

/**
 * Business plan review details
 */
export interface BusinessPlanReviewDetails {
  plan: BusinessPlan;
  sectionCompleteness: Record<string, number>;
  financialProjectionsValid: boolean;
  marketAnalysisValid: boolean;
  complianceIssues: string[];
}

/**
 * Financial plan review details
 */
export interface FinancialPlanReviewDetails {
  analysis: FinanceAnalysisResult;
  dataQuality: number;
  calculationAccuracy: number;
  assumptionValidity: number;
  consistencyIssues: string[];
}

/**
 * Plan Review Agent
 * 
 * Capabilities:
 * - plan-review: Comprehensive review of business and financial plans
 * - business-plan-review: Review business plans for completeness and quality
 * - financial-plan-review: Review financial plans for accuracy and consistency
 * - compliance-check: Check plans for compliance with standards
 * - quality-assessment: Assess overall plan quality and readiness
 */
export class PlanReviewAgent extends BaseAgent {
  constructor() {
    super(
      AgentRole.REVIEWER,
      'Plan Review Agent',
      'Expert agent for reviewing financial and business plans. Provides comprehensive analysis, validation, and recommendations.',
      ['plan-review', 'business-plan-review', 'financial-plan-review', 'compliance-check', 'quality-assessment'],
      undefined,
      undefined,
      undefined
    );
  }

  /**
   * Check if this agent can handle the given task
   */
  canHandle(task: Task): boolean {
    return task.type === 'plan-review' ||
           task.type === 'business-plan-review' ||
           task.type === 'financial-plan-review' ||
           task.type === 'compliance-check' ||
           task.type === 'quality-assessment' ||
           task.type === 'review-plan';
  }

  /**
   * Plan task execution
   */
  async plan(task: Task, context: AgentContext): Promise<Task[]> {
    return [task];
  }

  /**
   * Execute plan review task
   */
  async execute(task: Task, context: AgentContext): Promise<AgentResponse> {
    const agentInfo = createAgentInfo('plan-review', context.agentId || 'plan-review-agent', context.sessionId);
    
    try {
      const learnings = await beforeAction(agentInfo, {
        type: 'plan-review',
        description: task.description,
        context: JSON.stringify(task.context),
        metadata: task.metadata
      });

      const sessionId = generateSessionId('plan-review');
      const session = await getSession(sessionId);

      const result = await this.performReview(task, session, learnings);

      // Store review in memory
      const reviewItem = {
        role: 'tool' as const,
        content: JSON.stringify(result),
        timestamp: Date.now(),
        toolName: 'plan-review',
        metadata: {
          reviewId: result.reviewId,
          planType: result.planType,
          qualityScore: result.qualityScore,
          approvalStatus: result.approvalStatus
        }
      };
      await session.addItems([reviewItem]);

      // Track review in episodic memory
      const summaryItem = {
        role: 'assistant' as const,
        content: JSON.stringify({
          taskId: task.id,
          reviewId: result.reviewId,
          qualityScore: result.qualityScore,
          approvalStatus: result.approvalStatus,
          reviewedAt: result.reviewedAt
        }),
        timestamp: Date.now(),
        metadata: {
          reviewType: 'plan-review',
          taskId: task.id
        }
      };
      await session.addItems([summaryItem]);

      await afterAction(agentInfo, {
        type: 'plan-review',
        description: task.description,
        context: JSON.stringify(task.context),
        metadata: task.metadata
      }, {
        success: true,
        qualityScore: result.qualityScore,
        outcome: `Plan review completed with quality score ${result.qualityScore.toFixed(2)} - Status: ${result.approvalStatus}`
      });

      return {
        success: true,
        result,
        metadata: {
          reviewId: result.reviewId,
          qualityScore: result.qualityScore,
          approvalStatus: result.approvalStatus
        }
      };
    } catch (error) {
      const reviewError = error instanceof PlanReviewError
        ? error 
        : new PlanReviewError(`Plan review failed: ${(error as Error).message}`, error as Error);
      
      return {
        success: false,
        error: reviewError.message,
        metadata: {
          taskId: task.id,
          errorType: 'plan-review-error'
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

    const reviewResult = result as PlanReviewResult;
    
    // Validate result structure
    if (!reviewResult.reviewId || !reviewResult.metrics || !reviewResult.findings) {
      return false;
    }

    // Validate quality score
    if (typeof reviewResult.qualityScore !== 'number' || 
        reviewResult.qualityScore < 0 || 
        reviewResult.qualityScore > 1) {
      return false;
    }

    // Validate metrics
    const metrics = reviewResult.metrics;
    if (typeof metrics.overallScore !== 'number' || 
        metrics.overallScore < 0 || 
        metrics.overallScore > 1) {
      return false;
    }

    return true;
  }

  /**
   * Perform plan review based on task type
   */
  private async performReview(
    task: Task,
    session: Awaited<ReturnType<typeof getSession>>,
    learnings: Awaited<ReturnType<typeof beforeAction>>
  ): Promise<PlanReviewResult> {
    // Check for recent reviews
    const cachedItems = await session.getItems({ role: 'tool', limit: 10 });
    const planId = task.context.planId as string || task.context.analysisId as string;
    if (planId) {
      for (const item of cachedItems) {
        if (item.toolName === 'plan-review' && item.metadata?.planId === planId) {
          const cachedReview = JSON.parse(item.content) as PlanReviewResult;
          // Return cached review if less than 1 hour old
          if (Date.now() - new Date(cachedReview.reviewedAt).getTime() < 3600000) {
            return cachedReview;
          }
        }
      }
    }

    if (learnings.shouldApply && learnings.patterns.length > 0) {
      // Use learned patterns to improve review quality
    }

    let result: PlanReviewResult;

    // Determine review type
    if (task.type === 'business-plan-review' || task.context.businessPlan) {
      result = await this.reviewBusinessPlan(task);
    } else if (task.type === 'financial-plan-review' || task.context.financialAnalysis) {
      result = await this.reviewFinancialPlan(task);
    } else {
      // Combined review
      result = await this.reviewCombined(task);
    }

    return result;
  }

  /**
   * Review business plan
   */
  private async reviewBusinessPlan(task: Task): Promise<PlanReviewResult> {
    const planData = task.context.businessPlan as BusinessPlan | BusinessPlanResult;
    const plan = 'plan' in planData ? planData.plan : planData;

    const findings: ReviewFinding[] = [];
    const strengths: string[] = [];
    const recommendations: string[] = [];

    // Review completeness
    const completeness = this.assessCompleteness(plan, findings, strengths);
    
    // Review financial projections
    const financialValid = this.reviewFinancialProjections(plan, findings, recommendations);
    
    // Review market analysis
    const marketValid = this.reviewMarketAnalysis(plan, findings, recommendations);
    
    // Review section quality
    this.reviewSectionQuality(plan, findings, strengths, recommendations);
    
    // Review compliance
    const complianceIssues = this.checkCompliance(plan, findings);

    // Calculate metrics
    const metrics: ReviewMetrics = {
      completeness,
      accuracy: this.calculateAccuracy(plan, findings),
      compliance: complianceIssues.length === 0 ? 1.0 : Math.max(0, 1.0 - complianceIssues.length * 0.1),
      consistency: this.checkConsistency(plan, findings),
      overallScore: 0
    };
    metrics.overallScore = (metrics.completeness * 0.3 + metrics.accuracy * 0.3 + 
                           metrics.compliance * 0.2 + metrics.consistency * 0.2);

    // Determine approval status
    const qualityScore = metrics.overallScore;
    let approvalStatus: 'approved' | 'needs-revision' | 'rejected';
    if (qualityScore >= 0.85 && completeness >= MIN_BUSINESS_PLAN_COMPLETENESS && 
        financialValid && marketValid && complianceIssues.length === 0) {
      approvalStatus = 'approved';
    } else if (qualityScore >= 0.60) {
      approvalStatus = 'needs-revision';
    } else {
      approvalStatus = 'rejected';
    }

    // Generate summary recommendations
    if (qualityScore < 0.75) {
      recommendations.push('Overall quality score is below optimal. Address critical findings before submission.');
    }
    if (completeness < MIN_BUSINESS_PLAN_COMPLETENESS) {
      recommendations.push(`Plan completeness (${(completeness * 100).toFixed(1)}%) is below minimum threshold. Complete missing sections.`);
    }

    return {
      reviewId: `review-${Date.now()}`,
      planType: 'business-plan',
      reviewedAt: new Date(),
      metrics,
      findings,
      strengths,
      recommendations,
      approvalStatus,
      qualityScore
    };
  }

  /**
   * Review financial plan
   */
  private async reviewFinancialPlan(task: Task): Promise<PlanReviewResult> {
    const analysis = task.context.financialAnalysis as FinanceAnalysisResult;

    const findings: ReviewFinding[] = [];
    const strengths: string[] = [];
    const recommendations: string[] = [];

    // Review data quality
    const dataQuality = this.assessDataQuality(analysis, findings, strengths);
    
    // Review calculations
    const calculationAccuracy = this.reviewCalculations(analysis, findings, recommendations);
    
    // Review assumptions
    const assumptionValidity = this.reviewAssumptions(analysis, findings, recommendations);
    
    // Review consistency
    const consistency = this.checkFinancialConsistency(analysis, findings);

    // Calculate metrics
    const metrics: ReviewMetrics = {
      completeness: dataQuality,
      accuracy: calculationAccuracy,
      compliance: assumptionValidity,
      consistency,
      overallScore: 0
    };
    metrics.overallScore = (metrics.completeness * 0.25 + metrics.accuracy * 0.35 + 
                           metrics.compliance * 0.25 + metrics.consistency * 0.15);

    // Determine approval status
    const qualityScore = metrics.overallScore;
    let approvalStatus: 'approved' | 'needs-revision' | 'rejected';
    if (qualityScore >= 0.80 && calculationAccuracy >= 0.85 && assumptionValidity >= 0.75) {
      approvalStatus = 'approved';
    } else if (qualityScore >= 0.60) {
      approvalStatus = 'needs-revision';
    } else {
      approvalStatus = 'rejected';
    }

    // Generate summary recommendations
    if (qualityScore < MIN_PROPOSAL_QUALITY_SCORE) {
      recommendations.push(`Financial plan quality score (${(qualityScore * 100).toFixed(1)}%) is below minimum threshold. Review calculations and assumptions.`);
    }

    return {
      reviewId: `review-${Date.now()}`,
      planType: 'financial-plan',
      reviewedAt: new Date(),
      metrics,
      findings,
      strengths,
      recommendations,
      approvalStatus,
      qualityScore
    };
  }

  /**
   * Review combined (business + financial) plan
   */
  private async reviewCombined(task: Task): Promise<PlanReviewResult> {
    const businessPlan = task.context.businessPlan as BusinessPlan | BusinessPlanResult | undefined;
    const financialAnalysis = task.context.financialAnalysis as FinanceAnalysisResult | undefined;

    if (!businessPlan && !financialAnalysis) {
      throw new PlanReviewError('No plan data provided for review');
    }

    const findings: ReviewFinding[] = [];
    const strengths: string[] = [];
    const recommendations: string[] = [];

    let businessMetrics: ReviewMetrics | undefined;
    let financialMetrics: ReviewMetrics | undefined;

    if (businessPlan) {
      const plan = 'plan' in businessPlan ? businessPlan.plan : businessPlan;
      const completeness = this.assessCompleteness(plan, findings, strengths);
      const accuracy = this.calculateAccuracy(plan, findings);
      const compliance = this.checkCompliance(plan, findings).length === 0 ? 1.0 : 0.7;
      const consistency = this.checkConsistency(plan, findings);
      businessMetrics = {
        completeness,
        accuracy,
        compliance,
        consistency,
        overallScore: (completeness * 0.3 + accuracy * 0.3 + compliance * 0.2 + consistency * 0.2)
      };
    }

    if (financialAnalysis) {
      const dataQuality = this.assessDataQuality(financialAnalysis, findings, strengths);
      const calculationAccuracy = this.reviewCalculations(financialAnalysis, findings, recommendations);
      const assumptionValidity = this.reviewAssumptions(financialAnalysis, findings, recommendations);
      const consistency = this.checkFinancialConsistency(financialAnalysis, findings);
      financialMetrics = {
        completeness: dataQuality,
        accuracy: calculationAccuracy,
        compliance: assumptionValidity,
        consistency,
        overallScore: (dataQuality * 0.25 + calculationAccuracy * 0.35 + assumptionValidity * 0.25 + consistency * 0.15)
      };
    }

    // Combine metrics
    const metrics: ReviewMetrics = {
      completeness: businessMetrics ? (businessMetrics.completeness + (financialMetrics?.completeness || 0)) / (financialMetrics ? 2 : 1) : (financialMetrics?.completeness || 0),
      accuracy: businessMetrics ? (businessMetrics.accuracy + (financialMetrics?.accuracy || 0)) / (financialMetrics ? 2 : 1) : (financialMetrics?.accuracy || 0),
      compliance: businessMetrics ? (businessMetrics.compliance + (financialMetrics?.compliance || 0)) / (financialMetrics ? 2 : 1) : (financialMetrics?.compliance || 0),
      consistency: businessMetrics ? (businessMetrics.consistency + (financialMetrics?.consistency || 0)) / (financialMetrics ? 2 : 1) : (financialMetrics?.consistency || 0),
      overallScore: 0
    };
    metrics.overallScore = (metrics.completeness * 0.3 + metrics.accuracy * 0.3 + 
                           metrics.compliance * 0.2 + metrics.consistency * 0.2);

    // Determine approval status
    const qualityScore = metrics.overallScore;
    let approvalStatus: 'approved' | 'needs-revision' | 'rejected';
    if (qualityScore >= 0.80) {
      approvalStatus = 'approved';
    } else if (qualityScore >= 0.60) {
      approvalStatus = 'needs-revision';
    } else {
      approvalStatus = 'rejected';
    }

    return {
      reviewId: `review-${Date.now()}`,
      planType: 'combined',
      reviewedAt: new Date(),
      metrics,
      findings,
      strengths,
      recommendations,
      approvalStatus,
      qualityScore
    };
  }

  /**
   * Assess plan completeness
   */
  private assessCompleteness(plan: BusinessPlan, findings: ReviewFinding[], strengths: string[]): number {
    const requiredSections = 8;
    const completedSections = plan.sections.filter(s => s.completed).length;
    const completeness = completedSections / requiredSections;

    if (completeness >= MIN_BUSINESS_PLAN_COMPLETENESS) {
      strengths.push(`All required sections (${completedSections}/${requiredSections}) are complete`);
    } else {
      findings.push({
        id: `finding-${Date.now()}-completeness`,
        category: 'completeness',
        severity: completeness < 0.5 ? 'critical' : 'high',
        title: 'Incomplete Plan Sections',
        description: `Only ${completedSections} of ${requiredSections} required sections are complete`,
        recommendation: `Complete the ${requiredSections - completedSections} missing sections to meet minimum completeness threshold`
      });
    }

    return Math.min(completeness, 1.0);
  }

  /**
   * Review financial projections
   */
  private reviewFinancialProjections(plan: BusinessPlan, findings: ReviewFinding[], recommendations: string[]): boolean {
    const projections = plan.financialProjections;
    let isValid = true;

    if (projections.revenue.length === 0) {
      findings.push({
        id: `finding-${Date.now()}-revenue`,
        category: 'financial',
        severity: 'critical',
        title: 'Missing Revenue Projections',
        description: 'No revenue projections found in financial plan',
        recommendation: 'Add revenue projections for at least 3-4 quarters'
      });
      isValid = false;
    } else if (projections.revenue.length < 3) {
      findings.push({
        id: `finding-${Date.now()}-revenue-length`,
        category: 'financial',
        severity: 'medium',
        title: 'Insufficient Revenue Projections',
        description: `Only ${projections.revenue.length} revenue projection(s) provided`,
        recommendation: 'Add more revenue projections (recommended: 4+ quarters)'
      });
    } else {
      // Validate projection values
      for (const rev of projections.revenue) {
        if (rev.value <= 0) {
          findings.push({
            id: `finding-${Date.now()}-revenue-value`,
            category: 'financial',
            severity: 'high',
            title: 'Invalid Revenue Value',
            description: `Revenue projection for ${rev.period} has invalid value: ${rev.value}`,
            location: `Financial Projections - Revenue - ${rev.period}`,
            recommendation: 'Review and correct revenue projection values'
          });
          isValid = false;
        }
      }
    }

    if (projections.assumptions.length === 0) {
      findings.push({
        id: `finding-${Date.now()}-assumptions`,
        category: 'financial',
        severity: 'medium',
        title: 'Missing Financial Assumptions',
        description: 'No assumptions documented for financial projections',
        recommendation: 'Document key assumptions underlying the financial projections'
      });
    }

    return isValid;
  }

  /**
   * Review market analysis
   */
  private reviewMarketAnalysis(plan: BusinessPlan, findings: ReviewFinding[], recommendations: string[]): boolean {
    const analysis = plan.marketAnalysis;
    let isValid = true;

    if (!analysis.targetMarket || analysis.targetMarket.length < 10) {
      findings.push({
        id: `finding-${Date.now()}-target-market`,
        category: 'market',
        severity: 'high',
        title: 'Insufficient Target Market Definition',
        description: 'Target market description is missing or too brief',
        recommendation: 'Provide detailed target market description with customer segments'
      });
      isValid = false;
    }

    if (analysis.competition.length < 2) {
      findings.push({
        id: `finding-${Date.now()}-competition`,
        category: 'market',
        severity: 'medium',
        title: 'Limited Competition Analysis',
        description: `Only ${analysis.competition.length} competitor(s) analyzed`,
        recommendation: 'Analyze at least 2-3 key competitors with strengths and weaknesses'
      });
    }

    if (analysis.marketSize <= 0) {
      findings.push({
        id: `finding-${Date.now()}-market-size`,
        category: 'market',
        severity: 'medium',
        title: 'Market Size Not Specified',
        description: 'Market size value is missing or invalid',
        recommendation: 'Provide market size estimate with supporting data'
      });
    }

    return isValid;
  }

  /**
   * Review section quality
   */
  private reviewSectionQuality(
    plan: BusinessPlan, 
    findings: ReviewFinding[], 
    strengths: string[], 
    recommendations: string[]
  ): void {
    for (const section of plan.sections) {
      if (section.completed) {
        if (section.content.length < 100) {
          findings.push({
            id: `finding-${Date.now()}-${section.id}`,
            category: 'content',
            severity: 'medium',
            title: `Insufficient Content in ${section.name}`,
            description: `Section content is too brief (${section.content.length} characters)`,
            location: section.name,
            recommendation: `Expand ${section.name} with more detailed content (target: 500+ characters)`
          });
        } else if (section.content.length > 500) {
          strengths.push(`${section.name} has comprehensive content (${section.content.length} characters)`);
        }
      }
    }
  }

  /**
   * Check compliance
   */
  private checkCompliance(plan: BusinessPlan, findings: ReviewFinding[]): string[] {
    const issues: string[] = [];

    // Check for required sections
    const requiredSectionTypes = ['executive-summary', 'financial', 'market-analysis'];
    for (const requiredType of requiredSectionTypes) {
      const section = plan.sections.find(s => s.type === requiredType);
      if (!section || !section.completed) {
        issues.push(`Missing required section: ${requiredType}`);
        findings.push({
          id: `finding-${Date.now()}-${requiredType}`,
          category: 'compliance',
          severity: 'critical',
          title: `Missing Required Section: ${requiredType}`,
          description: `Required section '${requiredType}' is missing or incomplete`,
          recommendation: `Add and complete the ${requiredType} section`
        });
      }
    }

    // Check plan size
    const planSize = JSON.stringify(plan).length;
    if (planSize > 1_000_000) {
      issues.push('Plan size exceeds recommended limits');
      findings.push({
        id: `finding-${Date.now()}-size`,
        category: 'compliance',
        severity: 'medium',
        title: 'Plan Size Exceeds Limits',
        description: `Plan size (${planSize} bytes) exceeds recommended maximum`,
        recommendation: 'Consider splitting large sections or removing unnecessary content'
      });
    }

    return issues;
  }

  /**
   * Calculate accuracy score
   */
  private calculateAccuracy(plan: BusinessPlan, findings: ReviewFinding[]): number {
    let score = 1.0;

    // Check for inconsistencies in financial data
    const projections = plan.financialProjections;
    if (projections.revenue.length > 0 && projections.expenses.length > 0) {
      // Check if revenue and expenses are aligned by period
      const revenuePeriods = new Set(projections.revenue.map(r => r.period));
      const expensePeriods = new Set(projections.expenses.map(e => e.period));
      if (revenuePeriods.size !== expensePeriods.size) {
        score -= 0.2;
        findings.push({
          id: `finding-${Date.now()}-alignment`,
          category: 'accuracy',
          severity: 'medium',
          title: 'Financial Period Mismatch',
          description: 'Revenue and expense projections do not align by period',
          recommendation: 'Ensure revenue and expense projections use matching periods'
        });
      }
    }

    // Check for logical consistency
    for (const section of plan.sections) {
      if (section.type === 'financial' && section.completed) {
        // Basic validation - in real system, would do deeper analysis
        if (section.content.length > 0) {
          score = Math.min(score + 0.1, 1.0);
        }
      }
    }

    return Math.max(0, Math.min(1.0, score));
  }

  /**
   * Check consistency
   */
  private checkConsistency(plan: BusinessPlan, findings: ReviewFinding[]): number {
    let score = 1.0;

    // Check section ordering
    const sections = plan.sections.sort((a, b) => a.order - b.order);
    const expectedOrder = ['executive-summary', 'company-description', 'market-analysis', 
                          'organization', 'products', 'marketing', 'financial', 'appendix'];
    for (let i = 0; i < Math.min(sections.length, expectedOrder.length); i++) {
      if (sections[i].type !== expectedOrder[i]) {
        score -= 0.1;
      }
    }

    // Check date consistency
    if (plan.createdAt && plan.updatedAt) {
      if (plan.updatedAt < plan.createdAt) {
        score -= 0.2;
        findings.push({
          id: `finding-${Date.now()}-dates`,
          category: 'consistency',
          severity: 'low',
          title: 'Date Inconsistency',
          description: 'Updated date is before created date',
          recommendation: 'Review and correct plan dates'
        });
      }
    }

    return Math.max(0, Math.min(1.0, score));
  }

  /**
   * Assess data quality for financial analysis
   */
  private assessDataQuality(analysis: FinanceAnalysisResult, findings: ReviewFinding[], strengths: string[]): number {
    let score = 0.5; // Base score

    if (analysis.analysis) score += 0.2;
    if (analysis.budget) score += 0.15;
    if (analysis.forecast) score += 0.1;
    if (analysis.model) score += 0.05;

    if (score >= 0.8) {
      strengths.push('Comprehensive financial analysis with multiple components');
    } else if (score < 0.6) {
      findings.push({
        id: `finding-${Date.now()}-data-quality`,
        category: 'data-quality',
        severity: 'high',
        title: 'Insufficient Financial Data',
        description: 'Financial analysis lacks sufficient data components',
        recommendation: 'Include more financial analysis components (budget, forecast, model)'
      });
    }

    return Math.min(1.0, score);
  }

  /**
   * Review calculations
   */
  private reviewCalculations(analysis: FinanceAnalysisResult, findings: ReviewFinding[], recommendations: string[]): number {
    let score = 1.0;

    // Check budget calculations
    if (analysis.budget) {
      const totalCalculated = analysis.budget.categories.reduce((sum, cat) => sum + cat.budgeted, 0);
      const totalExpenses = analysis.budget.totalExpenses;
      const variance = Math.abs(totalCalculated - totalExpenses);
      if (variance > totalExpenses * 0.05) { // 5% tolerance
        score -= 0.2;
        findings.push({
          id: `finding-${Date.now()}-budget-calc`,
          category: 'accuracy',
          severity: 'high',
          title: 'Budget Calculation Mismatch',
          description: `Category totals (${totalCalculated}) do not match total expenses (${totalExpenses})`,
          recommendation: 'Review and correct budget calculations'
        });
      }
    }

    // Check cash flow calculations
    if (analysis.cashFlow) {
      const calculatedNet = analysis.cashFlow.operatingCashFlow + 
                           analysis.cashFlow.investingCashFlow + 
                           analysis.cashFlow.financingCashFlow;
      const reportedNet = analysis.cashFlow.netCashFlow;
      if (Math.abs(calculatedNet - reportedNet) > 0.01) {
        score -= 0.15;
        findings.push({
          id: `finding-${Date.now()}-cashflow-calc`,
          category: 'accuracy',
          severity: 'high',
          title: 'Cash Flow Calculation Error',
          description: `Calculated net cash flow (${calculatedNet}) does not match reported value (${reportedNet})`,
          recommendation: 'Review cash flow calculations for accuracy'
        });
      }
    }

    return Math.max(0, Math.min(1.0, score));
  }

  /**
   * Review assumptions
   */
  private reviewAssumptions(analysis: FinanceAnalysisResult, findings: ReviewFinding[], recommendations: string[]): number {
    let score = 1.0;

    if (analysis.forecast) {
      if (analysis.forecast.assumptions.length === 0) {
        score -= 0.3;
        findings.push({
          id: `finding-${Date.now()}-forecast-assumptions`,
          category: 'assumptions',
          severity: 'medium',
          title: 'Missing Forecast Assumptions',
          description: 'No assumptions documented for financial forecast',
          recommendation: 'Document key assumptions underlying the forecast'
        });
      } else if (analysis.forecast.assumptions.length < 3) {
        score -= 0.1;
        recommendations.push('Consider documenting more forecast assumptions for transparency');
      }

      if (analysis.forecast.confidence < 0.7) {
        score -= 0.2;
        findings.push({
          id: `finding-${Date.now()}-forecast-confidence`,
          category: 'assumptions',
          severity: 'medium',
          title: 'Low Forecast Confidence',
          description: `Forecast confidence (${(analysis.forecast.confidence * 100).toFixed(1)}%) is below recommended threshold`,
          recommendation: 'Review assumptions and market conditions to improve forecast confidence'
        });
      }
    }

    if (analysis.model && analysis.model.assumptions && Object.keys(analysis.model.assumptions).length === 0) {
      score -= 0.2;
      findings.push({
        id: `finding-${Date.now()}-model-assumptions`,
        category: 'assumptions',
        severity: 'medium',
        title: 'Missing Model Assumptions',
        description: 'Financial model lacks documented assumptions',
        recommendation: 'Document key assumptions used in the financial model'
      });
    }

    return Math.max(0, Math.min(1.0, score));
  }

  /**
   * Check financial consistency
   */
  private checkFinancialConsistency(analysis: FinanceAnalysisResult, findings: ReviewFinding[]): number {
    let score = 1.0;

    // Check if quality score aligns with analysis components
    if (analysis.qualityScore < 0.5 && (analysis.analysis || analysis.budget || analysis.forecast)) {
      score -= 0.1;
      findings.push({
        id: `finding-${Date.now()}-quality-score`,
        category: 'consistency',
        severity: 'low',
        title: 'Quality Score Inconsistency',
        description: 'Quality score seems low given the analysis components present',
        recommendation: 'Review quality score calculation or improve analysis components'
      });
    }

    return Math.max(0, Math.min(1.0, score));
  }
}

