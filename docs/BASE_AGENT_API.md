# Base Agent API - Quick Reference

**Last Updated:** 2026-01-06

Quick reference for BaseAgent API from magnolia-orchestration framework.

## Import

```typescript
import { BaseAgent } from 'magnolia-orchestration/src/agents/base-agent.js';
import type { Task, AgentContext, AgentResponse } from 'magnolia-orchestration/src/agents/agent.js';
import { AgentRole } from 'magnolia-orchestration/src/agents/agent.js';
```

## BaseAgent Class

### Constructor

```typescript
class YourAgent extends BaseAgent {
  constructor() {
    super(
      role: AgentRole,           // Agent role (CODER, RESEARCHER, etc.)
      name: string,             // Agent name
      description: string,      // Agent description
      capabilities: string[],   // List of capabilities
      tools?: Tool[],           // Optional tools
      memoryConfig?: MemoryConfig, // Optional memory config
      learningConfig?: LearningConfig // Optional learning config
    );
  }
}
```

### Required Methods

```typescript
// Execute a task
async execute(task: Task, context: AgentContext): Promise<AgentResponse>;

// Check if agent can handle task
canHandle(task: Task): boolean;

// Plan task execution
async plan(task: Task, context: AgentContext): Promise<Task[]>;

// Validate task result
async validate(task: Task, result: unknown): Promise<boolean>;
```

## Memory System

### Import

```typescript
import { getSession, generateSessionId } from 'magnolia-orchestration/src/memory/session-factory.js';
```

### Usage

```typescript
// Generate session ID
const sessionId = generateSessionId('agent-type');

// Get session
const session = await getSession(sessionId);

// Add items to session
await session.addItems(key: string, items: unknown[]);

// Get items from session
const items = await session.getItems(key: string);

// Get metadata
const metadata = await session.getMetadata();
```

## Learning System

### Import

```typescript
import { beforeAction, afterAction, createAgentInfo } from 'magnolia-orchestration/src/learning/agent-hooks.js';
```

### Usage

```typescript
// Create agent info
const agentInfo = createAgentInfo(
  agentType: string,
  agentId: string,
  sessionId: string
);

// Before action
const learnings = await beforeAction(agentInfo, {
  type: string,
  description: string,
  context: string,
  metadata: Record<string, unknown>
});

// After action
await afterAction(
  agentInfo,
  action: Action,
  outcome: {
    success: boolean;
    qualityScore?: number;
    outcome: string;
  }
);
```

## Error Classes

### Import

```typescript
import { AppError } from 'magnolia-orchestration/src/errors/base.js';
```

### Extend

```typescript
export class YourError extends AppError {
  constructor(message: string, cause?: Error) {
    super(
      message,
      ErrorType.INTERNAL_ERROR,
      ErrorSeverity.MEDIUM,
      500,
      { component: 'magnolia-finance' },
      cause,
      false
    );
    this.name = 'YourError';
  }
}
```

## Types

### Task

```typescript
interface Task {
  id: string;
  type: string;
  description: string;
  context: Record<string, unknown>;
  metadata: Record<string, unknown>;
}
```

### AgentContext

```typescript
interface AgentContext {
  agentId: string;
  sessionId: string;
  taskId: string;
  // ... additional context
}
```

### AgentResponse

```typescript
interface AgentResponse {
  success: boolean;
  result?: unknown;
  error?: Error;
  metadata?: Record<string, unknown>;
}
```

## Full Documentation

For complete API documentation, see:
- [magnolia-orchestration API Reference](../magnolia-orchestration/docs/API_REFERENCE.md)
- [Integration Guide](./INTEGRATION_GUIDE.md)

