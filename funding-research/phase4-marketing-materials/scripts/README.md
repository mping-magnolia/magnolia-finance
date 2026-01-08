# Marketing Materials Generation Scripts

This directory contains Node.js scripts to generate professional marketing documents for Magnolia Cloud LLC.

## Prerequisites

```bash
npm install
```

Required dependencies:
- `pptxgenjs` - PowerPoint generation
- `puppeteer` - PDF generation via headless Chrome
- `marked` - Markdown parsing (optional)

## Scripts

### Generate All Documents
```bash
node generate-all.js
```
Runs all generators in sequence.

### Individual Generators

| Script | Output | Description |
|--------|--------|-------------|
| `generate-presentation.js` | Company-Overview.pptx | 10-slide company overview |
| `generate-investor-pitch.js` | Investor-Pitch.pptx | 14-slide investor pitch deck |
| `generate-capability-statement.js` | Capability-Statement.pdf | 2-page capability statement |
| `generate-product-onepagers.js` | 8 x OnePager.pdf | Individual product one-pagers |

### Usage Examples

```bash
# Generate company overview presentation
node generate-presentation.js

# Generate investor pitch deck
node generate-investor-pitch.js

# Generate capability statement PDF
node generate-capability-statement.js

# Generate all 8 product one-pagers
node generate-product-onepagers.js

# Generate everything
node generate-all.js
```

## Output Location

All generated files are placed in `../output/`:
```
output/
├── Magnolia-Cloud-Company-Overview.pptx
├── Magnolia-Cloud-Investor-Pitch.pptx
├── Magnolia-Cloud-Capability-Statement.pdf
└── product-one-pagers/
    ├── magnolia-orchestration-OnePager.pdf
    ├── MSS-OnePager.pdf
    ├── MSS-AI-OnePager.pdf
    ├── MAH-OnePager.pdf
    ├── Magnolia-Marketing-OnePager.pdf
    ├── Magnolia-Finance-OnePager.pdf
    ├── mss-suite-OnePager.pdf
    └── Planner-OnePager.pdf
```

## Design System

All documents use consistent branding:
- **Primary Navy**: #1e3a8a
- **Primary Light Blue**: #3b82f6
- **Accent Slate**: #64748b
- **Font**: Arial

## Updating Content

To modify document content, edit the corresponding script:
- Product data is defined in `generate-product-onepagers.js`
- Financial projections are in `generate-investor-pitch.js`
- Company info is in all scripts (keep consistent)

## Contact

Magnolia Cloud LLC  
Email: mping@magnoliacloud.net  
Website: magnoliacloud.net  
UEI: QP29PKEBT8F4
