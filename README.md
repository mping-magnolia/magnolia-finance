# Magnolia Finance - Orchestration Agents Project

Specialized finance orchestration agents built on top of the **magnolia-orchestration** framework. This project extends the existing AI harness, memory systems, and learning capabilities to create specialized agents for Grant Research, Grant Writing, Business Finance, Business Plans, Funding Opportunities, and Financial Presentations.

## Current Status

| Component | Status | Notes |
|-----------|--------|-------|
| **Codebase (Phase 1-3)** | COMPLETE | 269 tests passing, 6 agents implemented |
| **Funding Research** | 75% Complete | Phases 1-4 done, 5-6 pending |
| **SAM.gov Registration** | SUBMITTED | Awaiting IRS validation |
| **Marketing Materials** | COMPLETE | PDFs, PPTXs, Website ready |

**Status Files:** See `docs/project-status/MASTER_PROJECT_STATUS.md` for details.

## Project Overview

This project provides a scalable platform for automated finance operations through specialized orchestration agents that work together to research funding opportunities, draft grant proposals, create business plans, analyze financial data, and generate financial presentations.

## Specialized Agents

- **Grant Research Agent**: Finding and evaluating funding opportunities, eligibility evaluation, deadline tracking
- **Grant Writing Agent**: Drafting grant proposals, writing narratives, compiling application materials
- **Business Finance Agent**: Financial analysis, budgeting, forecasting, financial modeling, cash-flow analysis
- **Business Plan Agent**: Comprehensive business plan creation with financial projections and market analysis
- **Funding Agent**: Research and analysis of various funding sources (grants, loans, equity, etc.)
- **Presentation Agent**: Financial presentations and pitch deck creation
- **Plan Review Agent**: Expert review of financial and business plans with comprehensive analysis, validation, and recommendations

## Architecture

This project **extends** the **magnolia-orchestration** framework, leveraging:

### Foundation (magnolia-orchestration)
- **AI Harness Framework**: Agent spawning, FSM, BaseAgent classes
- **Memory Systems**: Cognitive, episodic, long-term, working memory
- **Learning System**: Pattern recognition, auto-reflection, quality tracking
- **Agent Coordination**: NATS messaging, task marketplace
- **RAG Integration**: Hybrid search, automatic context injection
- **Observability**: Telemetry, monitoring, dashboard

### Finance Extensions
- **Specialized Agents**: Grant Research, Grant Writing, Business Finance, Business Plan, Funding, Presentation agents
- **Finance Integrations**: Grant databases, financial data sources, funding platforms
- **Finance Workflows**: Grant application, business plan creation, financial analysis
- **API Extensions**: Finance-specific endpoints

## Project Structure

```
Magnolia-Finance/
├── src/
│   ├── agents/              # Agent implementations
│   │   ├── grant-research/
│   │   ├── grant-writing/
│   │   ├── business-finance/
│   │   ├── business-plan/
│   │   ├── funding/
│   │   ├── presentation/
│   │   └── plan-review/
│   ├── shared/              # Shared utilities and models
│   │   ├── errors/
│   │   ├── models/
│   │   ├── types/
│   │   └── utils/
│   ├── config/              # Configuration files
│   ├── tools/               # Finance-specific tools
│   └── index.ts
├── tests/                   # Test suites
│   ├── unit/
│   ├── integration/
│   ├── e2e/
│   └── utils/
└── docs/                    # Documentation
```

## Getting Started

### Prerequisites

- **Node.js 18+** (matching magnolia-orchestration)
- **magnolia-orchestration** framework (`../magnolia-orchestration`)
- **TypeScript 5.9+**
- **AI Provider API Key** (Claude, OpenAI, or Gemini)

### Installation

```bash
# Navigate to project directory
cd Magnolia-Finance

# Install dependencies
npm install

# Link to magnolia-orchestration
cd ../magnolia-orchestration && npm link
cd ../Magnolia-Finance && npm link magnolia-orchestration

# Verify installation
npm test
```

### Configuration

1. Ensure magnolia-orchestration is linked (see [Integration Guide](./docs/INTEGRATION_GUIDE.md))
2. Configure TypeScript paths in `tsconfig.json`
3. Set up test environment

## Documentation

- [Project Plan](./PROJECT_PLAN.md) - Comprehensive development plan
- [Integration Guide](./docs/INTEGRATION_GUIDE.md) - magnolia-orchestration integration
- [Base Agent API](./docs/BASE_AGENT_API.md) - Quick API reference
- [Agent Prompt](./AGENT_PROMPT.md) - Executive agent execution guide
- [Master Status](./docs/project-status/MASTER_PROJECT_STATUS.md) - Current project status
- [Pending Tasks](./docs/project-status/PENDING_TASKS.md) - Outstanding work items
- [Company Data](./docs/COMPANY_MASTER_DATA.md) - Authoritative company information

## Development

### Running Tests

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm run test:coverage
```

### Building

```bash
# Type check (no emit)
npm run build
```

### Creating a New Agent

1. Create agent directory in `src/agents/`
2. Extend `BaseAgent` from magnolia-orchestration:
   ```typescript
   import { BaseAgent } from 'magnolia-orchestration/src/agents/base-agent.js';
   
   export class YourAgent extends BaseAgent {
     // Inherits RAG, memory, learning, coordination
   }
   ```
3. Implement finance-specific methods
4. Add tests and documentation

## Testing

```bash
# Run all tests
npm test

# Run unit tests only
npm test -- tests/unit

# Run integration tests only
npm test -- tests/integration
```

## Success Criteria

Phase 1 (Foundation) is complete when:
-  npm link verified and working
-  Error hierarchy created (7 error files, all extend AppError)
-  Configuration constants created (20+ constants, tested)
-  Test infrastructure set up (utilities, mocks, integration tests)
-  Integration tests passing (BaseAgent, Memory, Learning, Errors)
-  TypeScript compilation passing
-  All tests passing (35+ tests)
-  Documentation complete

## Links

- [magnolia-orchestration](../magnolia-orchestration/) - Foundation framework
- [Magnolia-Marketing](../Magnolia-Marketing/) - Reference implementation
- [Project Plan](./PROJECT_PLAN.md) - Complete development plan
- [Agent Prompt](./AGENT_PROMPT.md) - Executive agent guide

## License

UNLICENSED

