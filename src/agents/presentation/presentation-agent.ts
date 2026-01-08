/**
 * Presentation Agent
 * 
 * Creates financial presentations, pitch decks, and visual designs
 * for funding pitches, business plans, and financial reports.
 */

import { BaseAgent } from 'magnolia-orchestration/src/agents/base-agent.js';
import type { AgentResponse } from 'magnolia-orchestration/src/agents/agent.js';
import { AgentRole } from 'magnolia-orchestration/src/agents/agent.js';
import type { FinanceTask as Task, FinanceAgentContext as AgentContext } from '../../shared/types/index.js';
import { getSession, generateSessionId } from 'magnolia-orchestration/src/memory/session-factory.js';
import { beforeAction, afterAction, createAgentInfo } from 'magnolia-orchestration/src/learning/agent-hooks.js';
import { PresentationError, SlideGenerationError } from '../../shared/errors/index.js';
import { MAX_PRESENTATION_SIZE, MIN_PRESENTATION_SLIDE_COUNT } from '../../config/constants.js';

/**
 * Presentation structure
 */
export interface Presentation {
  id: string;
  title: string;
  type: 'pitch-deck' | 'financial-report' | 'business-plan' | 'grant-proposal' | 'custom';
  slides: Slide[];
  theme: string;
  status: 'draft' | 'review' | 'final';
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Slide structure
 */
export interface Slide {
  id: string;
  title: string;
  type: 'title' | 'content' | 'chart' | 'image' | 'summary' | 'financial' | 'market' | 'team';
  content: string;
  order: number;
  visualElements?: VisualElement[];
}

/**
 * Visual element
 */
export interface VisualElement {
  type: 'chart' | 'image' | 'table' | 'diagram';
  data: Record<string, unknown>;
  position: string;
}

/**
 * Presentation result
 */
export interface PresentationResult {
  presentation: Presentation;
  slideCount: number;
  qualityScore: number;
  recommendations: string[];
}

/**
 * Presentation Agent
 * 
 * Capabilities:
 * - slide-generation: Generate individual slides
 * - presentation-creation: Create complete presentations
 * - visual-design: Design visual elements
 * - pitch-deck-creation: Create pitch decks
 */
export class PresentationAgent extends BaseAgent {
  constructor() {
    super(
      AgentRole.CODER,
      'Presentation Agent',
      'Creates financial presentations, pitch decks, and visual designs for funding pitches and business plans',
      ['slide-generation', 'presentation-creation', 'visual-design', 'pitch-deck-creation'],
      undefined,
      undefined,
      undefined
    );
  }

  /**
   * Check if this agent can handle the given task
   */
  canHandle(task: Task): boolean {
    return task.type === 'presentation' ||
           task.type === 'slide-generation' ||
           task.type === 'presentation-creation' ||
           task.type === 'visual-design' ||
           task.type === 'pitch-deck-creation';
  }

  /**
   * Plan task execution
   */
  async plan(task: Task, context: AgentContext): Promise<Task[]> {
    return [task];
  }

  /**
   * Execute presentation task
   */
  async execute(task: Task, context: AgentContext): Promise<AgentResponse> {
    const agentInfo = createAgentInfo('presentation', context.agentId || 'presentation-agent', context.sessionId);
    
    try {
      const learnings = await beforeAction(agentInfo, {
        type: 'presentation',
        description: task.description,
        context: JSON.stringify(task.context),
        metadata: task.metadata
      });

      const sessionId = generateSessionId('presentation');
      const session = await getSession(sessionId);

      const result = await this.performPresentationCreation(task, session, learnings);

      // Validate presentation size
      const presentationSize = JSON.stringify(result.presentation).length;
      if (presentationSize > MAX_PRESENTATION_SIZE) {
        throw new PresentationError(
          `Presentation size (${presentationSize}) exceeds maximum (${MAX_PRESENTATION_SIZE})`
        );
      }

      // Store presentation in memory
      const presentationItem = {
        role: 'tool' as const,
        content: JSON.stringify(result.presentation),
        timestamp: Date.now(),
        toolName: 'presentation',
        metadata: {
          presentationId: result.presentation.id,
          type: result.presentation.type,
          slideCount: result.slideCount,
          qualityScore: result.qualityScore,
          status: result.presentation.status
        }
      };
      await session.addItems([presentationItem]);

      // Track presentation creation in episodic memory
      const summaryItem = {
        role: 'assistant' as const,
        content: JSON.stringify({
          taskId: task.id,
          presentationId: result.presentation.id,
          slideCount: result.slideCount,
          qualityScore: result.qualityScore,
          createdAt: result.presentation.createdAt
        }),
        timestamp: Date.now(),
        metadata: {
          presentationType: 'presentation-creation',
          taskId: task.id
        }
      };
      await session.addItems([summaryItem]);

      await afterAction(agentInfo, {
        type: 'presentation',
        description: task.description,
        context: JSON.stringify(task.context),
        metadata: task.metadata
      }, {
        success: true,
        qualityScore: result.qualityScore,
        outcome: `Presentation created with ${result.slideCount} slides`
      });

      return {
        success: true,
        result,
        metadata: {
          presentationId: result.presentation.id,
          slideCount: result.slideCount,
          qualityScore: result.qualityScore
        }
      };
    } catch (error) {
      const presentationError = error instanceof PresentationError || error instanceof SlideGenerationError
        ? error 
        : new PresentationError(`Presentation creation failed: ${(error as Error).message}`, error as Error);
      
      return {
        success: false,
        error: presentationError.message,
        metadata: {
          taskId: task.id,
          errorType: 'presentation-error'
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

    const presentationResult = result as PresentationResult;
    
    // Validate result structure
    if (!presentationResult.presentation) {
      return false;
    }

    const presentation = presentationResult.presentation;
    
    // Validate presentation has required fields
    if (!presentation.id || !presentation.title || !presentation.slides) {
      return false;
    }

    // Validate slide count
    if (presentation.slides.length < MIN_PRESENTATION_SLIDE_COUNT) {
      return false;
    }

    // Validate quality score
    if (typeof presentationResult.qualityScore !== 'number' || 
        presentationResult.qualityScore < 0 || 
        presentationResult.qualityScore > 1) {
      return false;
    }

    // Validate presentation size
    const presentationSize = JSON.stringify(presentation).length;
    if (presentationSize > MAX_PRESENTATION_SIZE) {
      return false;
    }

    return true;
  }

  /**
   * Perform presentation creation
   */
  private async performPresentationCreation(
    task: Task,
    session: Awaited<ReturnType<typeof getSession>>,
    learnings: Awaited<ReturnType<typeof beforeAction>>
  ): Promise<PresentationResult> {
    // Check for existing presentation drafts
    const existingPresentations = await session.getItems({ role: 'tool', limit: 10 });
    const existingPresentation = existingPresentations
      .filter(item => item.toolName === 'presentation')
      .find(item => {
        try {
          const pres = JSON.parse(item.content) as Presentation;
          return pres.status === 'draft';
        } catch {
          return false;
        }
      });

    let presentation: Presentation;

    if (existingPresentation) {
      // Continue with existing draft
      presentation = JSON.parse(existingPresentation.content) as Presentation;
      presentation.updatedAt = new Date();
    } else {
      // Create new presentation
      presentation = await this.createNewPresentation(task);
    }

    // Apply learnings if available
    if (learnings.shouldApply && learnings.patterns.length > 0) {
      // Use learned patterns to improve presentation quality
    }

    // Generate slides
    if (task.type === 'slide-generation' && task.context.slideType) {
      await this.generateSlide(presentation, task.context.slideType as string, task);
    } else {
      // Create all slides
      await this.createAllSlides(presentation, task);
    }

    // Update presentation
    presentation.updatedAt = new Date();
    presentation.status = presentation.slides.length >= MIN_PRESENTATION_SLIDE_COUNT ? 'review' : 'draft';

    // Calculate quality score
    const qualityScore = this.calculateQualityScore(presentation);

    // Generate recommendations
    const recommendations = this.generateRecommendations(presentation, presentation.slides.length);

    return {
      presentation,
      slideCount: presentation.slides.length,
      qualityScore,
      recommendations
    };
  }

  /**
   * Create new presentation
   */
  private async createNewPresentation(task: Task): Promise<Presentation> {
    return {
      id: `presentation-${Date.now()}`,
      title: (task.context.title as string) || 'Presentation',
      type: (task.context.presentationType as Presentation['type']) || 'pitch-deck',
      slides: [],
      theme: (task.context.theme as string) || 'default',
      status: 'draft',
      createdAt: new Date(),
      updatedAt: new Date()
    };
  }

  /**
   * Create all slides
   */
  private async createAllSlides(presentation: Presentation, task: Task): Promise<void> {
    const slideTypes: Slide['type'][] = ['title', 'content', 'content', 'financial', 'market', 'content', 'summary'];
    for (let i = 0; i < Math.max(slideTypes.length, MIN_PRESENTATION_SLIDE_COUNT); i++) {
      const slideType = slideTypes[i] || 'content';
      await this.generateSlide(presentation, slideType, task);
    }
  }

  /**
   * Generate slide
   */
  private async generateSlide(presentation: Presentation, slideType: string, task: Task): Promise<void> {
    const slideData = task.context.slideData as Record<string, unknown> || {};
    const content = this.generateSlideContent(slideType as Slide['type'], slideData, presentation.type);
    
    const slide: Slide = {
      id: `slide-${Date.now()}-${slideType}`,
      title: this.getSlideTitle(slideType as Slide['type']),
      type: slideType as Slide['type'],
      content,
      order: presentation.slides.length,
      visualElements: slideType === 'chart' || slideType === 'financial' ? [{
        type: 'chart',
        data: { type: 'bar', labels: ['Q1', 'Q2', 'Q3', 'Q4'], values: [100, 120, 140, 160] },
        position: 'center'
      }] : undefined
    };

    presentation.slides.push(slide);
  }

  /**
   * Generate slide content
   */
  private generateSlideContent(slideType: Slide['type'], data: Record<string, unknown>, presentationType: Presentation['type']): string {
    // Placeholder: In real system, this would use AI to generate slide content
    const templates: Record<string, string> = {
      'title': `Title Slide\n\n${data.title || 'Presentation Title'}\n${data.subtitle || 'Subtitle'}`,
      'content': `Content Slide\n\n${data.content || 'Slide content goes here'}`,
      'chart': `Chart Slide\n\nVisual data representation`,
      'image': `Image Slide\n\nVisual content`,
      'summary': `Summary Slide\n\nKey points and takeaways`,
      'financial': `Financial Slide\n\nFinancial data and projections`,
      'market': `Market Analysis Slide\n\nMarket trends and opportunities`,
      'team': `Team Slide\n\nTeam members and expertise`
    };
    return templates[slideType] || `Slide: ${slideType}\n\nContent to be generated`;
  }

  /**
   * Get slide title
   */
  private getSlideTitle(slideType: Slide['type']): string {
    const titles: Record<string, string> = {
      'title': 'Title', 'content': 'Content', 'chart': 'Chart', 'image': 'Image',
      'summary': 'Summary', 'financial': 'Financial', 'market': 'Market Analysis', 'team': 'Team'
    };
    return titles[slideType] || slideType;
  }

  /**
   * Calculate quality score
   */
  private calculateQualityScore(presentation: Presentation): number {
    let score = 0.0;
    
    // Slide count (40%)
    if (presentation.slides.length >= MIN_PRESENTATION_SLIDE_COUNT) score += 0.4;
    else if (presentation.slides.length >= MIN_PRESENTATION_SLIDE_COUNT - 2) score += 0.2;
    
    // Slide variety (30%)
    const uniqueTypes = new Set(presentation.slides.map(s => s.type)).size;
    if (uniqueTypes >= 5) score += 0.3;
    else if (uniqueTypes >= 3) score += 0.15;
    
    // Content quality (20%)
    const avgContentLength = presentation.slides.reduce((sum, s) => sum + s.content.length, 0) / presentation.slides.length;
    if (avgContentLength > 200) score += 0.2;
    else if (avgContentLength > 100) score += 0.1;
    
    // Visual elements (10%)
    const slidesWithVisuals = presentation.slides.filter(s => s.visualElements && s.visualElements.length > 0).length;
    if (slidesWithVisuals >= 2) score += 0.1;
    else if (slidesWithVisuals > 0) score += 0.05;
    
    return Math.min(score, 1.0);
  }

  /**
   * Generate recommendations
   */
  private generateRecommendations(presentation: Presentation, slideCount: number): string[] {
    const recommendations: string[] = [];
    
    if (slideCount < MIN_PRESENTATION_SLIDE_COUNT) {
      recommendations.push(`Add ${MIN_PRESENTATION_SLIDE_COUNT - slideCount} more slide(s) to meet minimum requirement`);
    }
    
    const uniqueTypes = new Set(presentation.slides.map(s => s.type)).size;
    if (uniqueTypes < 4) {
      recommendations.push('Add more slide variety (charts, images, financial data)');
    }
    
    const slidesWithVisuals = presentation.slides.filter(s => s.visualElements && s.visualElements.length > 0).length;
    if (slidesWithVisuals === 0) {
      recommendations.push('Add visual elements (charts, images) to enhance presentation');
    }
    
    return recommendations;
  }
}

