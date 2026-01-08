# Magnolia Cloud Ecosystem - Technology Stack Documentation

**Date**: 2026-01-07  
**Phase**: Phase 1 - Task 3: Technology Stack Documentation  
**Status**: COMPLETE

---

## Executive Summary

The Magnolia Cloud Ecosystem is built on modern technologies. The stack emphasizes (all products in active development):
- **Go** for high-performance backend services (MSS, MSS-AI, MAH)
- **TypeScript/Node.js** for AI orchestration and agents
- **Modern Frontend**: HTMX, Tailwind CSS, templ
- **Infrastructure**: Docker, systemd, nftables, NATS

---

## Technology Overview by Category

### Programming Languages

| Language | Components | Version | Purpose |
|----------|-----------|---------|---------|
| **Go** | MSS, MSS-AI, MAH | 1.21-1.25 | Backend services, security, hosting |
| **TypeScript** | magnolia-orchestration, Marketing, Finance | 5.9+ | AI orchestration, agents |
| **Python** | MSS-AI (vLLM) | 3.x | AI inference engine |
| **Bash** | mss-suite | - | Installation scripts |
| **Markdown** | Planner | - | Documentation, plans |

### Frameworks and Libraries

| Framework | Component | Purpose |
|-----------|-----------|---------|
| Express.js | magnolia-orchestration | Dashboard API server |
| Chi | MAH | HTTP router |
| templ | MAH | Type-safe HTML templates |
| HTMX | MAH | Dynamic frontend |
| Tailwind CSS | MAH | Styling |
| vLLM | MSS-AI | AI inference engine |
| Vitest | magnolia-orchestration | Testing framework |

### Databases

| Database | Component | Purpose |
|----------|-----------|---------|
| SQLite | magnolia-orchestration, MAH | Local data storage |
| PostgreSQL | MAH (optional) | Production database |
| Better-SQLite3 | magnolia-orchestration | Learning system |

### Message Queues / Coordination

| Technology | Component | Purpose |
|------------|-----------|---------|
| NATS | magnolia-orchestration | Agent coordination |
| Redis | magnolia-orchestration, MAH | Caching, job queue |
| Asynq | MAH | Background job processing |

### Infrastructure

| Technology | Component | Purpose |
|------------|-----------|---------|
| Docker | All | Containerization |
| systemd | MSS, MSS-AI, mss-suite | Service management |
| nftables | MSS | Linux firewall |
| Terraform | MSS-AI | AWS infrastructure |
| Packer | MAH | VM image building |

---

## Component 1: magnolia-orchestration

### Complete Technology Stack

**Runtime**:
- Node.js 18+
- TypeScript 5.9+

**Core Dependencies**:
```
@anthropic-ai/sdk: ^0.71.2      # Claude AI integration
@google/generative-ai: ^0.24.1   # Gemini AI integration
openai: ^6.14.0                  # OpenAI integration
better-sqlite3: ^12.5.0          # SQLite database
nats: ^2.29.3                    # Agent coordination
express: ^5.2.1                  # Dashboard server
winston: ^3.18.3                 # Logging
zod: ^4.3.5                      # Schema validation
```

**Testing Stack**:
```
vitest: ^4.0.15                  # Test framework
@vitest/coverage-v8: ^4.0.15     # Coverage
supertest: ^7.1.4                # API testing
@playwright/test: ^1.57.0        # E2E testing
@faker-js/faker: ^10.1.0         # Test data
fast-check: ^4.5.3               # Property testing
```

**Observability**:
```
@opentelemetry/api: ^1.9.0       # Telemetry
@opentelemetry/sdk-node: ^0.208.0 # SDK
@opentelemetry/exporter-prometheus: ^0.208.0 # Metrics
```

**Infrastructure Requirements**:
- Ollama (local model execution)
- NATS (optional, for agent coordination)
- Redis/Valkey (optional, for caching)

**Deployment**:
- Node.js runtime
- npm for package management
- Docker (optional)

---

## Component 2: MSS (Magnolia Secure Server)

### Complete Technology Stack

**Runtime**:
- Go 1.21+ (tested: 1.21, 1.22, 1.23, 1.25)

**Core Dependencies**:
```go
github.com/google/nftables       # Linux nftables integration
github.com/hpcloud/tail          # Log file tailing
gopkg.in/yaml.v3                 # YAML configuration
```

**Build**:
```bash
go build -o MSS ./cmd/main.go
```

**Infrastructure Requirements**:
- Linux with nftables support
- Root/sudo access for firewall operations
- systemd (for service management)

**Deployment**:
- Binary executable
- systemd service
- Docker container (optional)

**Configuration**:
- YAML configuration files
- Environment variables
- Command-line flags

---

## Component 3: mss-suite

### Complete Technology Stack

**Runtime**:
- Bash (installation scripts)

**Components Installed**:
- MSS (Go binary)
- MSS-AI (Go + Python)

**Infrastructure Requirements**:
- Linux (Debian/Ubuntu, RHEL/Rocky)
- systemd
- nftables or iptables
- 1GB RAM minimum (2GB recommended)
- 10GB disk space
- curl (for installation)

**Deployment**:
- curl-based installation
- systemd service management
- Shared configuration directory

---

## Component 4: MSS-AI

### Complete Technology Stack

**Runtime**:
- Go 1.22+ (API server)
- Python 3.x (vLLM inference)

**Go Dependencies**:
- JWT authentication
- mTLS certificates
- HTTP server

**Python Dependencies**:
```python
vllm                             # Inference engine
transformers                     # Model loading
torch                            # Deep learning framework
```

**AI Model**:
- DeepSeek-Coder 33B (GPTQ Q4)
- 15GB VRAM requirement
- 100+ tokens/sec throughput

**Infrastructure Requirements**:
- AWS EC2 g4dn.xlarge (or equivalent)
- NVIDIA T4 GPU (16GB VRAM)
- 100GB EBS storage
- Terraform >= 1.0

**Deployment**:
- Terraform for AWS infrastructure
- systemd for service management
- Docker (optional)

---

## Component 5: MAH (Magnolia Auto Host)

### Complete Technology Stack

**Runtime**:
- Go 1.21+

**Core Dependencies**:
```go
github.com/go-chi/chi            # HTTP router
github.com/a-h/templ             # Type-safe HTML templates
github.com/hibiken/asynq         # Background job queue
github.com/jmoiron/sqlx          # SQL extensions
github.com/mattn/go-sqlite3      # SQLite driver
github.com/lib/pq                # PostgreSQL driver
```

**Frontend**:
- HTMX (dynamic HTML)
- Tailwind CSS (styling)
- templ (type-safe templates)

**Database**:
- SQLite (development)
- PostgreSQL (production)
- sqlc (SQL code generation)

**Job Queue**:
- Asynq (Redis-based)
- Redis for queue storage

**External Integrations**:
- Stripe (payments)
- PayPal (payments)
- Namecheap (domain registration)
- Cloudflare (DNS)
- Let's Encrypt (SSL)
- Proxmox (VMs)
- DigitalOcean (VMs)
- AWS (VMs)

**Infrastructure Requirements**:
- Go runtime
- Redis (for job queue)
- SQLite or PostgreSQL
- Docker (optional)

**Deployment**:
- Binary executable
- Docker Compose
- cloud-init (for VMs)
- Packer (for images)

---

## Component 6: Magnolia-Marketing

### Complete Technology Stack

**Runtime**:
- Node.js 18+
- TypeScript

**Core Dependencies**:
- magnolia-orchestration (npm linked)
- All dependencies inherited from magnolia-orchestration

**Agents**:
- Marketing Agent
- SEO Agent
- Content Agent
- Analytics Agent
- Campaign Agent

**Infrastructure Requirements**:
- Same as magnolia-orchestration
- AI Provider API Key

**Deployment**:
- npm link to magnolia-orchestration
- Node.js runtime

---

## Component 7: Magnolia-Finance

### Complete Technology Stack

**Runtime**:
- Node.js 18+
- TypeScript 5.9+

**Core Dependencies**:
- magnolia-orchestration (npm linked)
- All dependencies inherited from magnolia-orchestration

**Agents**:
- Grant Research Agent
- Grant Writing Agent
- Business Finance Agent
- Business Plan Agent
- Funding Agent
- Presentation Agent

**Infrastructure Requirements**:
- Same as magnolia-orchestration
- AI Provider API Key

**Deployment**:
- npm link to magnolia-orchestration
- Node.js runtime

---

## Component 8: Planner

### Complete Technology Stack

**Runtime**:
- Claude Code (AI assistant)

**Technologies**:
- Markdown (documentation)
- Custom Claude Code skills

**Skills**:
- /standup
- /create-plan
- /sync-plans

**Infrastructure Requirements**:
- Claude Code access
- Git for version control

**Deployment**:
- Git repository
- Claude Code integration

---

## Technology Matrix

### Languages by Component

| Component | Go | TypeScript | Python | Bash |
|-----------|:--:|:----------:|:------:|:----:|
| magnolia-orchestration | | X | | |
| MSS | X | | | |
| mss-suite | | | | X |
| MSS-AI | X | | X | |
| MAH | X | | | |
| Magnolia-Marketing | | X | | |
| Magnolia-Finance | | X | | |
| Planner | | | | |

### Databases by Component

| Component | SQLite | PostgreSQL | Redis |
|-----------|:------:|:----------:|:-----:|
| magnolia-orchestration | X | | X (optional) |
| MSS | | | |
| mss-suite | | | |
| MSS-AI | | | |
| MAH | X | X | X |
| Magnolia-Marketing | X | | X (optional) |
| Magnolia-Finance | X | | X (optional) |
| Planner | | | |

### Infrastructure by Component

| Component | Docker | systemd | AWS | nftables |
|-----------|:------:|:-------:|:---:|:--------:|
| magnolia-orchestration | X | | | |
| MSS | X | X | | X |
| mss-suite | X | X | | X |
| MSS-AI | X | X | X | |
| MAH | X | | X | |
| Magnolia-Marketing | X | | | |
| Magnolia-Finance | X | | | |
| Planner | | | | |

---

## API Specifications

### magnolia-orchestration APIs

**Dashboard API** (Express.js):
- Port: 3002
- Protocol: HTTP
- Endpoints: Agent status, tasks, learning system

**NATS Messaging**:
- Port: 4222
- Protocol: NATS
- Topics: Agent coordination, task distribution

### MSS APIs

**REST API** (planned):
- Port: 8443
- Protocol: HTTPS
- Endpoints: IP management, status

### MSS-AI APIs

**OpenAI-Compatible API**:
- Port: 8080
- Protocol: HTTP
- Endpoint: /v1/chat/completions
- Format: OpenAI API compatible

**Admin API**:
- Port: 8081
- Protocol: HTTP
- Endpoints: Admin interface

### MAH APIs

**Web Application**:
- Port: 8080
- Protocol: HTTP
- Interface: HTMX-powered dashboard

**Magnolia Cloud**:
- Port: 8081
- Protocol: HTTP
- Interface: VM orchestration

---

## Security Considerations

### Authentication Methods

| Component | Method |
|-----------|--------|
| magnolia-orchestration | JWT (dashboard) |
| MSS | Config-based |
| MSS-AI | mTLS + JWT |
| MAH | Session-based + JWT |

### Encryption

| Component | Transport | At Rest |
|-----------|-----------|---------|
| magnolia-orchestration | HTTPS (optional) | SQLite |
| MSS | - | Config files |
| MSS-AI | mTLS | - |
| MAH | HTTPS | SQLite/PostgreSQL |

### Security Features

- **MSS**: IP blocking, whitelist, rate limiting
- **MSS-AI**: mTLS, JWT, trust tiers, audit logging, input validation
- **MAH**: Session management, CSRF protection

---

## Scalability Characteristics

### magnolia-orchestration
- Horizontal: Multiple agent instances
- Vertical: Memory/CPU for agent processing
- Sharding: 4-way test sharding implemented

### MSS
- Per-server deployment
- Horizontal: Deploy on each server
- Vertical: Minimal resource usage

### MSS-AI
- GPU-bound: Single GPU per instance
- Horizontal: Multiple instances (load balancer)
- Concurrency: 5-10 simultaneous users

### MAH
- Database: SQLite (small) → PostgreSQL (large)
- Horizontal: Multiple instances + load balancer
- Job Queue: Redis-based scaling

---

## Version Requirements Summary

| Technology | Minimum Version | Recommended |
|------------|----------------|-------------|
| Node.js | 18.0 | 20.x LTS |
| TypeScript | 5.9 | 5.9+ |
| Go | 1.21 | 1.23+ |
| Python | 3.8 | 3.11+ |
| SQLite | 3.x | Latest |
| PostgreSQL | 13 | 16+ |
| Redis | 6.x | 7.x |
| Docker | 20.x | 24.x+ |

---

**Status**: COMPLETE  
**Next Task**: Task 4 - Current State Assessment (with Funding Readiness Gap Analysis)

