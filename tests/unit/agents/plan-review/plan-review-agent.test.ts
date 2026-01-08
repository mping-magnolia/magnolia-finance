/**
 * Unit tests for Plan Review Agent
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { PlanReviewAgent } from '../../../../src/agents/plan-review/plan-review-agent.js';
import type { Task, AgentContext } from 'magnolia-orchestration/src/agents/agent.js';
import { PlanReviewError } from '../../../../src/shared/errors/index.js';
import { BaseAgent } from 'magnolia-orchestration/src/agents/base-agent.js';
import type { BusinessPlan } from '../../../../src/agents/business-plan/business-plan-agent.js';
import type { FinanceAnalysisResult } from '../../../../src/agents/business-finance/business-finance-agent.js';

// Mock magnolia-orchestration modules
vi.mock('magnolia-orchestration/src/memory/session-factory.js', () => ({
  getSession: vi.fn(),
  generateSessionId: vi.fn(() => 'test-session-id')
}));

vi.mock('magnolia-orchestration/src/learning/agent-hooks.js', () => ({
  beforeAction: vi.fn(() => Promise.resolve({
    shouldApply: false,
    patterns: [],
    mistakes: [],
    consultedPatternIds: []
  })),
  afterAction: vi.fn(() => Promise.resolve()),
  createAgentInfo: vi.fn((type, id, sessionId) => ({
    agentType: type,
    agentId: id,
    sessionId
  }))
}));

describe('PlanReviewAgent', () => {
  let agent: PlanReviewAgent;
  let mockSession: {
    addItems: ReturnType<typeof vi.fn>;
    getItems: ReturnType<typeof vi.fn>;
  };

  beforeEach(async () => {
    agent = new PlanReviewAgent();
    
    mockSession = {
      addItems: vi.fn(() => Promise.resolve()),
      getItems: vi.fn(() => Promise.resolve([]))
    };

    const { getSession } = await import('magnolia-orchestration/src/memory/session-factory.js');
    vi.mocked(getSession).mockResolvedValue(mockSession as any);
  });

  describe('Constructor', () => {
    it('should create instance of PlanReviewAgent', () => {
      expect(agent).toBeInstanceOf(PlanReviewAgent);
      expect(agent).toBeInstanceOf(BaseAgent);
    });
  });

  describe('canHandle', () => {
    it('should handle plan-review tasks', () => {
      const task: Task = {
        id: 'task-1',
        type: 'plan-review',
        description: 'Review plan',
        context: {},
        metadata: {}
      };
      expect(agent.canHandle(task)).toBe(true);
    });

    it('should handle business-plan-review tasks', () => {
      const task: Task = {
        id: 'task-2',
        type: 'business-plan-review',
        description: 'Review business plan',
        context: {},
        metadata: {}
      };
      expect(agent.canHandle(task)).toBe(true);
    });

    it('should handle financial-plan-review tasks', () => {
      const task: Task = {
        id: 'task-3',
        type: 'financial-plan-review',
        description: 'Review financial plan',
        context: {},
        metadata: {}
      };
      expect(agent.canHandle(task)).toBe(true);
    });

    it('should handle compliance-check tasks', () => {
      const task: Task = {
        id: 'task-4',
        type: 'compliance-check',
        description: 'Check compliance',
        context: {},
        metadata: {}
      };
      expect(agent.canHandle(task)).toBe(true);
    });

    it('should handle quality-assessment tasks', () => {
      const task: Task = {
        id: 'task-5',
        type: 'quality-assessment',
        description: 'Assess quality',
        context: {},
        metadata: {}
      };
      expect(agent.canHandle(task)).toBe(true);
    });

    it('should handle review-plan tasks', () => {
      const task: Task = {
        id: 'task-6',
        type: 'review-plan',
        description: 'Review plan',
        context: {},
        metadata: {}
      };
      expect(agent.canHandle(task)).toBe(true);
    });

    it('should not handle unrelated tasks', () => {
      const task: Task = {
        id: 'task-7',
        type: 'unrelated-task',
        description: 'Unrelated task',
        context: {},
        metadata: {}
      };
      expect(agent.canHandle(task)).toBe(false);
    });
  });

  describe('plan', () => {
    it('should return task as-is', async () => {
      const task: Task = {
        id: 'task-1',
        type: 'plan-review',
        description: 'Review plan',
        context: {},
        metadata: {}
      };
      const context: AgentContext = {
        agentId: 'agent-1',
        sessionId: 'session-1',
        taskId: 'task-1'
      };
      const result = await agent.plan(task, context);
      expect(result).toEqual([task]);
    });
  });

  describe('execute - Business Plan Review', () => {
    it('should review a complete business plan', async () => {
      const plan: BusinessPlan = {
        id: 'plan-1',
        title: 'Test Business Plan',
        sections: [
          {
            id: 'section-1',
            name: 'Executive Summary',
            type: 'executive-summary',
            content: 'This is a comprehensive executive summary with sufficient content.',
            order: 0,
            completed: true
          },
          {
            id: 'section-2',
            name: 'Company Description',
            type: 'company-description',
            content: 'Company description content.',
            order: 1,
            completed: true
          },
          {
            id: 'section-3',
            name: 'Market Analysis',
            type: 'market-analysis',
            content: 'Market analysis content.',
            order: 2,
            completed: true
          },
          {
            id: 'section-4',
            name: 'Organization',
            type: 'organization',
            content: 'Organization content.',
            order: 3,
            completed: true
          },
          {
            id: 'section-5',
            name: 'Products',
            type: 'products',
            content: 'Products content.',
            order: 4,
            completed: true
          },
          {
            id: 'section-6',
            name: 'Marketing',
            type: 'marketing',
            content: 'Marketing content.',
            order: 5,
            completed: true
          },
          {
            id: 'section-7',
            name: 'Financial',
            type: 'financial',
            content: 'Financial content.',
            order: 6,
            completed: true
          },
          {
            id: 'section-8',
            name: 'Appendix',
            type: 'appendix',
            content: 'Appendix content.',
            order: 7,
            completed: true
          }
        ],
        financialProjections: {
          revenue: [
            { period: 'Q1 2026', value: 100000, notes: 'Q1 revenue' },
            { period: 'Q2 2026', value: 110000, notes: 'Q2 revenue' },
            { period: 'Q3 2026', value: 121000, notes: 'Q3 revenue' },
            { period: 'Q4 2026', value: 133100, notes: 'Q4 revenue' }
          ],
          expenses: [
            { period: 'Q1 2026', value: 80000, notes: 'Q1 expenses' },
            { period: 'Q2 2026', value: 88000, notes: 'Q2 expenses' },
            { period: 'Q3 2026', value: 96800, notes: 'Q3 expenses' },
            { period: 'Q4 2026', value: 106480, notes: 'Q4 expenses' }
          ],
          cashFlow: [
            { period: 'Q1 2026', value: 20000, notes: 'Q1 cash flow' },
            { period: 'Q2 2026', value: 22000, notes: 'Q2 cash flow' },
            { period: 'Q3 2026', value: 24200, notes: 'Q3 cash flow' },
            { period: 'Q4 2026', value: 26620, notes: 'Q4 cash flow' }
          ],
          assumptions: [
            'Base revenue: $100,000',
            'Growth rate: 10%',
            'Expense ratio: 80% of revenue'
          ]
        },
        marketAnalysis: {
          targetMarket: 'Tech startups and small businesses',
          marketSize: 5000000,
          competition: [
            { name: 'Competitor A', strengths: ['Strong brand'], weaknesses: ['High prices'], marketShare: 30 },
            { name: 'Competitor B', strengths: ['Innovation'], weaknesses: ['Limited reach'], marketShare: 20 }
          ],
          trends: ['Digital transformation', 'Cloud adoption'],
          opportunities: ['Market expansion', 'New products']
        },
        completeness: 0.95,
        status: 'review',
        createdAt: new Date(),
        updatedAt: new Date()
      };

      const task: Task = {
        id: 'task-1',
        type: 'business-plan-review',
        description: 'Review business plan',
        context: { businessPlan: plan },
        metadata: {}
      };

      const context: AgentContext = {
        agentId: 'agent-1',
        sessionId: 'session-1',
        taskId: 'task-1'
      };

      const response = await agent.execute(task, context);

      expect(response.success).toBe(true);
      expect(response.result).toBeDefined();
      
      const result = response.result as any;
      expect(result.planType).toBe('business-plan');
      expect(result.metrics).toBeDefined();
      expect(result.findings).toBeDefined();
      expect(result.strengths).toBeDefined();
      expect(result.recommendations).toBeDefined();
      expect(result.approvalStatus).toBeDefined();
      expect(result.qualityScore).toBeGreaterThanOrEqual(0);
      expect(result.qualityScore).toBeLessThanOrEqual(1);
    });

    it('should identify incomplete business plan', async () => {
      const plan: BusinessPlan = {
        id: 'plan-2',
        title: 'Incomplete Plan',
        sections: [
          {
            id: 'section-1',
            name: 'Executive Summary',
            type: 'executive-summary',
            content: 'Brief summary',
            order: 0,
            completed: true
          }
        ],
        financialProjections: {
          revenue: [],
          expenses: [],
          cashFlow: [],
          assumptions: []
        },
        marketAnalysis: {
          targetMarket: '',
          marketSize: 0,
          competition: [],
          trends: [],
          opportunities: []
        },
        completeness: 0.2,
        status: 'draft',
        createdAt: new Date(),
        updatedAt: new Date()
      };

      const task: Task = {
        id: 'task-2',
        type: 'business-plan-review',
        description: 'Review incomplete plan',
        context: { businessPlan: plan },
        metadata: {}
      };

      const context: AgentContext = {
        agentId: 'agent-1',
        sessionId: 'session-1',
        taskId: 'task-2'
      };

      const response = await agent.execute(task, context);

      expect(response.success).toBe(true);
      const result = response.result as any;
      expect(result.findings.length).toBeGreaterThan(0);
      expect(['rejected', 'needs-revision']).toContain(result.approvalStatus);
    });
  });

  describe('execute - Financial Plan Review', () => {
    it('should review a financial analysis', async () => {
      const analysis: FinanceAnalysisResult = {
        analysis: {
          id: 'analysis-1',
          type: 'ratio-analysis',
          period: 'Q1 2026',
          data: { revenue: 100000, expenses: 80000, profit: 20000 },
          insights: ['Revenue growth identified', 'Profitability improving'],
          createdAt: new Date()
        },
        budget: {
          id: 'budget-1',
          period: 'Q1 2026',
          totalRevenue: 100000,
          totalExpenses: 80000,
          categories: [
            { name: 'Revenue', budgeted: 100000, actual: 95000, variance: 5000, percentage: 5 },
            { name: 'Operating Expenses', budgeted: 48000, actual: 46400, variance: 1600, percentage: 3.3 },
            { name: 'Marketing', budgeted: 16000, actual: 17600, variance: -1600, percentage: -10 },
            { name: 'Other', budgeted: 16000, actual: 16000, variance: 0, percentage: 0 }
          ],
          variance: [],
          createdAt: new Date()
        },
        forecast: {
          id: 'forecast-1',
          period: '2026',
          forecastType: 'revenue',
          projections: [
            { period: 'Q1 2026', value: 100000, growthRate: 0.1 },
            { period: 'Q2 2026', value: 110000, growthRate: 0.1 },
            { period: 'Q3 2026', value: 121000, growthRate: 0.1 },
            { period: 'Q4 2026', value: 133100, growthRate: 0.1 }
          ],
          assumptions: ['Base growth rate: 10%', 'Market conditions stable'],
          confidence: 0.8,
          createdAt: new Date()
        },
        qualityScore: 0.85,
        recommendations: []
      };

      const task: Task = {
        id: 'task-3',
        type: 'financial-plan-review',
        description: 'Review financial analysis',
        context: { financialAnalysis: analysis },
        metadata: {}
      };

      const context: AgentContext = {
        agentId: 'agent-1',
        sessionId: 'session-1',
        taskId: 'task-3'
      };

      const response = await agent.execute(task, context);

      expect(response.success).toBe(true);
      const result = response.result as any;
      expect(result.planType).toBe('financial-plan');
      expect(result.metrics).toBeDefined();
      expect(result.qualityScore).toBeGreaterThanOrEqual(0);
      expect(result.qualityScore).toBeLessThanOrEqual(1);
    });
  });

  describe('validate', () => {
    it('should validate a valid review result', async () => {
      const task: Task = {
        id: 'task-1',
        type: 'plan-review',
        description: 'Review plan',
        context: {},
        metadata: {}
      };

      const result = {
        reviewId: 'review-1',
        planType: 'business-plan' as const,
        reviewedAt: new Date(),
        metrics: {
          completeness: 0.9,
          accuracy: 0.85,
          compliance: 1.0,
          consistency: 0.9,
          overallScore: 0.9
        },
        findings: [],
        strengths: [],
        recommendations: [],
        approvalStatus: 'approved' as const,
        qualityScore: 0.9
      };

      const isValid = await agent.validate(task, result);
      expect(isValid).toBe(true);
    });

    it('should reject invalid review result', async () => {
      const task: Task = {
        id: 'task-1',
        type: 'plan-review',
        description: 'Review plan',
        context: {},
        metadata: {}
      };

      const invalidResult = {
        reviewId: 'review-1',
        // Missing required fields
      };

      const isValid = await agent.validate(task, invalidResult);
      expect(isValid).toBe(false);
    });

    it('should reject result with invalid quality score', async () => {
      const task: Task = {
        id: 'task-1',
        type: 'plan-review',
        description: 'Review plan',
        context: {},
        metadata: {}
      };

      const invalidResult = {
        reviewId: 'review-1',
        planType: 'business-plan',
        reviewedAt: new Date(),
        metrics: {
          completeness: 0.9,
          accuracy: 0.85,
          compliance: 1.0,
          consistency: 0.9,
          overallScore: 0.9
        },
        findings: [],
        strengths: [],
        recommendations: [],
        approvalStatus: 'approved',
        qualityScore: 1.5 // Invalid: > 1.0
      };

      const isValid = await agent.validate(task, invalidResult);
      expect(isValid).toBe(false);
    });
  });

  describe('Error Handling', () => {
    it('should handle errors gracefully', async () => {
      const task: Task = {
        id: 'task-1',
        type: 'plan-review',
        description: 'Review plan',
        context: {}, // Missing required data
        metadata: {}
      };

      const context: AgentContext = {
        agentId: 'agent-1',
        sessionId: 'session-1',
        taskId: 'task-1'
      };

      // Mock getSession to throw error
      const { getSession } = await import('magnolia-orchestration/src/memory/session-factory.js');
      vi.mocked(getSession).mockRejectedValue(new Error('Session error'));

      const response = await agent.execute(task, context);

      expect(response.success).toBe(false);
      expect(response.error).toContain('Session error');
    });
  });
});

