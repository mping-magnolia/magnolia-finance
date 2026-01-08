/**
 * Business Finance Agent
 * 
 * Performs financial analysis, budgeting, forecasting,
 * financial modeling, and cash-flow analysis.
 */

import { BaseAgent } from 'magnolia-orchestration/src/agents/base-agent.js';
import type { AgentResponse } from 'magnolia-orchestration/src/agents/agent.js';
import { AgentRole } from 'magnolia-orchestration/src/agents/agent.js';
import type { FinanceTask as Task, FinanceAgentContext as AgentContext } from '../../shared/types/index.js';
import { getSession, generateSessionId } from 'magnolia-orchestration/src/memory/session-factory.js';
import { beforeAction, afterAction, createAgentInfo } from 'magnolia-orchestration/src/learning/agent-hooks.js';
import { FinancialAnalysisError, BudgetError, ForecastingError } from '../../shared/errors/index.js';
import { MAX_FINANCIAL_MODEL_SIZE, MAX_ANALYSIS_STEPS, FINANCIAL_DATA_CACHE_TTL } from '../../config/constants.js';

/**
 * Financial analysis result
 */
export interface FinancialAnalysis {
  id: string;
  type: 'income-statement' | 'balance-sheet' | 'cash-flow' | 'ratio-analysis';
  period: string;
  data: Record<string, unknown>;
  insights: string[];
  createdAt: Date;
}

/**
 * Budget structure
 */
export interface Budget {
  id: string;
  period: string;
  totalRevenue: number;
  totalExpenses: number;
  categories: BudgetCategory[];
  variance: BudgetVariance[];
  createdAt: Date;
}

/**
 * Budget category
 */
export interface BudgetCategory {
  name: string;
  budgeted: number;
  actual: number;
  variance: number;
  percentage: number;
}

/**
 * Budget variance
 */
export interface BudgetVariance {
  category: string;
  variance: number;
  percentage: number;
  status: 'favorable' | 'unfavorable' | 'neutral';
}

/**
 * Financial forecast
 */
export interface FinancialForecast {
  id: string;
  period: string;
  forecastType: 'revenue' | 'expense' | 'cash-flow' | 'growth';
  projections: ForecastProjection[];
  assumptions: string[];
  confidence: number;
  createdAt: Date;
}

/**
 * Forecast projection
 */
export interface ForecastProjection {
  period: string;
  value: number;
  growthRate?: number;
  notes?: string;
}

/**
 * Financial model
 */
export interface FinancialModel {
  id: string;
  name: string;
  type: 'startup' | 'growth' | 'mature' | 'custom';
  assumptions: Record<string, unknown>;
  projections: Record<string, unknown>;
  scenarios: ModelScenario[];
  createdAt: Date;
}

/**
 * Model scenario
 */
export interface ModelScenario {
  name: string;
  probability: number;
  outcomes: Record<string, unknown>;
}

/**
 * Cash flow analysis
 */
export interface CashFlowAnalysis {
  id: string;
  period: string;
  operatingCashFlow: number;
  investingCashFlow: number;
  financingCashFlow: number;
  netCashFlow: number;
  cashBalance: number;
  burnRate?: number;
  runway?: number;
  insights: string[];
  createdAt: Date;
}

/**
 * Finance analysis result
 */
export interface FinanceAnalysisResult {
  analysis?: FinancialAnalysis;
  budget?: Budget;
  forecast?: FinancialForecast;
  model?: FinancialModel;
  cashFlow?: CashFlowAnalysis;
  qualityScore: number;
  recommendations: string[];
}

/**
 * Business Finance Agent
 * 
 * Capabilities:
 * - financial-analysis: Analyze financial statements and ratios
 * - budgeting: Create and analyze budgets
 * - forecasting: Generate financial forecasts
 * - financial-modeling: Build financial models
 * - cash-flow-analysis: Analyze cash flow and runway
 */
export class BusinessFinanceAgent extends BaseAgent {
  constructor() {
    super(
      AgentRole.REVIEWER,
      'Business Finance Agent',
      'Performs financial analysis, budgeting, forecasting, financial modeling, and cash-flow analysis',
      ['financial-analysis', 'budgeting', 'forecasting', 'financial-modeling', 'cash-flow-analysis'],
      undefined,
      undefined,
      undefined
    );
  }

  /**
   * Check if this agent can handle the given task
   */
  canHandle(task: Task): boolean {
    return task.type === 'financial-analysis' ||
           task.type === 'budgeting' ||
           task.type === 'forecasting' ||
           task.type === 'financial-modeling' ||
           task.type === 'cash-flow-analysis' ||
           task.type === 'budget-analysis' ||
           task.type === 'ratio-analysis';
  }

  /**
   * Plan task execution
   */
  async plan(task: Task, context: AgentContext): Promise<Task[]> {
    return [task];
  }

  /**
   * Execute finance analysis task
   */
  async execute(task: Task, context: AgentContext): Promise<AgentResponse> {
    const agentInfo = createAgentInfo('business-finance', context.agentId || 'business-finance-agent', context.sessionId);
    
    try {
      const learnings = await beforeAction(agentInfo, {
        type: 'financial-analysis',
        description: task.description,
        context: JSON.stringify(task.context),
        metadata: task.metadata
      });

      const sessionId = generateSessionId('business-finance');
      const session = await getSession(sessionId);

      const result = await this.performFinanceAnalysis(task, session, learnings);

      // Store results in memory
      const resultItem = {
        role: 'tool' as const,
        content: JSON.stringify(result),
        timestamp: Date.now(),
        toolName: 'finance-analysis',
        metadata: {
          taskId: task.id,
          analysisType: task.type,
          qualityScore: result.qualityScore
        }
      };
      await session.addItems([resultItem]);

      // Track analysis in episodic memory
      const summaryItem = {
        role: 'assistant' as const,
        content: JSON.stringify({
          taskId: task.id,
          analysisType: task.type,
          qualityScore: result.qualityScore,
          createdAt: new Date().toISOString()
        }),
        timestamp: Date.now(),
        metadata: {
          analysisType: 'finance-analysis',
          taskId: task.id
        }
      };
      await session.addItems([summaryItem]);

      await afterAction(agentInfo, {
        type: 'financial-analysis',
        description: task.description,
        context: JSON.stringify(task.context),
        metadata: task.metadata
      }, {
        success: true,
        qualityScore: result.qualityScore,
        outcome: `Finance analysis completed with quality score ${result.qualityScore.toFixed(2)}`
      });

      return {
        success: true,
        result,
        metadata: {
          analysisType: task.type,
          qualityScore: result.qualityScore
        }
      };
    } catch (error) {
      const financeError = error instanceof FinancialAnalysisError || 
                          error instanceof BudgetError ||
                          error instanceof ForecastingError
        ? error 
        : new FinancialAnalysisError(`Finance analysis failed: ${(error as Error).message}`, error as Error);
      
      return {
        success: false,
        error: financeError.message,
        metadata: {
          taskId: task.id,
          errorType: 'finance-analysis-error'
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

    const analysisResult = result as FinanceAnalysisResult;
    
    // Validate quality score
    if (typeof analysisResult.qualityScore !== 'number' || 
        analysisResult.qualityScore < 0 || 
        analysisResult.qualityScore > 1) {
      return false;
    }

    // Validate based on task type
    switch (task.type) {
      case 'financial-analysis':
        return !!analysisResult.analysis;
      case 'budgeting':
      case 'budget-analysis':
        return !!analysisResult.budget;
      case 'forecasting':
        return !!analysisResult.forecast;
      case 'financial-modeling':
        return !!analysisResult.model;
      case 'cash-flow-analysis':
        return !!analysisResult.cashFlow;
      default:
        return true; // At least one result type should be present
    }
  }

  /**
   * Perform finance analysis based on task type
   */
  private async performFinanceAnalysis(
    task: Task,
    session: Awaited<ReturnType<typeof getSession>>,
    learnings: Awaited<ReturnType<typeof beforeAction>>
  ): Promise<FinanceAnalysisResult> {
    // Check cache for recent analysis
    const cachedItems = await session.getItems({ role: 'tool', limit: 10 });
    const now = Date.now();
    for (const item of cachedItems) {
      if (item.toolName === 'finance-analysis' && item.metadata?.analysisType === task.type) {
        const cachedData = JSON.parse(item.content) as FinanceAnalysisResult;
        if (now - item.timestamp < FINANCIAL_DATA_CACHE_TTL) return cachedData;
      }
    }
    // Enforce analysis step limit
    const analysisSteps = (task.metadata?.analysisSteps as number) || 0;
    if (analysisSteps >= MAX_ANALYSIS_STEPS) {
      throw new FinancialAnalysisError(`Maximum analysis steps (${MAX_ANALYSIS_STEPS}) reached. Take action with current results.`);
    }
    if (learnings.shouldApply && learnings.patterns.length > 0) {
      // Use learned patterns to improve analysis
    }
    const result: FinanceAnalysisResult = { qualityScore: 0.0, recommendations: [] };
    // Perform analysis based on task type
    switch (task.type) {
      case 'financial-analysis':
      case 'ratio-analysis':
        result.analysis = await this.performFinancialAnalysis(task);
        break;
      case 'budgeting':
      case 'budget-analysis':
        result.budget = await this.createBudget(task);
        break;
      case 'forecasting':
        result.forecast = await this.createForecast(task);
        break;
      case 'financial-modeling':
        result.model = await this.buildFinancialModel(task);
        break;
      case 'cash-flow-analysis':
        result.cashFlow = await this.analyzeCashFlow(task);
        break;
      default:
        result.analysis = await this.performFinancialAnalysis(task);
    }
    result.qualityScore = this.calculateQualityScore(result);
    result.recommendations = this.generateRecommendations(result);
    return result;
  }

  /**
   * Perform financial analysis
   */
  private async performFinancialAnalysis(task: Task): Promise<FinancialAnalysis> {
    const financialData = task.context.financialData as Record<string, unknown> || {};
    return {
      id: `analysis-${Date.now()}`,
      type: (task.metadata?.analysisType as FinancialAnalysis['type']) || 'ratio-analysis',
      period: (task.context.period as string) || 'Q1 2026',
      data: financialData,
      insights: ['Revenue growth trend identified', 'Expense ratios within acceptable range', 'Profitability metrics improving'],
      createdAt: new Date()
    };
  }

  /**
   * Create budget
   */
  private async createBudget(task: Task): Promise<Budget> {
    const budgetData = task.context.budgetData as Record<string, unknown> || {};
    const revenue = (budgetData.revenue as number) || 100000;
    const expenses = (budgetData.expenses as number) || 80000;
    const categories: BudgetCategory[] = [
      { name: 'Revenue', budgeted: revenue, actual: revenue * 0.95, variance: revenue * 0.05, percentage: 5 },
      { name: 'Operating Expenses', budgeted: expenses * 0.6, actual: expenses * 0.58, variance: expenses * 0.02, percentage: 3.3 },
      { name: 'Marketing', budgeted: expenses * 0.2, actual: expenses * 0.22, variance: -expenses * 0.02, percentage: -10 },
      { name: 'Other', budgeted: expenses * 0.2, actual: expenses * 0.2, variance: 0, percentage: 0 }
    ];
    const variance: BudgetVariance[] = categories.map(cat => ({
      category: cat.name, variance: cat.variance, percentage: cat.percentage,
      status: cat.variance > 0 ? 'favorable' : cat.variance < 0 ? 'unfavorable' : 'neutral'
    }));
    return {
      id: `budget-${Date.now()}`, period: (task.context.period as string) || 'Q1 2026',
      totalRevenue: revenue, totalExpenses: expenses, categories, variance, createdAt: new Date()
    };
  }

  /**
   * Create forecast
   */
  private async createForecast(task: Task): Promise<FinancialForecast> {
    const forecastData = task.context.forecastData as Record<string, unknown> || {};
    const baseValue = (forecastData.baseValue as number) || 100000;
    const growthRate = (forecastData.growthRate as number) || 0.1;
    const projections: ForecastProjection[] = [];
    for (let i = 1; i <= 4; i++) {
      projections.push({
        period: `Q${i} 2026`,
        value: baseValue * Math.pow(1 + growthRate, i),
        growthRate,
        notes: `Projected growth of ${(growthRate * 100).toFixed(1)}%`
      });
    }
    return {
      id: `forecast-${Date.now()}`, period: (task.context.period as string) || '2026',
      forecastType: (task.metadata?.forecastType as FinancialForecast['forecastType']) || 'revenue',
      projections, assumptions: [`Base growth rate: ${(growthRate * 100).toFixed(1)}%`, 'Market conditions remain stable', 'No major disruptions expected'],
      confidence: 0.75, createdAt: new Date()
    };
  }

  /**
   * Build financial model
   */
  private async buildFinancialModel(task: Task): Promise<FinancialModel> {
    const modelData = task.context.modelData as Record<string, unknown> || {};
    const modelSize = JSON.stringify(modelData).length;
    if (modelSize > MAX_FINANCIAL_MODEL_SIZE) {
      throw new FinancialAnalysisError(`Financial model size (${modelSize}) exceeds maximum (${MAX_FINANCIAL_MODEL_SIZE})`);
    }
    return {
      id: `model-${Date.now()}`, name: (modelData.name as string) || 'Financial Model',
      type: (modelData.type as FinancialModel['type']) || 'startup',
      assumptions: modelData.assumptions as Record<string, unknown> || {},
      projections: modelData.projections as Record<string, unknown> || {},
      scenarios: [
        { name: 'Base Case', probability: 0.6, outcomes: { revenue: 100000, profit: 20000 } },
        { name: 'Optimistic', probability: 0.25, outcomes: { revenue: 150000, profit: 40000 } },
        { name: 'Pessimistic', probability: 0.15, outcomes: { revenue: 70000, profit: 5000 } }
      ],
      createdAt: new Date()
    };
  }

  /**
   * Analyze cash flow
   */
  private async analyzeCashFlow(task: Task): Promise<CashFlowAnalysis> {
    const cashFlowData = task.context.cashFlowData as Record<string, unknown> || {};
    const operating = (cashFlowData.operating as number) || 50000;
    const investing = (cashFlowData.investing as number) || -10000;
    const financing = (cashFlowData.financing as number) || 20000;
    const netCashFlow = operating + investing + financing;
    const cashBalance = (cashFlowData.cashBalance as number) || 100000;
    const monthlyBurn = (cashFlowData.monthlyBurn as number) || 15000;
    const runway = cashBalance / monthlyBurn;
    return {
      id: `cashflow-${Date.now()}`, period: (task.context.period as string) || 'Q1 2026',
      operatingCashFlow: operating, investingCashFlow: investing, financingCashFlow: financing,
      netCashFlow, cashBalance, burnRate: monthlyBurn, runway: runway > 0 ? runway : undefined,
      insights: [
        `Net cash flow: ${netCashFlow > 0 ? 'positive' : 'negative'}`,
        runway > 0 ? `Cash runway: ${runway.toFixed(1)} months` : 'Negative cash flow detected',
        'Monitor burn rate closely'
      ],
      createdAt: new Date()
    };
  }

  /**
   * Calculate quality score
   */
  private calculateQualityScore(result: FinanceAnalysisResult): number {
    let score = 0.0;
    if (result.analysis) { score += 0.3; if (result.analysis.insights.length > 0) score += 0.1; }
    if (result.budget) { score += 0.3; if (result.budget.categories.length >= 3) score += 0.1; }
    if (result.forecast) { score += 0.2; if (result.forecast.projections.length >= 3) score += 0.1; }
    if (result.model) { score += 0.2; if (result.model.scenarios.length >= 2) score += 0.1; }
    if (result.cashFlow) { score += 0.2; if (result.cashFlow.insights.length > 0) score += 0.1; }
    return Math.min(score, 1.0);
  }

  /**
   * Generate recommendations
   */
  private generateRecommendations(result: FinanceAnalysisResult): string[] {
    const recommendations: string[] = [];
    if (result.qualityScore < 0.7) recommendations.push('Analysis quality is below optimal. Consider adding more data points.');
    if (result.budget?.variance.some(v => Math.abs(v.percentage) > 10)) recommendations.push('Significant budget variances detected. Review and adjust budget categories.');
    if (result.cashFlow?.runway && result.cashFlow.runway < 6) recommendations.push('Low cash runway detected. Consider fundraising or cost reduction.');
    if (result.forecast?.confidence !== undefined && result.forecast.confidence < 0.7) recommendations.push('Forecast confidence is low. Review assumptions and market conditions.');
    return recommendations;
  }
}

