# Magnolia Cloud - Visual Assets Inventory

**Last Updated**: 2026-01-08  
**Purpose**: Complete inventory of all visual and marketing assets

---

## LOGO & BRANDING

| Asset | Path | Format | Description |
|-------|------|--------|-------------|
| Primary Logo | `funding-research/phase4-marketing-materials/branding/logo/magnolia-cloud-logo.svg` | SVG | Full color logo with cloud icon |
| White Logo | `funding-research/phase4-marketing-materials/branding/logo/magnolia-cloud-logo-white.svg` | SVG | White version for dark backgrounds |
| Favicon | `funding-research/phase4-marketing-materials/branding/logo/favicon.svg` | SVG | Browser favicon (magnolia flower) |

### Brand Colors
- **Primary**: #1e3a8a (Deep Blue)
- **Secondary**: #3b82f6 (Bright Blue)
- **Accent**: #10b981 (Green)
- **Dark**: #1e293b (Slate Dark)
- **Light**: #f8fafc (Slate Light)
- **Text**: #334155 (Slate Text)

---

## DIAGRAMS

| Asset | Path | Format | Description |
|-------|------|--------|-------------|
| Ecosystem Architecture | `funding-research/phase4-marketing-materials/assets/diagrams/ecosystem-architecture.svg` | SVG | 4-layer ecosystem overview |
| Technology Stack | `funding-research/phase4-marketing-materials/assets/diagrams/technology-stack.svg` | SVG | Languages, frameworks, databases |
| Product Roadmap | `funding-research/phase4-marketing-materials/assets/diagrams/product-roadmap.svg` | SVG | 2026 quarterly roadmap |
| Business Model | `funding-research/phase4-marketing-materials/assets/diagrams/business-model.svg` | SVG | Revenue streams, markets, value proposition |
| Market Opportunity | `funding-research/phase4-marketing-materials/assets/diagrams/market-opportunity.svg` | SVG | TAM/SAM/SOM visualization |

---

## ICONS

| Asset | Path | Format | Description |
|-------|------|--------|-------------|
| AI Orchestration | `funding-research/phase4-marketing-materials/assets/icons/ai-orchestration.svg` | SVG | Brain with connection nodes |
| Security | `funding-research/phase4-marketing-materials/assets/icons/security.svg` | SVG | Shield with lock |
| Hosting | `funding-research/phase4-marketing-materials/assets/icons/hosting.svg` | SVG | Server stack |
| Automation | `funding-research/phase4-marketing-materials/assets/icons/automation.svg` | SVG | Interlocking gears |
| Veteran-Owned | `funding-research/phase4-marketing-materials/assets/icons/veteran-owned.svg` | SVG | Star with V and ribbon |
| Cost Savings | `funding-research/phase4-marketing-materials/assets/icons/cost-savings.svg` | SVG | Dollar sign with savings indicator |

---

## PRESENTATIONS (PPTX)

| Asset | Path | Slides | Description |
|-------|------|--------|-------------|
| Company Overview | `shareable-documents/presentations/Magnolia_Cloud_Overview.pptx` | 10 | Complete company and ecosystem overview |
| Investor Pitch | `shareable-documents/presentations/Magnolia_Cloud_Investor_Pitch.pptx` | 8 | Investment opportunity deck |
| Capability Statement | `shareable-documents/presentations/Magnolia_Cloud_Capability_Statement.pptx` | 6 | Federal/state contracting capability statement |

---

## DOCUMENTS (TXT - Shareable)

| Asset | Path | Description |
|-------|------|-------------|
| Ecosystem Overview | `shareable-documents/ECOSYSTEM_OVERVIEW.txt` | Complete ecosystem description |
| Company Overview | `shareable-documents/COMPANY_OVERVIEW.txt` | Company profile and background |
| Capability Statement | `shareable-documents/CAPABILITY_STATEMENT.txt` | Full capability statement |
| Business Plan Summary | `shareable-documents/BUSINESS_PLAN_EXECUTIVE_SUMMARY.txt` | Executive summary for investors |

---

## PDF DOCUMENTS

| Asset | Path | Description |
|-------|------|-------------|
| Capability Statement PDF | `shareable-documents/capability-statements/Magnolia_Cloud_Capability_Statement.pdf` | Professional PDF format |
| Overview PDFs | `shareable-documents/overviews/` | Various overview documents |

---

## GENERATOR SCRIPTS

| Script | Path | Purpose |
|--------|------|---------|
| Presentations | `scripts/generate-presentations.cjs` | Generate all PPTX presentations |
| PDFs | `scripts/generate-overview-pdfs.cjs` | Generate PDF documents |
| Capability Statement | `scripts/generate-capability-pdf-v2.cjs` | Capability statement PDF |
| SBIR Budget | `scripts/generate-sbir-budget.cjs` | SBIR budget generator |
| All Documents | `scripts/generate-all.cjs` | Generate all documents at once |

---

## USAGE NOTES

### Regenerating Presentations
```bash
npm run generate:presentations
# Or individually:
node scripts/generate-presentations.cjs investor
node scripts/generate-presentations.cjs capability
node scripts/generate-presentations.cjs overview
```

### Regenerating All Documents
```bash
npm run generate:all
```

### Brand Guidelines
- Always use the defined brand colors
- Primary logo on light backgrounds, white logo on dark
- Maintain consistent font usage (system fonts for accessibility)
- Icons can be used at any size (vector SVG)

---

## ASSET QUALITY CHECKLIST

| Category | Items | Quality | Notes |
|----------|-------|---------|-------|
| Logos | 3 | ✅ Good | Clean SVG vectors |
| Diagrams | 5 | ✅ Good | Informative, brand-consistent |
| Icons | 6 | ✅ Good | Simple, professional |
| Presentations | 3 | ✅ Good | Comprehensive content |
| Documents | 4 | ✅ Good | Complete information |

---

**Generated**: 2026-01-08
