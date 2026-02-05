# ADR-001: TypeScript as Primary Language

## Status

Accepted

## Context

Magnolia-Finance is a financial management platform requiring high reliability, type safety, and maintainability. The choice of programming language impacts developer productivity, code quality, and long-term maintenance.

## Decision

Use TypeScript as the primary programming language for all backend services, tools, and utilities.

## Consequences

### Positive

- **Type Safety**: Compile-time type checking catches errors before runtime, critical for financial calculations
- **IDE Support**: Excellent tooling with autocomplete and refactoring support
- **Code Documentation**: Types serve as inline documentation
- **JavaScript Ecosystem**: Access to vast npm ecosystem
- **Gradual Adoption**: Can incrementally add typing to JavaScript code
- **Enhanced Maintainability**: Explicit types make code easier to understand

### Negative

- **Build Step Required**: Compilation adds complexity to development workflow
- **Learning Curve**: Team must be familiar with TypeScript
- **Configuration Overhead**: Requires proper tsconfig setup
- **Dependency on TypeScript Version**: New language features require updates

### Mitigations

- Use strict mode for maximum type safety
- Implement comprehensive CI/CD pipeline for build validation
- Maintain consistent TypeScript version across team
- Regular dependency updates

## Implementation

- TypeScript 5.9.3 configured in package.json
- Strict mode enabled in tsconfig.json
- All new code must be written in TypeScript
- Existing JavaScript code migrated incrementally

## Links

- [TypeScript Official Documentation](https://www.typescriptlang.org/)
- [Financial Software Type Safety Study](https://dl.acm.org/doi/10.1145/3387904)

---

# ADR-002: SQLite with better-sqlite3 for Database

## Status

Accepted

## Context

Magnolia-Finance requires a reliable, performant database for financial data storage. The database choice impacts data integrity, query performance, and operational complexity.

## Decision

Use SQLite with the better-sqlite3 driver as the primary database.

## Consequences

### Positive

- **ACID Compliance**: Essential for financial transactions
- **Zero Configuration**: No database server required
- **Performance**: Synchronous driver provides excellent performance
- **Portability**: Single file database, easy backup/restore
- **Cost**: No licensing or infrastructure costs
- **SQLite in Production**: Battle-tested by major companies (Google, Apple, Microsoft)
- **TypeScript Support**: Excellent type definitions available

### Negative

- **Single-User Writes**: SQLite locks the database during writes
- **Limited Concurrency**: Not suitable for high-concurrency scenarios
- **Scaling**: Vertical scaling only, no horizontal scaling
- **No Network Protocol**: Requires local file access

### Mitigations

- Use connection pooling with write serialization
- Implement application-level caching for read-heavy operations
- Plan for database sharding if needed
- Use WAL mode for better concurrent read performance

## Implementation

```typescript
import Database from 'better-sqlite3';
import { migrate } from './migrations';

// Configure for performance
const db = new Database('magnolia-finance.db');
db.pragma('journal_mode = WAL');
db.pragma('synchronous = NORMAL');
db.pragma('cache_size = 64000');
db.pragma('foreign_keys = ON');

// Use prepared statements for security
const stmt = db.prepare('SELECT * FROM accounts WHERE id = ?');
```

## Links

- [SQLite Production Deployment](https://www.sqlite.org/production.html)
- [better-sqlite3 Documentation](https://github.com/JoshuaWise/better-sqlite3)

---

# ADR-003: Decimal.js for Financial Calculations

## Status

Accepted

## Context

Floating-point arithmetic (IEEE 754) can produce rounding errors in financial calculations. Accurate monetary calculations are critical for a financial platform.

## Decision

Use Decimal.js for all monetary calculations and storage.

## Consequences

### Positive

- **Exact Decimal Arithmetic**: No floating-point rounding errors
- **Configurable Precision**: Set decimal places as needed
- **Financial Industry Standard**: Used by major financial systems
- **Comprehensive Mathematical Operations**: Supports all required operations

### Negative

- **Performance Overhead**: Slower than native floating-point
- **Memory Usage**: Higher memory footprint than native numbers
- **Learning Curve**: Different API than native Math operations

### Mitigations

- Cache frequently used decimal values
- Use appropriate precision (4 decimal places for accounting)
- Implement validation at input boundaries

## Implementation

```typescript
import { Decimal } from 'decimal.js';

// Configure precision
Decimal.set({ precision: 20, rounding: Decimal.ROUND_HALF_UP });

// Financial calculation example
function calculateNetIncome(revenue: Decimal, expenses: Decimal): Decimal {
    return revenue.minus(expenses);
}

// Currency formatting
function formatCurrency(amount: Decimal, currency: string = 'USD'): string {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: currency
    }).format(amount.toNumber());
}
```

## Links

- [Decimal.js Documentation](https://mikemcl.github.io/decimal.js/)
- [Floating Point Arithmetic Issues](https://docs.oracle.com/cd/E19957-01/806-3568/ncg_goldberg.html)

---

# ADR-004: Agent-Based Architecture with Magnolia Orchestration

## Status

Accepted

## Context

Magnolia-Finance needs to coordinate complex financial workflows involving multiple agents (Grant Research, Grant Writing, Business Finance, Business Plan, Funding, Presentation).

## Decision

Adopt the Magnolia Orchestration framework's agent-based architecture for workflow management.

## Consequences

### Positive

- **Modular Design**: Each agent is independent and testable
- **Specialized Agents**: Domain-specific agents with focused responsibilities
- **Workflow Orchestration**: Built-in coordination and messaging
- **Extensibility**: Easy to add new agents
- **Observability**: Built-in tracing and monitoring

### Negative

- **Framework Dependency**: Tightly coupled to Magnolia Orchestration
- **Complexity**: Additional abstraction layer
- **Learning Curve**: Understanding agent communication patterns
- **Debugging Challenges**: Distributed execution can be hard to trace

### Mitigations

- Comprehensive logging at agent boundaries
- Unit tests for individual agents
- Integration tests for agent interactions
- Clear documentation of agent contracts

## Implementation

```typescript
import { Agent, Message, OrchestrationClient } from 'magnolia-orchestration';

interface FinanceMessage extends Message {
    type: 'financial_analysis' | 'budget_request' | 'report_generation';
    payload: any;
}

class BusinessFinanceAgent extends Agent<FinanceMessage> {
    async handleMessage(message: FinanceMessage): Promise<void> {
        switch (message.type) {
            case 'financial_analysis':
                await this.performAnalysis(message.payload);
                break;
            case 'budget_request':
                await this.processBudgetRequest(message.payload);
                break;
        }
    }
}
```

## Links

- [Magnolia Orchestration Framework Documentation](/docs/orchestration/README.md)
- [Agent-Based Software Architecture Patterns](https://www.sciencedirect.com/science/article/pii/S0164121219301944)

---

# ADR-005: RESTful API Design with OpenAPI Documentation

## Status

Accepted

## Context

Magnolia-Finance requires a well-documented, maintainable API for client applications and potential third-party integrations.

## Decision

Implement RESTful APIs with OpenAPI (Swagger) specification for documentation.

## Consequences

### Positive

- **Standardized API Design**: Consistent patterns across all endpoints
- **Self-Documenting**: OpenAPI spec generates interactive documentation
- **Client Generation**: Code generation for multiple languages
- **API Discovery**: Easy exploration of available endpoints
- **Testing**: Integration with API testing tools

### Negative

- **Specification Overhead**: Requires maintaining YAML/JSON spec
- **Learning Curve**: Understanding REST and OpenAPI conventions
- **Versioning Challenges**: Managing API changes

### Mitigations

- Use OpenAPI tools for spec generation from code
- Implement semantic versioning for API
- Deprecation strategy for old endpoints

## Implementation

```typescript
/**
 * @openapi
 * /api/v1/accounts:
 *   get:
 *     summary: Get all accounts
 *     parameters:
 *       - name: type
 *         in: query
 *         schema:
 *           type: string
 *           enum: [asset, liability, equity, revenue, expense]
 *     responses:
 *       200:
 *         description: List of accounts
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Account'
 */
router.get('/accounts', accountController.getAll);
```

## Links

- [OpenAPI Specification](https://spec.openapis.org/oas/v3.1.0)
- [RESTful API Best Practices](https://docs.microsoft.com/en-us/azure/architecture/best-practices/api-design)

---

# ADR-006: JSON Web Token (JWT) for Authentication

## Status

Accepted

## Context

Magnolia-Finance requires a secure, scalable authentication mechanism for protecting financial data.

## Decision

Use JSON Web Tokens (JWT) for API authentication.

## Consequences

### Positive

- **Stateless Authentication**: No server-side session storage needed
- **Scalability**: Works across multiple servers
- **Performance**: Fast token validation
- **Standard**: Widely supported, well-understood
- **Flexibility**: Can contain user claims

### Negative

- **Token Size**: Large tokens can impact performance
- **Revocation Challenges**: Hard to invalidate tokens before expiration
- **Security Risks**: Compromised tokens grant access until expiry

### Mitigations

- Short token expiration (15-30 minutes)
- Implement refresh token rotation
- Maintain token blacklist for forced logout
- Use secure, HTTP-only cookies for web clients

## Implementation

```typescript
import jwt from 'jsonwebtoken';
import { TokenPayload, AuthenticationResult } from './interfaces';

const JWT_SECRET = process.env.JWT_SECRET!;
const TOKEN_EXPIRY = '15m';
const REFRESH_TOKEN_EXPIRY = '7d';

function generateAccessToken(payload: TokenPayload): string {
    return jwt.sign(payload, JWT_SECRET, { expiresIn: TOKEN_EXPIRY });
}

function generateRefreshToken(payload: TokenPayload): string {
    return jwt.sign(payload, JWT_SECRET, { expiresIn: REFRESH_TOKEN_EXPIRY });
}

function verifyToken(token: string): TokenPayload {
    return jwt.verify(token, JWT_SECRET) as TokenPayload;
}
```

## Links

- [JWT.io Documentation](https://jwt.io/)
- [OWASP JWT Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/JSON_Web_Token_Cheat_Sheet.html)

---

# ADR-007: Role-Based Access Control (RBAC)

## Status

Accepted

## Context

Magnolia-Finance requires fine-grained access control to protect sensitive financial data and ensure compliance.

## Decision

Implement Role-Based Access Control (RBAC) with the following roles and permissions.

## Roles Definition

| Role | Description | Permissions |
|------|-------------|-------------|
| Admin | Full system access | All operations |
| Finance Manager | Financial operations lead | All financial data, approvals |
| Accountant | Day-to-day accounting | Journal entries, reports |
| Department Head | Department budget access | Budget viewing, approvals |
| Employee | Personal expense submission | Submit expenses, view own data |
| Viewer | Read-only access | View reports, dashboards |

## Consequences

### Positive

- **Principle of Least Privilege**: Users get minimum necessary access
- **Scalable**: Easy to add new roles and permissions
- **Auditable**: Clear permission assignments
- **Maintainable**: Centralized permission management

### Negative

- **Permission Explosion**: Complex systems may have many permissions
- **Role Design Complexity**: Defining appropriate roles requires planning
- **Permission Inheritance**: Managing hierarchical permissions

### Mitigations

- Use permission groups for common access patterns
- Regular permission audits
- Clear documentation of role definitions

## Implementation

```typescript
enum Permission {
    // Account Permissions
    ACCOUNTS_READ = 'accounts:read',
    ACCOUNTS_WRITE = 'accounts:write',
    ACCOUNTS_DELETE = 'accounts:delete',
    
    // Journal Entry Permissions
    JOURNAL_ENTRIES_CREATE = 'journal_entries:create',
    JOURNAL_ENTRIES_APPROVE = 'journal_entries:approve',
    JOURNAL_ENTRIES_POST = 'journal_entries:post',
    
    // Report Permissions
    REPORTS_VIEW = 'reports:view',
    REPORTS_GENERATE = 'reports:generate',
    REPORTS_EXPORT = 'reports:export',
}

const RolePermissions: Record<Role, Permission[]> = {
    [Role.ADMIN]: Object.values(Permission),
    [Role.FINANCE_MANAGER]: [
        Permission.ACCOUNTS_READ,
        Permission.ACCOUNTS_WRITE,
        Permission.JOURNAL_ENTRIES_CREATE,
        Permission.JOURNAL_ENTRIES_APPROVE,
        Permission.JOURNAL_ENTRIES_POST,
        Permission.REPORTS_VIEW,
        Permission.REPORTS_GENERATE,
        Permission.REPORTS_EXPORT,
    ],
    [Role.ACCOUNTANT]: [
        Permission.ACCOUNTS_READ,
        Permission.ACCOUNTS_WRITE,
        Permission.JOURNAL_ENTRIES_CREATE,
        Permission.REPORTS_VIEW,
        Permission.REPORTS_GENERATE,
    ],
    // ... other roles
};
```

## Links

- [NIST RBAC Standard](https://csrc.nist.gov/projects/role-based-access-control)
- [RBAC Best Practices](https://www.csoonline.com/article/2130863-role-based-access-control-rbac-explained.html)

---

# ADR-008: AES-256 Encryption for Data at Rest

## Status

Accepted

## Context

Magnolia-Finance must protect sensitive financial data including SSNs, bank account numbers, and financial records.

## Decision

Use AES-256-GCM encryption for data at rest with a key derived from a master key.

## Consequences

### Positive

- **Industry Standard**: AES-256 is NIST-approved
- **Authenticated Encryption**: GCM provides integrity verification
- **Hardware Acceleration**: Modern CPUs support AES-NI
- **Key Derivation**: Protects against master key compromise

### Negative

- **Performance Overhead**: Encryption/decryption adds latency
- **Key Management Complexity**: Secure key storage and rotation
- **Operational Challenges**: Key recovery procedures required

### Mitigations

- Hardware Security Module (HSM) for key storage in production
- Automated key rotation
- Separate keys for different data sensitivity levels
- Comprehensive audit logging

## Implementation

```typescript
import crypto from 'crypto';

const ALGORITHM = 'aes-256-gcm';
const IV_LENGTH = 16;
const AUTH_TAG_LENGTH = 16;
const KEY_LENGTH = 32;

interface EncryptedData {
    iv: string;
    authTag: string;
    encryptedData: string;
}

function deriveKey(masterKey: string, salt: string): Buffer {
    return crypto.pbkdf2Sync(masterKey, salt, 100000, KEY_LENGTH, 'sha512');
}

function encrypt(plaintext: string, masterKey: string): EncryptedData {
    const salt = crypto.randomBytes(16);
    const key = deriveKey(masterKey, salt);
    const iv = crypto.randomBytes(IV_LENGTH);
    
    const cipher = crypto.createCipheriv(ALGORITHM, key, iv);
    let encrypted = cipher.update(plaintext, 'utf8', 'hex');
    encrypted += cipher.final('hex');
    
    return {
        iv: iv.toString('hex'),
        authTag: cipher.getAuthTag().toString('hex'),
        encryptedData: encrypted,
    };
}

function decrypt(encryptedData: EncryptedData, masterKey: string): string {
    const salt = Buffer.from(encryptedData.iv.slice(0, 32), 'hex');
    const key = deriveKey(masterKey, salt);
    const iv = Buffer.from(encryptedData.iv, 'hex');
    
    const decipher = crypto.createDecipheriv(ALGORITHM, key, iv);
    decipher.setAuthTag(Buffer.from(encryptedData.authTag, 'hex'));
    
    let decrypted = decipher.update(encryptedData.encryptedData, 'hex', 'utf8');
    decrypted += decipher.final('utf8');
    
    return decrypted;
}
```

## Links

- [NIST AES Standard](https://csrc.nist.gov/projects/cryptographic-standards-and-guidelines)
- [OWASP Cryptographic Storage Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Cryptographic_Storage_Cheat_Sheet.html)

---

# ADR-009: Event Sourcing for Financial Transactions

## Status

Accepted

## Context

Financial systems require complete audit trails and the ability to reconstruct historical states. Event sourcing provides an immutable record of all changes.

## Decision

Implement Event Sourcing pattern for all financial transactions with a snapshot mechanism for performance.

## Consequences

### Positive

- **Complete Audit Trail**: Every change is recorded
- **Temporal Queries**: Query historical state at any point in time
- **Replay Capability**: Rebuild state from events
- **Point-in-Time Recovery**: Restore to any previous state
- **Regulatory Compliance**: Natural fit for financial regulations

### Negative

- **Complexity**: Additional architectural complexity
- **Storage Overhead**: Events can accumulate significantly
- **Performance**: Event replay can be slow without snapshots
- **Event Schema Evolution**: Managing event schema changes

### Mitigations

- Regular snapshot creation
- Event schema versioning
- Event compaction for old events
- Separate read models for query performance

## Implementation

```typescript
interface DomainEvent {
    eventId: UUID;
    aggregateId: UUID;
    eventType: string;
    aggregateVersion: number;
    timestamp: Date;
    data: any;
    metadata: {
        correlationId: UUID;
        userId: UUID;
        ipAddress: string;
    };
}

interface Aggregate {
    aggregateId: UUID;
    aggregateType: string;
    currentVersion: number;
    pendingEvents: DomainEvent[];
}

class JournalEntryAggregate extends Aggregate {
    constructor(public readonly id: UUID) {
        super();
        this.aggregateType = 'JournalEntry';
    }

    apply(event: DomainEvent): void {
        switch (event.eventType) {
            case 'JournalEntryCreated':
                this.applyCreated(event);
                break;
            case 'JournalEntryLineAdded':
                this.applyLineAdded(event);
                break;
            case 'JournalEntryPosted':
                this.applyPosted(event);
                break;
        }
    }

    private applyCreated(event: DomainEvent): void {
        // Apply event data
    }
}
```

## Links

- [Event Sourcing Pattern](https://docs.microsoft.com/en-us/azure/architecture/patterns/event-sourcing)
- [Event Sourcing in Financial Systems](https://www.confluent.io/resources/whitepaper/event-sourcing-financial-systems/)

---

# ADR-010: Git-Based Version Control for All Artifacts

## Status

Accepted

## Context

Magnolia-Finance requires robust version control for code, configurations, templates, and documentation to enable collaboration and audit trails.

## Decision

Use Git as the single source of truth for all project artifacts with semantic versioning for releases.

## Consequences

### Positive

- **Complete History**: Every change is tracked
- **Collaboration**: Multiple contributors can work simultaneously
- **Branch Strategies**: Feature branches, release branches, hotfixes
- **Code Review**: Pull request workflow ensures quality
- **Audit Trail**: Regulatory compliance for change tracking

### Negative

- **Learning Curve**: Team must be proficient with Git
- **Merge Conflicts**: Can slow down development
- **Repository Size**: Large histories can impact performance

### Mitigations

- Clear branching strategy documentation
- Regular integration and rebasing
- Git LFS for large files
- Automated cleanup of stale branches

## Branching Strategy

```
main (production-ready)
├── develop (integration branch)
│   ├── feature/feature-name (feature development)
│   ├── release/v1.0.0 (release preparation)
│   └── hotfix/issue-description (production fixes)
```

## Commit Message Format

```
<type>(<scope>): <subject>

<body>

<footer>
```

Types: feat, fix, docs, style, refactor, test, chore

## Links

- [Git Official Documentation](https://git-scm.com/)
- [Semantic Versioning](https://semver.org/)
- [Conventional Commits](https://www.conventionalcommits.org/)

---

# ADR-011: Comprehensive Testing Strategy

## Status

Accepted

## Context

Magnolia-Finance requires comprehensive testing to ensure reliability, accuracy, and security of financial operations.

## Decision

Implement a four-tier testing strategy: Unit, Integration, End-to-End, and Performance tests.

## Testing Pyramid

```
                    /\
                   /E2E\
                  /____\
                 /Int.  \
                /________\
               /  Unit    \
              /____________\
```

## Consequences

### Positive

- **Confidence**: High test coverage provides confidence in changes
- **Regression Prevention**: Automated tests catch regressions
- **Documentation**: Tests serve as executable documentation
- **Refactoring Safety**: Tests enable safe refactoring

### Negative

- **Maintenance Overhead**: Tests require ongoing maintenance
- **Slow Feedback**: Large test suites take time to run
- **Flaky Tests**: Unreliable tests reduce trust

### Mitigations

- Fast feedback with parallel test execution
- Regular test maintenance and cleanup
- Test isolation to prevent flakiness
- Comprehensive mocking of external dependencies

## Implementation

```typescript
// Unit Test Example
describe('JournalEntryService', () => {
    describe('createJournalEntry', () => {
        it('should create a balanced journal entry', async () => {
            const service = new JournalEntryService(mockRepository);
            const entry = await service.createJournalEntry({
                entryDate: new Date(),
                lines: [
                    { accountId: 'acc-1', debitAmount: new Decimal(1000) },
                    { accountId: 'acc-2', creditAmount: new Decimal(1000) },
                ],
            });
            expect(entry.isValid).toBe(true);
        });
    });
});

// Integration Test Example
describe('Accounts Integration', () => {
    it('should maintain balance integrity', async () => {
        const db = await Database.connect('test');
        await db.transaction(async (trx) => {
            const account = await createAccount(trx, { /*...*/ });
            await postJournalEntry(trx, entry => entry.accountId === account.id);
            const balance = await getAccountBalance(trx, account.id);
            expect(balance).toEqual(expectedBalance);
        });
    });
});
```

## Test Coverage Requirements

| Type | Target Coverage | Priority |
|------|-----------------|----------|
| Unit Tests | 85% | High |
| Integration Tests | 70% | High |
| E2E Tests | Critical paths | Medium |
| Performance Tests | Baseline established | Medium |

## Links

- [Testing Pyramid](https://martinfowler.com/bliki/TestPyramid.html)
- [Vitest Testing Framework](https://vitest.dev/)

---

# ADR-012: Immutable Audit Logging

## Status

Accepted

## Context

Financial regulations require complete audit trails of all actions affecting financial data. Audit logs must be tamper-evident and retained for compliance.

## Decision

Implement immutable, cryptographically signed audit logging for all significant actions.

## Consequences

### Positive

- **Regulatory Compliance**: Meets SOX, PCI-DSS, GDPR requirements
- **Forensic Capability**: Supports investigation of incidents
- **Tamper Evidence**: Cryptographic hashes detect modifications
- **Accountability**: Clear attribution of actions to users

### Negative

- **Storage Overhead**: Audit logs accumulate rapidly
- **Performance Impact**: Additional write operations
- **Complexity**: Hash calculation and verification

### Mitigations

- Efficient log compression
- Log rotation and archival policies
- Separate high-performance storage for audit logs
- Asynchronous logging to minimize latency

## Implementation

```typescript
interface AuditLogEntry {
    logId: UUID;
    timestamp: Date;
    userId: UUID;
    action: AuditAction;
    resourceType: string;
    resourceId: UUID;
    previousState?: any;
    newState?: any;
    ipAddress: string;
    userAgent: string;
    correlationId: UUID;
    hash: string;
    previousHash: string;
}

function createAuditLog(
    userId: UUID,
    action: AuditAction,
    resourceType: string,
    resourceId: UUID,
    details: AuditDetails
): AuditLogEntry {
    const previousHash = getLastLogHash();
    const entry: AuditLogEntry = {
        logId: crypto.randomUUID(),
        timestamp: new Date(),
        userId,
        action,
        resourceType,
        resourceId,
        ...details,
        previousHash,
    };
    
    entry.hash = calculateLogHash(entry);
    return entry;
}

function calculateLogHash(entry: AuditLogEntry): string {
    const data = JSON.stringify({
        ...entry,
        hash: undefined, // Exclude hash from calculation
    });
    return crypto.createHash('sha256').update(data).digest('hex');
}
```

## Audit Log Retention

| Log Type | Retention Period | Storage |
|----------|------------------|---------|
| Financial Transactions | 7 years + current | Archive to cold storage |
| User Authentication | 2 years | Standard storage |
| System Changes | 1 year | Standard storage |
| Access Logs | 90 days | Log aggregation |

## Links

- [SOX Audit Requirements](https://www.soxlaw.com/)
- [PCI-DSS Audit Log Requirements](https://www.pcisecuritystandards.org/)
- [GDPR Data Retention](https://gdpr.eu/article-5-operational-principles/)

---

# ADR-013: Continuous Integration/Continuous Deployment

## Status

Accepted

## Context

Magnolia-Finance requires automated build, test, and deployment processes to ensure quality and rapid delivery.

## Decision

Implement CI/CD pipeline using GitHub Actions with the following stages.

## Pipeline Stages

```
┌─────────┐   ┌─────────┐   ┌─────────┐   ┌─────────┐   ┌─────────┐
│  Code   │──▶│ Build   │──▶│  Test   │──▶│ Security│──▶│ Deploy  │
│  Push   │   │         │   │         │   │ Scan    │   │         │
└─────────┘   └─────────┘   └─────────┘   └─────────┘   └─────────┘
```

## Consequences

### Positive

- **Rapid Feedback**: Developers get quick feedback on changes
- **Consistent Builds**: Automated builds ensure reproducibility
- **Reduced Manual Effort**: Automated deployment reduces errors
- **Continuous Delivery**: Ability to release frequently

### Negative

- **Pipeline Complexity**: Complex pipelines are hard to maintain
- **Cost**: Build infrastructure costs
- **Learning Curve**: Team must understand CI/CD concepts

### Mitigations

- Modular pipeline stages
- Comprehensive monitoring
- Automated rollbacks
- Clear documentation

## Implementation

```yaml
# .github/workflows/ci-cd.yml
name: CI/CD Pipeline

on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main, develop]

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'npm'
      - name: Install dependencies
        run: npm ci
      - name: Type check
        run: npx tsc --noEmit
      - name: Lint
        run: npm run lint

  test:
    needs: build
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: Run unit tests
        run: npm run test:unit -- --coverage
      - name: Run integration tests
        run: npm run test:integration

  security-scan:
    needs: build
    runs-on: ubuntu-latest
    steps:
      - name: Dependency review
        uses: actions/dependency-review-action@v4
      - name: Run npm audit
        run: npm audit --audit-level=moderate
      - name: TruffleHog scan
        uses: trufflesecurity/trufflehog-action@main

  deploy-staging:
    needs: [test, security-scan]
    if: github.ref == 'refs/heads/develop'
    runs-on: ubuntu-latest
    environment: staging
    steps:
      - name: Deploy to staging
        run: npm run deploy:staging

  deploy-production:
    needs: [test, security-scan]
    if: github.ref == 'refs/heads/main'
    runs-on: ubuntu-latest
    environment: production
    steps:
      - name: Deploy to production
        run: npm run deploy:production
```

## Links

- [GitHub Actions Documentation](https://docs.github.com/en/actions)
- [CI/CD Best Practices](https://docs.microsoft.com/en-us/azure/devops/learn/what-is-continuous-integration)

---

**Document Control**

| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 1.0.0 | 2026-01-27 | Magnolia Finance Team | Initial ADRs |
