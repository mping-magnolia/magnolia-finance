# Magnolia Cloud Ecosystem - Component Inventory

**Date**: 2026-01-07  
**Phase**: Phase 1 - Task 1: Component Inventory  
**Status**: IN PROGRESS

---

## Component Inventory Summary

**Total Components**: 8  
**Verification Status**: ALL VERIFIED

---

## Component 1: magnolia-orchestration

### Basic Information

**Name**: magnolia-orchestration  
**Type**: AI Agent Orchestration System  
**Location**: `C:/Users/mping/Desktop/Magnolia-Development/magnolia-orchestration`  
**Repository**: Internal (magnolia-orchestration)

### Purpose/Functionality

- AI Agent Orchestration System that manages development, research, and planning agents
- Coordinates multiple AI agents across four departments: Executive, Development, Research, Planning
- Self-referential system: agents improve the orchestration system itself

### Technology Stack

**Languages**:
- TypeScript/Node.js

**Key Technologies**:
- Node.js 18+
- TypeScript
- Ollama (for local models)
- NATS (for agent coordination)
- SQLite (for learning database)
- Express.js (for dashboard)
- Server-Sent Events (SSE) for real-time updates

**Dependencies**:
- Anthropic Claude SDK
- OpenAI SDK
- Google Generative AI SDK
- Better SQLite3
- NATS messaging
- Winston logging

### Current Status

**Development Status**: In Development  
**Maturity**: High (Phase 5-8.5 complete, stabilized)  
**Test Coverage**: 26.85% (9,780 tests across 385 files)  
**Production Readiness**: Requires thorough development, review, and testing before production readiness

### Key Features

- Agent state machine (FSM) with lifecycle management
- NATS-based agent coordination
- Learning system with pattern recognition
- Telemetry and observability
- Web dashboard (http://localhost:3002)
- Test sharding (4-way parallel execution)
- RAG integration with context injection

### Dependencies

**External**:
- Ollama (local model execution)
- NATS (agent coordination)
- Redis (optional caching)

**Internal**:
- Foundation for all other orchestration projects

### Integration Points

- Base framework for Magnolia-Marketing
- Base framework for Magnolia-Finance
- Used by Planner for orchestration
- Provides foundation for all agent-based projects

### Known Issues

- Test coverage at 26.85% (target: higher)
- Some deprecated code still present

### Production Readiness

**Status**: IN DEVELOPMENT  
**Notes**: In active development with comprehensive testing, monitoring, and dashboard. Requires thorough development, review, and testing before production readiness.

---

## Component 2: MSS (Magnolia Secure Server)

### Basic Information

**Name**: MSS (Magnolia Secure Server)  
**Type**: Firewall and Intrusion Prevention System  
**Location**: `C:/Users/mping/Desktop/Magnolia-Development/MSS`  
**Repository**: https://github.com/mping-magnolia/magnolia-secure-server

### Purpose/Functionality

- Lightweight, extensible firewall and intrusion prevention system
- Monitors log files for security threats
- Automatically blocks malicious IPs using nftables
- Designed to complement existing security tools (ModSecurity, cPHulk, Fail2Ban)

### Technology Stack

**Languages**:
- Go 1.21+

**Key Technologies**:
- Go (1.21, 1.22, 1.23, 1.25 tested)
- nftables (Linux firewall)
- YAML configuration

**Dependencies**:
- google/nftables (Linux nftables integration)
- hpcloud/tail (log file tailing)
- gopkg.in/yaml.v3 (YAML configuration parsing)

### Current Status

**Development Status**: In Testing/Development  
**Maturity**: Phase 0 - Local Docker Testing (Sprint 2: 70% complete)  
**Timeline**: 26 weeks total, Week 1 of local testing  
**Next Milestone**: Sprint 3 (Jan 29 - Feb 11, 2026)

### Key Features

- Real-time log monitoring
- Automatic IP blocking based on failure thresholds
- Temporary bans with configurable duration
- Port whitelisting
- IP whitelisting
- Daemon mode with PID file management
- Structured logging
- systemd integration

### Dependencies

**External**:
- Linux with nftables support
- Root/sudo access for firewall operations

**Internal**:
- Integrated with mss-suite
- Works with MSS-AI

### Integration Points

- Part of mss-suite unified installer
- Integrated with MSS-AI
- Can integrate with ModSecurity, cPHulk
- Works with MAH for hosting management

### Known Issues

- Documentation grade: B+ (improvement plan active)
- Some roadmap features pending

### Production Readiness

**Status**: IN TESTING  
**Notes**: Local Docker testing phase, Sprint 2 validation complete (70%, all 5,504 tests passing)

---

## Component 3: mss-suite

### Basic Information

**Name**: mss-suite  
**Type**: Unified installer for security suite  
**Location**: `C:/Users/mping/Desktop/Magnolia-Development/mss-suite`  
**Repository**: https://github.com/mping-magnolia/mss-suite

### Purpose/Functionality

- Unified installer for all Magnolia security applications
- Single installer for MSS + MSS-AI
- Provides shared configuration, security, and management

### Technology Stack

**Languages**:
- Bash (installation scripts)
- Go (components)

**Key Technologies**:
- Shell scripts for installation
- systemd for service management
- Docker for containerized deployment

### Current Status

**Development Status**: In Development  
**Maturity**: Installer in active development

### Key Features

- Unified installation for MSS and MSS-AI
- Automatic integration between components
- Shared security (TLS certificates, JWT secrets)
- Single point of control
- Health checks and diagnostics
- Upgrade and uninstall scripts

### Dependencies

**External**:
- Linux (Debian/Ubuntu, RHEL/Rocky)
- systemd
- nftables or iptables
- 1GB RAM minimum (2GB recommended)
- 10GB disk space

**Internal**:
- MSS (Magnolia Secure Server)
- MSS-AI

### Integration Points

- Installs and configures MSS
- Installs and configures MSS-AI
- Can deploy alongside MAH
- Combined MSS+MAH deployment support

### Known Issues

- None documented

### Production Readiness

**Status**: IN DEVELOPMENT  
**Notes**: Installer in active development with comprehensive testing in progress. Requires thorough development, review, and testing before production readiness.

---

## Component 4: MSS-AI

### Basic Information

**Name**: MSS-AI  
**Type**: Self-hosted AI Multi-Agent System  
**Location**: `C:/Users/mping/Desktop/Magnolia-Development/mss-ai`  
**Repository**: https://github.com/mping-magnolia/mss-ai

### Purpose/Functionality

- Enterprise-grade self-hosted AI multi-agent system
- Integrated security powered by Magnolia Secure Server
- AI-powered automation for Linux system administration, security auditing, API testing

### Technology Stack

**Languages**:
- Go (API server)
- Python (vLLM inference engine)

**Key Technologies**:
- Go 1.22+
- Python (vLLM)
- DeepSeek-Coder 33B (GPTQ Q4)
- mTLS authentication
- JWT sessions
- AWS infrastructure (Terraform)

**Dependencies**:
- vLLM inference engine
- DeepSeek-Coder 33B model
- AWS EC2 (g4dn.xlarge)

### Current Status

**Development Status**: Phase 4: Multi-Agent System (Week 7 complete)  
**Maturity**: Active development  
**Next**: Phase 4 Week 8-9: Maintenance Agent

### Key Features

**Security**:
- mTLS authentication
- JWT sessions
- Trust tier classification
- Rate limiting (tier-based)
- Audit logging (HMAC-signed)
- Input validation

**Performance**:
- 100+ tokens/sec on NVIDIA T4 GPU
- <500ms first token latency
- 5-10 simultaneous users

**Integration**:
- OpenAI-compatible API
- VSCode Continue.dev extension
- MSS integration

**Multi-Agent System**:
- 4 specialized agents with 46 tools
- EchoAgent (2 tools)
- SysAdminAgent (16 tools)
- TestingAgent (8 tools)
- SecurityAgent (11 tools)

### Dependencies

**External**:
- AWS account with EC2 access
- Terraform >= 1.0
- NVIDIA T4 GPU (or compatible)
- VSCode (for integration)

**Internal**:
- MSS (for security infrastructure)

### Integration Points

- VSCode Continue.dev extension
- MSS security integration
- Standalone or MSS-Suite bundle
- Multi-agent coordination

### Known Issues

- Phase 4 Week 8-9: Maintenance Agent in progress
- VSCode extension integration pending

### Production Readiness

**Status**: IN DEVELOPMENT  
**Notes**: Core features complete, maintenance agent and VSCode integration pending

### Cost

**Monthly AWS Cost**: $135.24
- EC2 g4dn.xlarge (8 hrs/day): $126.24
- EBS gp3 100GB: $8.00
- Data transfer: $1.00

---

## Component 5: MAH (Magnolia Auto Host)

### Basic Information

**Name**: MAH (Magnolia Auto Host)  
**Type**: Hosting Control Panel (WHMCS alternative)  
**Location**: `C:/Users/mping/Desktop/Magnolia-Development/mah`  
**Repository**: https://github.com/ODSapper/MAH

### Purpose/Functionality

- Complete hosting stack replacement
- Open-source alternative to WHMCS + cPanel + WHM
- Two products: MAH (billing + control panel) and Magnolia Cloud (VM orchestration)

### Technology Stack

**Languages**:
- Go 1.21+

**Key Technologies**:
- templ (type-safe HTML)
- HTMX, Tailwind CSS
- Chi router
- sqlc (SQLite/PostgreSQL)
- Asynq (Redis) for job queue
- Packer, cloud-init

**Dependencies**:
- Go 1.21+
- SQLite or PostgreSQL
- Redis (optional)

### Current Status

**Development Status**: PreAlpha (0.2.0-prealpha)  
**Maturity**: Core functionality implemented, not production-tested

### Key Features

**MAH (Billing + Control Panel)**:
- Client portal with HTMX-powered dashboard
- Dynamic pricing configurator
- Multiple payment providers (Stripe, PayPal)
- Support ticket system
- Domain registration (Namecheap)
- DNS zone management (Cloudflare)
- Let's Encrypt SSL automation
- REST API for integrations
- Admin panel with user management

**Magnolia Cloud (Orchestrator)**:
- VM provider abstraction (Proxmox, DigitalOcean, AWS)
- Instance lifecycle management
- Fleet dashboard with telemetry
- Agent phone-home system
- Automated deployment with Packer
- Cloud-init configuration
- License key generation

### Dependencies

**External**:
- Payment providers: Stripe, PayPal
- Domain registrar: Namecheap
- DNS provider: Cloudflare
- SSL provider: Let's Encrypt
- VM providers: Proxmox, DigitalOcean, AWS
- Redis (for background jobs)

**Internal**:
- Can integrate with MSS for security

### Integration Points

- MSS-Suite combined deployment
- Payment providers (Stripe, PayPal)
- Domain registrars (Namecheap)
- DNS providers (Cloudflare)
- VM providers (Proxmox, DigitalOcean, AWS)

### Known Issues

- PreAlpha status: not production-tested
- Production hardening pending
- Multi-language support pending
- White-label capabilities pending

### Production Readiness

**Status**: PREALPHA  
**Notes**: Core functionality complete, production hardening needed

---

## Component 6: Magnolia-Marketing

### Basic Information

**Name**: Magnolia-Marketing  
**Type**: Marketing Orchestration Agents  
**Location**: `C:/Users/mping/Desktop/Magnolia-Development/Magnolia-Marketing`  
**Repository**: Internal (Magnolia-Marketing)

### Purpose/Functionality

- Specialized marketing orchestration agents built on magnolia-orchestration
- Extends AI harness, memory systems, and learning capabilities
- Creates specialized agents for Marketing, SEO, Content, Analytics, Campaign Management

### Technology Stack

**Languages**:
- TypeScript/Node.js

**Key Technologies**:
- Node.js 18+
- TypeScript
- Extends magnolia-orchestration framework

**Dependencies**:
- magnolia-orchestration (npm linked)
- AI Provider API keys (Claude, OpenAI, Gemini)

### Current Status

**Development Status**: In Development (Phase 3 done)  
**Maturity**: In active development

### Key Features

**Specialized Agents**:
- Marketing Agent: Campaign planning, content strategy, brand consistency
- SEO Agent: Content optimization, keyword research, SEO auditing
- Content Agent: Content generation, editing, approval workflows
- Analytics Agent: Performance tracking, reporting, insights
- Campaign Agent: Campaign orchestration, scheduling, execution

**Foundation (from magnolia-orchestration)**:
- AI Harness Framework
- Memory Systems
- Learning System
- Agent Coordination
- RAG Integration
- Observability

### Dependencies

**External**:
- magnolia-orchestration framework
- AI Provider API Key
- Ollama (optional, for local models)

**Internal**:
- Built on magnolia-orchestration

### Integration Points

- Magnolia CMS (or other CMS)
- Marketing tools
- Analytics platforms
- Extends magnolia-orchestration

### Known Issues

- None documented

### Production Readiness

**Status**: IN DEVELOPMENT  
**Notes**: Phase 3 complete, but requires thorough development, review, and testing before production readiness.

---

## Component 7: Magnolia-Finance

### Basic Information

**Name**: Magnolia-Finance  
**Type**: Finance Orchestration Agents  
**Location**: `C:/Users/mping/Desktop/Magnolia-Development/Magnolia-Finance`  
**Repository**: Internal (Magnolia-Finance)

### Purpose/Functionality

- Specialized finance orchestration agents built on magnolia-orchestration
- Extends AI harness, memory systems, and learning capabilities
- Creates specialized agents for Grant Research, Grant Writing, Business Finance, Business Plans, Funding Opportunities, Financial Presentations

### Technology Stack

**Languages**:
- TypeScript/Node.js

**Key Technologies**:
- Node.js 18+
- TypeScript 5.9+
- Extends magnolia-orchestration framework

**Dependencies**:
- magnolia-orchestration (npm linked)
- AI Provider API keys (Claude, OpenAI, Gemini)

### Current Status

**Development Status**: In Development (Phase 3 done)  
**Maturity**: In active development

### Key Features

**Specialized Agents**:
- Grant Research Agent: Finding and evaluating funding opportunities, eligibility evaluation, deadline tracking
- Grant Writing Agent: Drafting grant proposals, writing narratives, compiling application materials
- Business Finance Agent: Financial analysis, budgeting, forecasting, financial modeling, cash-flow analysis
- Business Plan Agent: Comprehensive business plan creation with financial projections and market analysis
- Funding Agent: Research and analysis of various funding sources (grants, loans, equity, etc.)
- Presentation Agent: Financial presentations and pitch deck creation

**Foundation (from magnolia-orchestration)**:
- AI Harness Framework
- Memory Systems
- Learning System
- Agent Coordination
- RAG Integration
- Observability

### Dependencies

**External**:
- magnolia-orchestration framework
- AI Provider API Key

**Internal**:
- Built on magnolia-orchestration

### Integration Points

- Grant databases
- Financial data sources
- Funding platforms
- Extends magnolia-orchestration

### Known Issues

- None documented

### Production Readiness

**Status**: IN DEVELOPMENT  
**Notes**: Phase 3 complete, but requires thorough development, review, and testing before production readiness.

---

## Component 8: Planner

### Basic Information

**Name**: Planner  
**Type**: Planning and Project Management System  
**Location**: `C:/Users/mping/Desktop/Magnolia-Development/planner`  
**Repository**: Internal (planner)

### Purpose/Functionality

- Central planning hub for coordinating work across multiple Magnolia repositories
- Orchestration and planning repository for the Magnolia ecosystem
- Task decomposition and roadmaps

### Technology Stack

**Languages**:
- Markdown (documentation)
- Custom Claude Code skills

**Key Technologies**:
- Claude Code integration
- Distributed plan management
- Plan synchronization

### Current Status

**Development Status**: In Development  
**Maturity**: In active development for plan management

### Key Features

- Master plan management
- Distributed plan system (master + repo copies)
- Plan synchronization
- Claude Code skills for plan management:
  - `/standup` - Check status of all active plans
  - `/create-plan` - Brainstorm and create new distributed plan
  - `/sync-plans` - Reconcile master with repo copies

### Dependencies

**External**:
- Claude Code (for skills)

**Internal**:
- Coordinates work across:
  - MSS
  - MAI (MSS-AI)
  - MAH
  - mss-suite

### Integration Points

- Coordinates planning across all Magnolia repositories
- Master plans for ecosystem
- Syncs with individual repository plans

### Known Issues

- None documented

### Production Readiness

**Status**: IN DEVELOPMENT  
**Notes**: In active development for plan coordination. Requires thorough development, review, and testing before production readiness.

---

## Dependency Matrix

| Component | Depends On | Used By |
|-----------|-----------|---------|
| magnolia-orchestration | Ollama, NATS, SQLite | Magnolia-Marketing, Magnolia-Finance |
| MSS | nftables, Linux | mss-suite, MSS-AI |
| mss-suite | MSS, MSS-AI | Standalone installer |
| MSS-AI | MSS (security), AWS, vLLM | mss-suite |
| MAH | Payment providers, DNS providers, VM providers | mss-suite (optional) |
| Magnolia-Marketing | magnolia-orchestration | Standalone |
| Magnolia-Finance | magnolia-orchestration | Standalone |
| Planner | Claude Code | All components |

---

## Integration Architecture

```
magnolia-orchestration (Foundation)
├── Magnolia-Marketing (extends)
├── Magnolia-Finance (extends)
└── Planner (coordinates)

MSS (Security Foundation)
├── mss-suite (installer)
├── MSS-AI (uses security)
└── MAH (optional integration)

mss-suite
├── MSS (installs)
└── MSS-AI (installs)

Planner
└── Coordinates all components
```

---

**Status**: IN PROGRESS - Component Inventory Complete  
**Next Task**: Task 2 - Business Model Analysis

