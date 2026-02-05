# AGENTS.md

**Version:** 1.0.1
**Date:** January 27, 2026

## Build Commands

| Command | Description |
|---------|-------------|
| `npm run build` | TypeScript type checking (`tsc --noEmit`) |
| `npm run test` | Run all tests with vitest (isolated) |
| `npm run test:watch` | Run tests in watch mode |
| `npm run test:coverage` | Run tests with V8 coverage report |
| `npm run lint` | Run ESLint (implied by build) |
| `npm run spellcheck` | Check markdown spelling with cspell |
| `npm run prose-lint` | Check prose quality with write-good |
| `npm run quality` | Run spellcheck + prose-lint |
| `npm run audit:full` | Full audit: check + build + test |

**Run a single test:**
```bash
npx vitest run tests/unit/agents/business-finance/business-finance-agent.test.ts
npx vitest run -t "should handle financial-analysis tasks"  # specific test
```

## Code Style Guidelines

### TypeScript Configuration
- **Target:** ES2022 | **Module:** ESNext (ES modules) | **Strict mode:** Enabled
- **Module resolution:** bundler | **Paths:** `magnolia-orchestration/*` → `../magnolia-orchestration/src/*`

### ESLint Configuration
Extends: `eslint:recommended`, `plugin:@typescript-eslint/recommended`, `plugin:security/recommended`, `prettier`

**Key rules:** `prettier/prettier`: error, `@typescript-eslint/no-unused-vars`: error (`_` prefix ignored), `@typescript-eslint/explicit-function-return-type`: warn, `@typescript-eslint/explicit-module-boundary-types`: warn, `@typescript-eslint/no-explicit-any`: warn, `@typescript-eslint/ban-ts-comment`: error, `no-console`: warn (allow `warn`, `error`), security rules: error (object injection, fs-filename, eval, timing attacks)

### Naming Conventions
- **Classes/Interfaces/Types:** PascalCase (`BusinessFinanceAgent`, `FinanceAnalysisResult`)
- **Variables/functions:** camelCase (`performFinancialAnalysis`)
- **Constants:** SCREAMING_SNAKE_CASE (`MAX_FINANCIAL_MODEL_SIZE`)
- **Files:** kebab-case (`business-finance-agent.ts`)
- **Task types:** kebab-case (`financial-analysis`, `budgeting`)

### Imports
```typescript
import { BaseAgent } from 'magnolia-orchestration/src/agents/base-agent.js';
import type { AgentResponse } from 'magnolia-orchestration/src/agents/agent.js';
import { FinancialAnalysisError } from '../../shared/errors/index.js';
import { MAX_FINANCIAL_MODEL_SIZE } from '../../config/constants.js';
```

### Formatting & Comments
- Use JSDoc comments for all public classes, interfaces, and functions (description, params, returns)
- Private methods documented with JSDoc
- No comments inside function bodies (let code speak)
- No emojis in code or documentation

### Error Handling
- Use custom error classes from `src/shared/errors/`
- Wrap async operations in try/catch
- Return `{ success: boolean; result?: T; error?: string; metadata?: object }` pattern
- Type guard errors:
```typescript
const financeError = error instanceof FinancialAnalysisError 
  ? error 
  : new FinancialAnalysisError(`Finance analysis failed: ${(error as Error).message}`, error as Error);
```

### Testing with Vitest
- Use `describe` for test suites, `it` or `test` for cases
- Mock with `vi.mock()` for dependencies
- Use `vi.fn()` for spy functions
- Test file location mirrors source: `tests/unit/agents/...` matches `src/agents/...`

### Type Safety
- Prefer explicit types over `any`
- Use `unknown` when type is uncertain
- Type cast only when necessary: `result as FinanceAnalysisResult`
- Use `Record<string, unknown>` for loosely-typed objects

### Security
- Never use `eval()` or `new Function()`
- Validate all user inputs
- Use parameterized queries for database operations
- Hash passwords with bcrypt
- Never log secrets or credentials

### Project-Specific Terms (cspell whitelist)
Magnolia, SDVOSB, NAICS, SBIR, STTR, OSDBU, SAM, UEI, GSA, GWAC, FAR, DFAR, CMMC, NIST, FISMA, FedRAMP, CUI, SaaS, PaaS, IaaS, COTS, GOTS

## File Organization

```
src/
  agents/           # Agent implementations by domain
  auth/             # Authentication & authorization
  database/         # Database layer
  document-ingestion/
  orchestration/    # Workflow & handoffs
  security/         # Encryption, masking, rate limiting
  shared/           # Shared utilities, errors, types
  tools/            # Business logic tools
  config/           # Constants
tests/
  unit/             # Unit tests
  integration/      # Integration tests
  e2e/              # End-to-end tests
  performance/      # Performance benchmarks
  security/         # Security tests
```

## Workflow Guidelines

1. **Write tests first** for new functionality
2. **Run `npm run build`** before committing
3. **Run `npm run test`** to verify changes
4. **Update documentation** when adding APIs
5. **Use proper error types** from shared/errors
6. **Follow import patterns** from existing code
7. **No emojis** in any file

## OpenCode Agent System

Located in `.opencode/agents/`:
- `documentation.md` - API docs, changelogs, link validation
- `test-agent.md` - Testing workflow, coverage, test patterns
- `database.md` - SQLite operations, migrations
- `code-review.md` - Spellcheck, TypeScript build, security
- `release.md` - Version bumping, git tagging, release commits
- `audit.md` - Environment checks, dependency verification

Validate agents: `npm run agents:validate`
