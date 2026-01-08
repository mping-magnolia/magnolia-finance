# Products Page Content - magnoliacloud.net

**Source**: Phase 2 Business Plan Section 5  
**Status**: READY FOR WEB IMPLEMENTATION

---

## Page Header

**Title**: "The Magnolia Cloud Ecosystem"  
**Subtitle**: "8 Integrated Products for Comprehensive Enterprise Solutions"

**Introduction**: "The Magnolia Cloud Ecosystem consists of 8 interconnected products designed to work together, providing comprehensive technology solutions. All products are in active development and require thorough development, review, and testing before production readiness."

---

## Product 1: magnolia-orchestration

### Header Section
**Product Name**: magnolia-orchestration  
**Status Badge**: In Development  
**Category**: AI Infrastructure  
**Market**: AI Orchestration ($5B TAM)

---

### Description

Enterprise AI agent orchestration system that manages development, research, and planning agents with self-improving capabilities. The system coordinates multiple AI agents across four departments (Executive, Development, Research, Planning) and serves as the foundation for all Magnolia Cloud AI-powered products.

---

### Key Features

- Agent state machine (FSM) with lifecycle management
- NATS-based agent coordination for real-time messaging
- Learning system with pattern recognition and auto-reflection
- Built-in web dashboard for monitoring and control
- Multi-provider support (Claude, OpenAI, Gemini, Ollama)
- Advanced memory systems (cognitive, episodic, long-term, working)
- RAG integration with context injection
- Comprehensive testing (9,780 tests across 385 files)

---

### Technology

- TypeScript/Node.js 18+
- SQLite for learning database
- NATS for agent coordination
- Express.js for dashboard
- Test coverage: 26.85%

---

### Current Status

In active development. Requires thorough development, review, and testing before production readiness. Currently used as foundation for Magnolia-Marketing and Magnolia-Finance (also in development).

---

### Competitive Advantages

- Self-improving agents (unique learning system)
- Extensive testing in progress
- Built-in dashboard (not available in competitors)
- Multi-provider support (not vendor-locked)

**Development Requirements**: Requires thorough development, review, and testing before production readiness.

---

### Revenue Model

Enterprise licensing ($500-$2,500/month), professional services ($150-$250/hour), support contracts ($2,000-$10,000/year)

---

### Call to Action

"Learn More" or "Contact Us"

---

## Product 2: MSS (Magnolia Secure Server)

### Header Section
**Product Name**: MSS - Magnolia Secure Server  
**Status Badge**: In Testing  
**Category**: Cybersecurity  
**Market**: Server Security ($15B TAM)

---

### Description

Lightweight, Go-based firewall and intrusion prevention system that monitors log files for security threats and automatically blocks malicious IPs using nftables. Designed to complement existing security tools (ModSecurity, cPHulk, Fail2Ban) rather than replace them.

---

### Key Features

- Real-time log monitoring
- Automatic IP blocking based on configurable failure thresholds
- Temporary bans with configurable duration
- Port and IP whitelisting
- Daemon mode with PID file management
- Structured logging
- systemd integration
- YAML-based configuration

---

### Technology

- Go 1.21+ (tested with 1.21, 1.22, 1.23, 1.25)
- nftables for modern firewall integration
- YAML configuration
- Minimal resource footprint

---

### Current Status

Local Docker Testing phase, Sprint 2 validation complete (70%, all 5,504 tests passing). Next milestone: Sprint 3 (Jan 29 - Feb 11, 2026) - Performance & Load Testing.

---

### Competitive Advantages

- Go-based (faster, lower resource usage than Python alternatives)
- nftables integration (modern vs legacy iptables)
- Integration focus (complements existing tools)
- Simple YAML configuration
- Lightweight architecture

---

### Revenue Model

Per-server licensing ($49-$99/server/year), enterprise licensing ($2,499/year unlimited), support contracts ($500-$2,000/year)

---

## Product 3: MSS-AI

### Header Section
**Product Name**: MSS-AI  
**Status Badge**: In Development  
**Category**: AI Security  
**Market**: AI Security Tools ($8B TAM)

---

### Description

Enterprise self-hosted AI multi-agent system for Linux system administration, security auditing, and automation. Built on MSS security infrastructure with enterprise-grade security (mTLS, JWT, audit logging) and OpenAI-compatible API.

---

### Key Features

- Self-hosted AI (complete data privacy)
- Enterprise security (mTLS, JWT, trust tiers, audit logging)
- Multi-agent system: 4 specialized agents with 46 tools
  - EchoAgent (2 tools): Testing and demonstrations
  - SysAdminAgent (16 tools): System monitoring, service management
  - TestingAgent (8 tools): API testing, load testing
  - SecurityAgent (11 tools): Security auditing, certificate validation
- OpenAI-compatible API (/v1/chat/completions)
- VSCode Continue.dev integration
- High performance: 100+ tokens/sec on NVIDIA T4 GPU
- Cost-effective: $135/month AWS cost (vs $1000s for cloud AI)

---

### Technology

- Go 1.22+ (API server)
- Python (vLLM inference engine)
- DeepSeek-Coder 33B (GPTQ Q4) - 15GB VRAM
- AWS EC2 g4dn.xlarge infrastructure
- Terraform for infrastructure

---

### Current Status

Phase 4 Development (Week 7 complete). Security Agent with 11 tools complete. Next: Maintenance Agent (Week 8-9), VSCode integration.

---

### Competitive Advantages

- Self-hosted (data never leaves infrastructure)
- Enterprise-grade security (mTLS, audit logging)
- Multi-agent system with specialized tools
- Cost-effective ($135/month vs $1000s for commercial AI)
- Security operations focus

---

### Revenue Model

Self-hosted licensing ($199-$999/month), managed cloud ($299/month), professional services ($150-$250/hour)

---

## Product 4: MAH (Magnolia Auto Host)

### Header Section
**Product Name**: MAH - Magnolia Auto Host  
**Status Badge**: PreAlpha  
**Category**: Hosting Management  
**Market**: Web Hosting Management ($10B TAM)

---

### Description

Complete hosting stack replacement - open-source alternative to WHMCS + cPanel + WHM built in pure Go. Provides billing portal, control panel, and VM orchestration in a single integrated platform.

---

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

---

### Technology

- Go 1.21+
- templ (type-safe HTML templates)
- HTMX, Tailwind CSS (frontend)
- Chi router
- sqlc (SQLite/PostgreSQL)
- Asynq (Redis) for job queue
- Packer, cloud-init for deployment

---

### Current Status

PreAlpha (0.2.0-prealpha). Core functionality implemented (billing, invoicing, service provisioning, domain registration, SSL certificates, VM orchestration, multi-provider support). Not production-tested.

---

### Competitive Advantages

- All-in-one solution (billing + control panel + orchestration)
- Open source (no vendor lock-in)
- Modern technology stack (Go, HTMX, Tailwind)
- Multi-provider VM support
- 30-50% cost savings vs WHMCS+cPanel

---

### Revenue Model

SaaS subscription ($49-$499/month based on client count), professional services ($100-$200/hour), marketplace commission (20-30%)

---

## Product 5: Magnolia-Marketing

### Header Section
**Product Name**: Magnolia-Marketing  
**Status Badge**: In Development  
**Category**: Marketing Automation  
**Market**: Marketing Automation ($25B TAM)

---

### Description

AI-powered marketing orchestration platform with 5 specialized agents for campaign planning, SEO, content generation, analytics, and campaign management. Built on magnolia-orchestration foundation.

---

### Key Features

**5 Specialized Agents**:
- Marketing Agent: Campaign planning, content strategy, brand consistency
- SEO Agent: Content optimization, keyword research, SEO auditing
- Content Agent: Content generation, editing, approval workflows
- Analytics Agent: Performance tracking, reporting, insights
- Campaign Agent: Campaign orchestration, scheduling, execution

**Foundation Features** (from magnolia-orchestration):
- AI Harness Framework
- Memory Systems
- Learning System
- Agent Coordination
- RAG Integration
- Observability

---

### Technology

- TypeScript/Node.js 18+
- Extends magnolia-orchestration framework
- AI Provider API keys (Claude, OpenAI, Gemini)

---

### Current Status

In active development. All 5 agents implemented but require thorough development, review, and testing before production readiness.

---

### Competitive Advantages

- Multi-agent system (specialized agents)
- Learning system (continuous improvement)
- Built on proven orchestration framework
- Comprehensive coverage (SEO + content + analytics + campaigns)

---

### Revenue Model

SaaS subscription ($199-$2,499/month), content credits ($0.10-$1.00 per piece), professional services ($150-$300/hour)

---

## Product 6: Magnolia-Finance

### Header Section
**Product Name**: Magnolia-Finance  
**Status Badge**: In Development  
**Category**: Business Services  
**Market**: Business Services ($5B TAM)

---

### Description

AI-powered funding preparation platform with 6 specialized agents for grant research, grant writing, business finance, business planning, funding analysis, and financial presentations. Built on magnolia-orchestration foundation.

---

### Key Features

**6 Specialized Agents**:
- Grant Research Agent: Finding and evaluating funding opportunities, eligibility evaluation, deadline tracking
- Grant Writing Agent: Drafting grant proposals, writing narratives, compiling application materials
- Business Finance Agent: Financial analysis, budgeting, forecasting, financial modeling, cash-flow analysis
- Business Plan Agent: Comprehensive business plan creation with financial projections and market analysis
- Funding Agent: Research and analysis of various funding sources (grants, loans, equity, etc.)
- Presentation Agent: Financial presentations and pitch deck creation

**Foundation Features** (from magnolia-orchestration):
- AI Harness Framework
- Memory Systems
- Learning System
- Agent Coordination
- RAG Integration
- Observability

---

### Technology

- TypeScript/Node.js 18+
- TypeScript 5.9+
- Extends magnolia-orchestration framework
- AI Provider API keys (Claude, OpenAI, Gemini)

---

### Current Status

In active development. All 6 agents implemented but require thorough development, review, and testing before production readiness.

---

### Competitive Advantages

- Multi-agent system for comprehensive coverage
- Grant research + writing + business planning in one platform
- Learning system for quality improvement
- Built on proven orchestration framework

---

### Revenue Model

SaaS subscription ($99-$1,499/month), per-project fees ($99-$999 per project), success fees (1-5% of funding secured, optional)

---

## Product 7: mss-suite

### Header Section
**Product Name**: mss-suite  
**Status Badge**: In Development  
**Category**: Deployment  
**Market**: Included with MSS/MSS-AI

---

### Description

Unified installer for Magnolia security applications providing single-command deployment of MSS and MSS-AI with shared configuration, security infrastructure, and management.

---

### Key Features

- Single-command installation
- Pre-integrated components (MSS + MSS-AI)
- Shared security infrastructure (TLS certificates, JWT secrets)
- Unified management interface
- Health checks and diagnostics
- Upgrade and uninstall scripts
- Combined MSS+MAH deployment support

---

### Technology

- Bash installation scripts
- systemd service management
- Docker support (optional)

---

### Current Status

In active development. Installer requires thorough development, review, and testing before production readiness.

---

### Competitive Advantages

- Single-command installation
- Pre-configured integration
- Shared security infrastructure
- Bundle pricing advantages

---

### Revenue Model

Included with MSS + MSS-AI bundle (15-20% discount), installation services ($500-$2,000 one-time), managed services ($200-$1,000/month)

---

## Product 8: Planner

### Header Section
**Product Name**: Planner  
**Status Badge**: In Development  
**Category**: Project Management  
**Market**: Internal tool

---

### Description

Central planning hub for coordinating work across the Magnolia ecosystem with Claude Code integration. Provides distributed plan management with master plans and repository copies.

---

### Key Features

- Master plan management
- Distributed plans (master + repo copies)
- Plan synchronization
- Claude Code skills:
  - `/standup` - Check status of all active plans
  - `/create-plan` - Brainstorm and create new distributed plan
  - `/sync-plans` - Reconcile master with repo copies

---

### Technology

- Markdown documentation
- Claude Code integration
- Git for version control

---

### Current Status

In active development. Requires thorough development, review, and testing before production readiness.

---

### Competitive Advantages

- Claude Code integration
- Distributed plan management
- Multi-repository coordination

---

### Revenue Model

Internal tool (no direct monetization planned)

---

## Ecosystem Integration Section

### Title: "How Products Work Together"

**Integration Architecture**:
- **magnolia-orchestration** serves as the foundation for all AI-powered products (Marketing, Finance)
- **MSS** provides security infrastructure for MSS-AI and can integrate with MAH
- **mss-suite** provides unified deployment for security products
- **MAH** can integrate with MSS for security management
- **Planner** coordinates work across all components

**Cross-Sell Opportunities**:
- MSS customers → MSS-AI (AI security assistant)
- MSS/MSS-AI customers → mss-suite (unified deployment)
- MAH customers → MSS (security for hosting)
- magnolia-orchestration customers → Marketing/Finance agents
- All customers → Ecosystem bundle (discount pricing)

---

**Last Updated**: 2026-01-07  
**Status**: Content ready for web implementation  
**Source**: Phase 2 Business Plan Section 5

