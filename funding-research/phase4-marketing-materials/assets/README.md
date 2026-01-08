# Magnolia Cloud Visual Assets

**Created**: 2026-01-08  
**Status**: Initial diagrams complete

---

## Diagrams

### 1. Ecosystem Architecture Diagram
**File**: `diagrams/ecosystem-architecture.svg`  
**Size**: 800x600px  
**Purpose**: Shows the 4-layer architecture with 8 products

**Layers Shown**:
- AI Orchestration Layer (magnolia-orchestration, Marketing, Finance)
- Security Layer (MSS, MSS-AI, mss-suite)
- Hosting Layer (MAH)
- Planning Layer (Planner)

**Color Coding**:
- Blue: AI Orchestration products
- Yellow/Orange: Security products
- Green: Hosting products
- Purple: Planning products

---

### 2. Technology Stack Diagram
**File**: `diagrams/technology-stack.svg`  
**Size**: 900x650px  
**Purpose**: Shows all technologies used across the ecosystem

**Sections**:
- Programming Languages (Go, TypeScript, Python, Bash, Markdown)
- Frameworks & Libraries (Express, Chi, templ, HTMX, Tailwind, vLLM)
- Data Storage (SQLite, PostgreSQL, Redis, NATS)
- Infrastructure (Docker, systemd, Terraform, AWS)
- Testing & Quality (Vitest, Playwright, fast-check, Supertest)
- AI Integration (Ollama, OpenAI, Anthropic, Google AI)

**Color Coding**:
- Green: Go technologies
- Blue: TypeScript/JavaScript
- Yellow: Python/AI
- Purple: Other languages
- Pink: Databases
- Indigo: Infrastructure

---

## Usage

### Web Implementation
```html
<img src="/assets/diagrams/ecosystem-architecture.svg" alt="Magnolia Cloud Ecosystem Architecture" />
<img src="/assets/diagrams/technology-stack.svg" alt="Magnolia Cloud Technology Stack" />
```

### Presentations
- Export as PNG at 2x resolution for presentations
- Use SVG directly if presentation software supports it

### Documents
- Include in capability statements and product materials
- Export to PNG for PDF documents

---

## Design System Compliance

All diagrams follow the Magnolia Cloud Design System:

- **Primary Colors**: Navy Blue (#1e3a8a), Light Blue (#3b82f6)
- **Accent Colors**: Slate Gray (#64748b)
- **Typography**: System font stack
- **Background**: Light Gray (#f8fafc)
- **Borders**: Light borders (#e2e8f0)

---

## Future Diagrams Needed

- [ ] Product integration flow diagram
- [ ] Deployment architecture diagram
- [ ] Security architecture diagram
- [ ] Data flow diagram

---

**Last Updated**: 2026-01-08

