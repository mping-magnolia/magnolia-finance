# Phase 4: Technical Research

**Date**: 2026-01-07  
**Status**: IN PROGRESS  
**Purpose**: Identify technical requirements and available resources

---

## Available Technology Stack

### Magnolia Cloud's Existing Stack

Based on Phase 1 technology documentation, Magnolia Cloud has expertise in:

**Backend**:
- Go 1.21+ (MSS, MSS-AI, MAH)
- TypeScript/Node.js 18+ (magnolia-orchestration, Marketing, Finance)
- Express.js (API servers)

**Frontend**:
- HTMX (dynamic HTML)
- Tailwind CSS (styling)
- templ (type-safe HTML templates)

**Infrastructure**:
- Docker (containerization)
- systemd (service management)
- AWS (cloud infrastructure)
- Terraform (infrastructure as code)

**Databases**:
- SQLite (development)
- PostgreSQL (production)
- Redis (caching, job queues)

---

## Website Technology Options

### Option 1: Use Magnolia Cloud Stack (Recommended)

**Advantages**:
- ✅ Leverages existing expertise (VP of IT)
- ✅ Consistent with company technology
- ✅ No new technology to learn
- ✅ Can demonstrate company capabilities
- ✅ Cost-effective (internal development)

**Technology Stack**:
- **Backend**: Go + Chi router (like MAH)
- **Frontend**: HTMX + Tailwind CSS + templ (like MAH)
- **Database**: SQLite (simple) or PostgreSQL (if needed)
- **Hosting**: AWS or similar
- **Deployment**: Docker or direct binary

**Estimated Cost**: $0-$50/month (hosting only)
**Estimated Time**: 2-3 weeks (with VP of IT expertise)

---

### Option 2: Static Site Generator

**Options**:
- Hugo (Go-based)
- Jekyll (Ruby-based)
- Next.js (React-based)
- Astro (multi-framework)

**Advantages**:
- ✅ Fast loading
- ✅ Easy deployment
- ✅ Low hosting costs
- ✅ Good SEO

**Disadvantages**:
- ❌ Less dynamic functionality
- ❌ May require learning new tools

**Estimated Cost**: $0-$20/month
**Estimated Time**: 1-2 weeks

---

### Option 3: Traditional CMS

**Options**:
- WordPress
- Drupal
- Custom CMS

**Advantages**:
- ✅ Easy content management
- ✅ Many plugins available

**Disadvantages**:
- ❌ Higher hosting costs
- ❌ Security maintenance
- ❌ May not align with company tech stack

**Estimated Cost**: $20-$100/month
**Estimated Time**: 2-4 weeks

---

## Recommendation

**Recommended**: Option 1 - Use Magnolia Cloud Stack

**Rationale**:
1. Leverages existing VP of IT expertise
2. Demonstrates company capabilities
3. Consistent with company technology
4. Cost-effective
5. Professional appearance possible with Tailwind CSS

**Implementation Approach**:
- Use MAH as reference (similar structure)
- Go backend with Chi router
- HTMX + Tailwind CSS frontend
- templ for type-safe templates
- Simple SQLite database (if needed)
- Docker deployment

---

## Hosting Options

### Option 1: AWS (Recommended)

**Services**:
- EC2 (virtual server)
- S3 + CloudFront (static hosting)
- Route 53 (DNS)
- ACM (SSL certificates)

**Cost**: $10-$50/month
**Advantages**: Scalable, professional, company already uses AWS

---

### Option 2: DigitalOcean

**Services**:
- Droplet (virtual server)
- Spaces (object storage)
- Load Balancer

**Cost**: $5-$20/month
**Advantages**: Simple, cost-effective

---

### Option 3: GitHub Pages / Netlify / Vercel

**Services**:
- Static site hosting
- Free SSL
- CDN

**Cost**: $0-$20/month
**Advantages**: Free tier available, easy deployment

---

## Domain Configuration

**Domain**: magnoliacloud.net (mentioned in documents)

**Requirements**:
- DNS configuration
- SSL/TLS certificate (Let's Encrypt free)
- Email setup (optional)

**Cost**: $10-$15/year (domain registration)

---

## Development Environment

**Requirements**:
- Go 1.21+ installed
- Node.js 18+ (if using any Node tools)
- Git for version control
- Docker (optional, for deployment)

**Setup Time**: 1-2 hours (if not already set up)

---

## Deployment Pipeline

**Options**:
1. **Manual**: Build and deploy binary
2. **Docker**: Container-based deployment
3. **CI/CD**: GitHub Actions or similar

**Recommendation**: Start with Docker, add CI/CD later if needed

---

## Technical Requirements Summary

### Minimum Requirements

- ✅ 6 static pages (can be dynamic if needed)
- ✅ Contact form (can use HTMX)
- ✅ Responsive design (Tailwind CSS)
- ✅ SSL/TLS certificate
- ✅ Fast loading (< 3 seconds)
- ✅ Mobile-friendly

### Nice-to-Have Features

- Analytics integration (Google Analytics)
- SEO optimization
- Blog section (future)
- Newsletter signup (future)

---

## Next Steps

1. ✅ Technical research complete
2. 🔄 Design research (in progress)
3. ⏸️ Resource research (pending)
4. ⏸️ Requirements research (pending)

---

**Last Updated**: 2026-01-07  
**Status**: Technical research complete, design research in progress

