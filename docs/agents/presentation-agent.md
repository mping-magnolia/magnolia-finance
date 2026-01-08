# Presentation Agent

## Overview

The Presentation Agent creates financial presentations, pitch decks, and visual designs for funding pitches, business plans, and financial reports. It generates slides with content, charts, images, and other visual elements.

## Capabilities

- **slide-generation**: Generate individual slides with content and visuals
- **presentation-creation**: Create complete presentations from start to finish
- **visual-design**: Design visual elements (charts, images, tables, diagrams)
- **pitch-deck-creation**: Create pitch decks for funding presentations

## Agent Details

- **Role**: `AgentRole.CODER`
- **Name**: Presentation Agent
- **Description**: Creates financial presentations, pitch decks, and visual designs for funding pitches and business plans

## Task Types Handled

- `presentation` - General presentation creation
- `slide-generation` - Generate individual slides
- `presentation-creation` - Create complete presentations
- `visual-design` - Design visual elements
- `pitch-deck-creation` - Create pitch decks

## Memory Usage

### Long-term Memory
- **Presentation Templates**: Stores reusable presentation templates
- **Presentations**: Stores completed and draft presentations as tool role items
- **Slide Templates**: Stores slide templates for different presentation types

### Episodic Memory
- **Presentation History**: Tracks presentation creation with slide counts and quality scores
- **Pattern Recognition**: Stores patterns from successful presentations
- **Learning Data**: Records insights and recommendations

## Tools

- **Slide Generator**: Generates slides with content and visuals
- **Template Manager**: Manages presentation templates
- **Visual Designer**: Creates charts, images, tables, and diagrams

## Configuration Constants

- `MAX_PRESENTATION_SIZE`: Maximum presentation file size (10,000,000 bytes = 10MB)
- `MIN_PRESENTATION_SLIDE_COUNT`: Minimum slides for a complete presentation (8 slides)

## Presentation Types

The agent supports the following presentation types:

- **pitch-deck**: Pitch decks for funding presentations
- **financial-report**: Financial reports and analysis
- **business-plan**: Business plan presentations
- **grant-proposal**: Grant proposal presentations
- **custom**: Custom presentation types

## Slide Types

The agent generates the following slide types:

- **title**: Title slide with presentation title and subtitle
- **content**: Content slides with text and information
- **chart**: Chart slides with data visualizations
- **image**: Image slides with visual content
- **summary**: Summary slides with key points
- **financial**: Financial slides with financial data
- **market**: Market analysis slides
- **team**: Team slides with team members

## Workflow

1. **Check Existing Drafts**: Look for existing presentation drafts in memory
2. **Create or Update Presentation**: Create new presentation or continue with existing draft
3. **Generate Slides**: Create all required slides or specific slide
4. **Add Visual Elements**: Add charts, images, and other visual elements
5. **Calculate Quality**: Assess presentation quality score
6. **Generate Recommendations**: Provide improvement suggestions
7. **Store Results**: Save presentation and metadata to memory

## Quality Metrics

The agent calculates quality scores based on:
- **Slide Count** (40%): Number of slides (minimum 8)
- **Slide Variety** (30%): Variety of slide types
- **Content Quality** (20%): Average content length and quality
- **Visual Elements** (10%): Presence of charts, images, and visuals

## Handoffs

- **None**: This is the final output agent (no handoffs)

## Error Handling

All errors are wrapped in appropriate error types:
- `PresentationError`: For presentation creation failures
- `SlideGenerationError`: For slide generation failures

## Example Usage

```typescript
// Presentation Creation
const presentationTask: Task = {
  id: 'task-1',
  type: 'presentation',
  description: 'Create pitch deck',
  context: {
    title: 'Startup Pitch Deck',
    presentationType: 'pitch-deck',
    theme: 'modern'
  },
  metadata: {}
};

// Slide Generation
const slideTask: Task = {
  id: 'task-2',
  type: 'slide-generation',
  description: 'Generate financial slide',
  context: {
    slideType: 'financial',
    slideData: {
      title: 'Financial Projections',
      content: 'Revenue and expense projections'
    }
  },
  metadata: {}
};

// Pitch Deck Creation
const pitchDeckTask: Task = {
  id: 'task-3',
  type: 'pitch-deck-creation',
  description: 'Create pitch deck for funding',
  context: {
    title: 'Funding Pitch Deck',
    presentationType: 'pitch-deck'
  },
  metadata: {}
};

const agent = new PresentationAgent();
const response = await agent.execute(presentationTask, context);

if (response.success) {
  const result = response.result as PresentationResult;
  console.log(`Presentation created: ${result.presentation.id}`);
  console.log(`Slide count: ${result.slideCount}`);
  console.log(`Quality score: ${result.qualityScore.toFixed(2)}`);
  console.log(`Recommendations: ${result.recommendations.join(', ')}`);
}
```

## Visual Elements

The agent supports the following visual elements:

- **Charts**: Bar charts, line charts, pie charts, etc.
- **Images**: Visual images and graphics
- **Tables**: Data tables
- **Diagrams**: Flowcharts, process diagrams, etc.

## Recommendations

The agent generates recommendations for:
- Presentations below minimum slide count
- Lack of slide variety
- Missing visual elements
- Low content quality

## Status Management

Presentations have the following statuses:

- **draft**: Presentation has fewer than 8 slides (needs more work)
- **review**: Presentation has 8+ slides (ready for review)
- **final**: Presentation is finalized (manual status update)

