# Technology Stack Page Content - magnoliacloud.net

**Source**: Phase 1 Technology Stack Documentation  
**Status**: READY FOR WEB IMPLEMENTATION

---

## Page Header

**Title**: "Built on Modern Technology"  
**Subtitle**: "Modern Technology Stack for Enterprise Solutions"

**Introduction**: "The Magnolia Cloud Ecosystem is built on modern technologies emphasizing performance, scalability, and innovation. The stack leverages Go for high-performance backend services, TypeScript for AI orchestration, and modern frontend technologies. All products are in active development."

---

## Technology Overview Section

### Section Title: "Technology Philosophy"

**Introduction**: "Our technology stack emphasizes modern technologies that provide performance advantages, maintainability benefits, and scalability. We prioritize open-source solutions, cloud-native architecture, and developer-friendly tools. All products using this stack are in active development."

**Key Principles**:
- **Performance**: Go for high-performance backend services
- **Modern Web**: TypeScript for type safety and modern development
- **AI Integration**: AI agents and machine learning throughout
- **Scalability**: Cloud-ready architecture
- **Security**: Built-in security best practices
- **Developer Experience**: Modern frameworks and tools

---

## Programming Languages Section

### Section Title: "Programming Languages"

**Go** (1.21-1.25)
- **Components**: MSS, MSS-AI, MAH
- **Purpose**: Backend services, security, hosting
- **Advantages**: High performance, low resource usage, modern language

**TypeScript** (5.9+)
- **Components**: magnolia-orchestration, Marketing, Finance
- **Purpose**: AI orchestration, agents
- **Advantages**: Type safety, modern features, extensive ecosystem

**Python** (3.x)
- **Components**: MSS-AI (vLLM inference engine)
- **Purpose**: AI inference engine
- **Advantages**: AI/ML ecosystem, vLLM integration

**Bash**
- **Components**: mss-suite
- **Purpose**: Installation scripts
- **Advantages**: Shell scripting, deployment automation

**Markdown**
- **Components**: Planner
- **Purpose**: Documentation, plans
- **Advantages**: Human-readable, version control friendly

---

## Frameworks and Libraries Section

### Section Title: "Frameworks and Libraries"

**Backend Frameworks**:
- **Express.js**: Dashboard API server (magnolia-orchestration)
- **Chi**: HTTP router (MAH)
- **templ**: Type-safe HTML templates (MAH)

**Frontend Technologies**:
- **HTMX**: Dynamic frontend without complex JavaScript (MAH)
- **Tailwind CSS**: Utility-first CSS framework (MAH)

**AI/ML**:
- **vLLM**: AI inference engine (MSS-AI)
- **Ollama**: Local model execution (magnolia-orchestration)

**Testing**:
- **Vitest**: Test framework (magnolia-orchestration)
- **Playwright**: E2E testing
- **fast-check**: Property testing

---

## Databases Section

### Section Title: "Data Storage"

**SQLite**
- **Components**: magnolia-orchestration, MAH
- **Purpose**: Local data storage
- **Advantages**: Lightweight, file-based, embedded

**PostgreSQL**
- **Components**: MAH (optional)
- **Purpose**: Production database
- **Advantages**: Robust, scalable, ACID-compliant

**Better-SQLite3**
- **Components**: magnolia-orchestration
- **Purpose**: Learning system database
- **Advantages**: Node.js integration, performance

**Redis**
- **Components**: magnolia-orchestration, MAH
- **Purpose**: Caching, job queue
- **Advantages**: Fast, in-memory, pub/sub

---

## Message Queues and Coordination Section

### Section Title: "Agent Coordination and Messaging"

**NATS**
- **Components**: magnolia-orchestration
- **Purpose**: Agent coordination
- **Advantages**: Lightweight, fast, pub/sub

**Redis (Asynq)**
- **Components**: MAH
- **Purpose**: Background job processing
- **Advantages**: Reliable, scalable, job queue

---

## Infrastructure Section

### Section Title: "Infrastructure and Deployment"

**Containerization**:
- **Docker**: Containerization for all components
- **Advantages**: Consistent environments, easy deployment

**Service Management**:
- **systemd**: Service management (MSS, MSS-AI, mss-suite)
- **Advantages**: Linux standard, reliable, boot integration

**Security**:
- **nftables**: Linux firewall (MSS)
- **Advantages**: Modern, efficient, powerful

**Cloud Infrastructure**:
- **Terraform**: AWS infrastructure as code (MSS-AI)
- **AWS EC2**: Cloud infrastructure
- **Advantages**: Scalable, reliable, cost-effective

**Deployment**:
- **Packer**: VM image building (MAH)
- **cloud-init**: Cloud initialization (MAH)
- **Advantages**: Automated, reproducible, efficient

---

## Technology Advantages Section

### Section Title: "Why Our Technology Stack?"

**Performance**:
- Go provides high-performance backend services
- Low resource usage compared to alternatives
- Efficient architecture

**Modern Development**:
- TypeScript for type safety and modern features
- Modern frameworks (HTMX, Tailwind CSS)
- Developer-friendly tools

**AI Integration**:
- AI agents throughout the ecosystem
- Self-hosted AI capabilities (MSS-AI)
- Multi-provider AI support

**Scalability**:
- Cloud-ready architecture
- Horizontal scaling support
- Microservices-friendly

**Security**:
- Built-in security best practices
- Enterprise-grade security features
- Modern security tools (nftables, mTLS, JWT)

**Open Source**:
- Open-source core components
- No vendor lock-in
- Community-driven development

---

## Component-Specific Technology Section

### magnolia-orchestration Technology Stack

**Runtime**:
- Node.js 18+
- TypeScript 5.9+

**Core Dependencies**:
- @anthropic-ai/sdk: Claude AI integration
- @google/generative-ai: Gemini AI integration
- openai: OpenAI integration
- better-sqlite3: SQLite database
- nats: Agent coordination
- express: Dashboard server
- winston: Logging
- zod: Schema validation

**Testing**:
- vitest: Test framework
- @vitest/coverage-v8: Coverage
- supertest: API testing
- @playwright/test: E2E testing
- @faker-js/faker: Test data
- fast-check: Property testing

---

### MSS Technology Stack

**Language**: Go 1.21+

**Key Libraries**:
- nftables integration
- YAML configuration
- systemd integration
- Structured logging

**Infrastructure**:
- Linux-based
- systemd service
- Docker support

---

### MSS-AI Technology Stack

**Backend**: Go 1.22+ (API server)

**AI Engine**: Python (vLLM)
- DeepSeek-Coder 33B (GPTQ Q4)
- 15GB VRAM requirement
- 100+ tokens/sec performance

**Infrastructure**:
- AWS EC2 g4dn.xlarge
- Terraform for infrastructure as code

**Security**:
- mTLS
- JWT authentication
- Audit logging

---

### MAH Technology Stack

**Backend**: Go 1.21+

**Frontend**:
- templ: Type-safe HTML templates
- HTMX: Dynamic frontend
- Tailwind CSS: Styling

**Backend Framework**:
- Chi router
- sqlc: SQL code generation

**Infrastructure**:
- SQLite/PostgreSQL
- Asynq (Redis) for job queue
- Packer for VM images
- cloud-init for configuration

---

## SEO Meta Information

**Page Title**: "Technology Stack - Magnolia Cloud LLC | Modern Enterprise Software"

**Meta Description**: "Magnolia Cloud is built on modern technology: Go for performance, TypeScript for AI orchestration, and modern frontend technologies. Scalable and secure. All products in active development."

**Keywords**:
- Technology stack
- Go programming
- TypeScript
- AI orchestration
- Modern web technologies
- Enterprise software
- Cloud-native architecture

---

**Last Updated**: 2026-01-07  
**Status**: Content ready for web implementation  
**Source**: Phase 1 Technology Stack Documentation

