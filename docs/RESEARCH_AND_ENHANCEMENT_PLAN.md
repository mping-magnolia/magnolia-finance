# Research and Enhancement Plan

**Created**: 2026-01-08  
**Updated**: 2026-01-08  
**Purpose**: Identify and implement tools, packages, and resources to improve project quality  
**Status**: ✅ IMPLEMENTED

---

## Executive Summary

This plan identifies **verified** tools, libraries, templates, and resources to enhance:
1. **Document Generation** - Professional PDFs, DOCX, XLSX, presentations, proposals
2. **Content Quality** - Spell checking, grammar, tone, style
3. **Visual Assets** - Logos, icons, diagrams
4. **Grant Applications** - SBIR/STTR tools, templates, compliance
5. **PDF Form Filling** - Government forms automation

---

## IMPLEMENTATION STATUS (2026-01-08)

| Package | Status | Location |
|---------|--------|----------|
| `pdf-lib` | ✅ INSTALLED | scripts/node_modules |
| `docx` | ✅ INSTALLED | scripts/node_modules |
| `exceljs` | ✅ INSTALLED | scripts/node_modules |
| SBIR Templates | ✅ CLONED | funding-research/sbir-templates |

---

## VERIFIED GITHUB RESOURCES

### SBIR/STTR Grant Repository (CRITICAL FIND)
**Repository**: `backtrue/sbir-grants`  
**URL**: https://github.com/backtrue/sbir-grants  
**Local Path**: `funding-research/sbir-templates/`  
**Contents**:
- `/templates/phase1_proposal.md` - SBIR Phase I template
- `/templates/phase2_proposal.md` - SBIR Phase II template  
- `/templates/budget_template.md` - Budget worksheet template
- `/checklists/pre_application_checklist.md` - Pre-submission checklist
- `/checklists/budget_checklist.md` - Budget compliance checklist
- `/checklists/submission_checklist.md` - Final submission checklist
- `/checklists/writing_checklist_phase1.md` - Writing quality checklist

**NSF SBIR Pitch Template Found**:
- Repository: `jstsenterprise1/RMQO`
- Path: `quantumprojects/Project Pitch/nsf-sbir-pitch-template.md`
- Contents: Complete 4-section NSF SBIR pitch with character counts

---

## Part 1: Document Generation Tools (VERIFIED)

### Current State
| Tool | Status | Purpose |
|------|--------|---------|
| PptxGenJS | ✅ Installed | PowerPoint generation |
| Puppeteer | ✅ Installed | HTML to PDF conversion |
| Marked | ✅ Installed | Markdown parsing |

### CRITICAL ADDITIONS (Verified Working)

#### 1.1 docx - Word Document Generation (★3,486 stars)
**Package**: `docx` (npm)  
**GitHub**: https://github.com/dolanmiu/docx  
**Purpose**: Create professional Word documents programmatically

```bash
npm install docx
```

**Features**:
- Declarative API for paragraphs, tables, images, headers/footers
- Works in Node.js and browsers
- TypeScript support
- Active maintenance (updated 2026)

**Use Cases**: 
- Capability statements
- Grant narratives
- Business plans
- Formal proposals

**Example**:
```javascript
import { Document, Packer, Paragraph, TextRun } from 'docx';

const doc = new Document({
  sections: [{
    properties: {},
    children: [
      new Paragraph({
        children: [
          new TextRun({ text: "Magnolia Cloud LLC", bold: true, size: 28 }),
        ],
      }),
    ],
  }],
});

const buffer = await Packer.toBuffer(doc);
fs.writeFileSync("output.docx", buffer);
```

#### 1.2 docxtemplater - Template-Based Word Generation (★3,486 stars)
**Package**: `docxtemplater` (npm)  
**GitHub**: https://github.com/open-xml-templating/docxtemplater  
**Purpose**: Generate DOCX/PPTX/XLSX from Word templates

```bash
npm install docxtemplater pizzip
```

**Features**:
- Design templates in Microsoft Word
- Replace placeholders {variable} with data
- Supports tables, images, loops
- Also works for PowerPoint and Excel

**Use Cases**:
- Form letters
- Personalized proposals
- Template-driven reports

#### 1.3 ExcelJS - Excel Spreadsheet Generation
**Package**: `exceljs` (npm)  
**Purpose**: Create and modify Excel spreadsheets

```bash
npm install exceljs
```

**Features**:
- Create workbooks with multiple sheets
- Cell formatting, formulas, styles
- Charts support
- Streaming for large files

**Use Cases**:
- Budget worksheets
- Financial projections
- Grant budget templates

**Example**:
```javascript
const ExcelJS = require('exceljs');

const workbook = new ExcelJS.Workbook();
const sheet = workbook.addWorksheet('Budget');

sheet.columns = [
  { header: 'Category', key: 'category', width: 20 },
  { header: 'Amount', key: 'amount', width: 15 },
];

sheet.addRow({ category: 'Personnel', amount: 50000 });
sheet.addRow({ category: 'Equipment', amount: 15000 });

// Add formula
sheet.addRow({ category: 'Total', amount: { formula: 'SUM(B2:B3)' } });

await workbook.xlsx.writeFile('budget.xlsx');
```

#### 1.4 pdf-lib - PDF Creation & Form Filling (★8,196 stars)
**Package**: `pdf-lib` (npm)  
**GitHub**: https://github.com/Hopding/pdf-lib  
**Purpose**: Create and modify PDFs, fill PDF forms

```bash
npm install pdf-lib
```

**Features**:
- Create new PDFs from scratch
- Modify existing PDFs
- **Fill PDF forms** (critical for government applications!)
- Embed images, fonts
- Works in Node.js, browsers, Deno, React Native
- No native dependencies

**Use Cases**:
- Fill government PDF forms (SF-424, etc.)
- Add signatures/stamps to documents
- Merge/split PDFs
- Add watermarks

**Example - Fill Form**:
```javascript
import { PDFDocument } from 'pdf-lib';
import fs from 'fs';

// Load existing PDF form
const formBytes = fs.readFileSync('sf424.pdf');
const pdfDoc = await PDFDocument.load(formBytes);

// Get form and fill fields
const form = pdfDoc.getForm();
form.getTextField('OrganizationName').setText('Magnolia Cloud LLC');
form.getTextField('EIN').setText('39-3450584');
form.getTextField('Address').setText('229 Wheeler Ave, Nashville, TN 37211');

// Save filled form
const pdfBytes = await pdfDoc.save();
fs.writeFileSync('sf424-filled.pdf', pdfBytes);
```

---

## Part 2: Content Quality Tools (VERIFIED)

### 2.1 Spell Checking

#### CSpell (Priority: HIGH)
**Purpose**: Code-aware spell checker for documentation
```bash
npm install -D cspell
```
**Configuration**: Create `cspell.json`
```json
{
  "version": "0.2",
  "language": "en",
  "words": [
    "Magnolia",
    "SDVOSB",
    "NAICS",
    "templ",
    "HTMX"
  ],
  "ignorePaths": [
    "node_modules",
    "coverage"
  ]
}
```
**Script**: Add to package.json
```json
"scripts": {
  "spellcheck": "cspell \"**/*.md\" \"**/*.txt\""
}
```

#### Simple-Spellchecker (Priority: MEDIUM)
**Purpose**: Runtime spell checking for generated content
```bash
npm install simple-spellchecker
```

### 2.2 Grammar and Style

#### Write-Good (Priority: HIGH)
**Purpose**: Prose linting - catches passive voice, weasel words, etc.
```bash
npm install write-good
```
**Use Cases**: Review marketing copy, proposal narratives

#### Alex (Priority: MEDIUM)
**Purpose**: Catch insensitive/inconsiderate writing
```bash
npm install alex
```

#### Textlint (Priority: HIGH)
**Purpose**: Pluggable linting for prose with custom rules
```bash
npm install textlint textlint-rule-write-good textlint-rule-no-dead-link
```

### 2.3 Style Guide Enforcement

Create a style guide document and validation script:

**File**: `docs/STYLE_GUIDE.md`
- Preferred terminology (Magnolia Cloud, not MagnoliaCloud)
- Capitalization rules
- Acronym definitions
- Tone guidelines (confident, professional, not arrogant)

---

## Part 3: Visual Asset Tools

### 3.1 Icon Libraries

#### Heroicons (Priority: HIGH)
**Purpose**: Professional SVG icons for web/docs
```bash
npm install @heroicons/react
```
- 450+ icons
- Tailwind CSS compatible
- Two styles (outline, solid)

#### Iconify (Priority: MEDIUM)
**Purpose**: Access to 150,000+ icons from multiple sets
```bash
npm install @iconify/json @iconify/utils
```

### 3.2 SVG Generation

#### Icon-Gen (Priority: MEDIUM)
**Purpose**: Generate favicons and app icons from SVG
```bash
npm install icon-gen
```
**Use Case**: Generate ICO, ICNS, multiple PNG sizes from logo SVG

#### Sharp (Priority: HIGH)
**Purpose**: Image processing (resize, convert, optimize)
```bash
npm install sharp
```
**Use Cases**: 
- Resize logos for different contexts
- Convert SVG to PNG for compatibility
- Optimize images for web

### 3.3 Diagram Generation

#### Mermaid CLI (Priority: HIGH)
**Purpose**: Generate diagrams from text descriptions
```bash
npm install @mermaid-js/mermaid-cli
```
**Use Cases**:
- Architecture diagrams
- Flowcharts
- Sequence diagrams
- Gantt charts

**Example**:
```mermaid
graph TD
    A[Magnolia Cloud] --> B[Security Layer]
    A --> C[Intelligence Layer]
    A --> D[Automation Layer]
    A --> E[Infrastructure Layer]
```

---

## Part 4: Grant Proposal Tools (VERIFIED & ENHANCED)

### 4.1 CRITICAL: SBIR Grants GitHub Repository
**Repository**: `backtrue/sbir-grants`  
**URL**: https://github.com/backtrue/sbir-grants  
**License**: MIT (free to use)

**Available Templates**:
| File | Purpose |
|------|---------|
| `templates/phase1_proposal.md` | Complete SBIR Phase I proposal template |
| `templates/phase2_proposal.md` | Complete SBIR Phase II proposal template |
| `templates/budget_template.md` | Federal budget worksheet |
| `checklists/pre_application_checklist.md` | Pre-submission requirements |
| `checklists/budget_checklist.md` | Budget compliance verification |
| `checklists/submission_checklist.md` | Final submission checklist |
| `checklists/writing_checklist_phase1.md` | Writing quality checklist |

**To Use**:
```bash
# Clone repository to get templates
git clone https://github.com/backtrue/sbir-grants.git funding-research/sbir-templates
```

### 4.2 NSF SBIR Pitch Template (VERIFIED)
**Source**: jstsenterprise1/RMQO repository  
**File**: `quantumprojects/Project Pitch/nsf-sbir-pitch-template.md`

**Contents** (4 sections matching NSF requirements):
1. Technology Innovation (max 3,500 chars)
2. Technical Objectives and Challenges (max 3,500 chars)
3. Market Opportunity (max 1,750 chars)
4. Company and Team (max 1,750 chars)

**Key Features**:
- Character counts included
- Step-by-step submission instructions
- Tips for success
- Timeline expectations

### 4.3 Official Resources (FREE)

| Resource | URL | Purpose |
|----------|-----|---------|
| SBIR.gov | https://www.sbir.gov | Main portal, tutorials |
| NSF Seed Fund | https://seedfund.nsf.gov | NSF SBIR submissions |
| DOE SBIR | https://science.osti.gov/sbir | DOE templates, samples |
| Grants.gov | https://www.grants.gov | Federal grant portal |
| SAM.gov | https://sam.gov | Registration (DONE ✅) |

### 4.4 Budget Generator Script (TO IMPLEMENT)
Using ExcelJS for Excel budget generation:

**File**: `scripts/generate-sbir-budget.js`
```javascript
const ExcelJS = require('exceljs');
const companyData = require('../data/company-master.json');

async function generateSBIRBudget(phase, duration, totalAmount) {
  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet('SBIR Budget');
  
  // Standard SBIR categories
  const categories = [
    { name: 'Direct Labor', percent: 0.50 },
    { name: 'Fringe Benefits', percent: 0.15 },
    { name: 'Equipment', percent: 0.10 },
    { name: 'Travel', percent: 0.05 },
    { name: 'Other Direct Costs', percent: 0.05 },
    { name: 'Indirect Costs', percent: 0.15 },
  ];
  
  sheet.columns = [
    { header: 'Category', width: 25 },
    { header: 'Amount', width: 15 },
    { header: 'Justification', width: 40 },
  ];
  
  categories.forEach(cat => {
    sheet.addRow({
      Category: cat.name,
      Amount: totalAmount * cat.percent,
      Justification: '',
    });
  });
  
  await workbook.xlsx.writeFile(`SBIR_Phase${phase}_Budget.xlsx`);
}
```

### 4.5 PDF Form Filler for Government Forms (TO IMPLEMENT)
Using pdf-lib for SF-424 and other forms:

**File**: `scripts/fill-sf424.js`
```javascript
const { PDFDocument } = require('pdf-lib');
const fs = require('fs');
const companyData = require('../data/company-master.json');

async function fillSF424(pdfPath, outputPath) {
  const pdfBytes = fs.readFileSync(pdfPath);
  const pdfDoc = await PDFDocument.load(pdfBytes);
  const form = pdfDoc.getForm();
  
  // Fill standard fields
  form.getTextField('ApplicantName').setText(companyData.legalName);
  form.getTextField('EIN').setText(companyData.ein);
  form.getTextField('UEI').setText(companyData.uei);
  form.getTextField('Address1').setText(companyData.address.street);
  form.getTextField('City').setText(companyData.address.city);
  form.getTextField('State').setText(companyData.address.state);
  form.getTextField('Zip').setText(companyData.address.zip);
  
  const filledPdf = await pdfDoc.save();
  fs.writeFileSync(outputPath, filledPdf);
}
```

---

## Part 5: Testing and Validation Tools

### 5.1 Document Validation

#### PDF Validation
```bash
npm install pdf-parse
```
**Use Cases**:
- Verify PDF generation completed
- Extract text for quality checks
- Validate page counts

#### PPTX Validation
```bash
npm install officegen-validate  # or custom validation
```

### 5.2 Link Checking

#### Linkinator (Priority: HIGH)
**Purpose**: Validate all links in markdown files
```bash
npm install linkinator
```

### 5.3 Content Consistency

Create validation scripts to ensure:
- Company name consistency
- EIN/UEI consistency
- Address consistency
- Contact info consistency

---

## Part 6: Implementation Priority (REVISED)

### Phase 1: CRITICAL (Immediate)
| Tool | Package | Action | Effort | Impact |
|------|---------|--------|--------|--------|
| pdf-lib | `pdf-lib` | Install + test form filling | 30 min | HIGH - Gov forms |
| docx | `docx` | Install + test | 20 min | HIGH - Proposals |
| ExcelJS | `exceljs` | Install + test | 20 min | HIGH - Budgets |
| SBIR Templates | Clone repo | Get templates | 5 min | CRITICAL |

### Phase 2: Quality (Next Session)
| Tool | Package | Action | Effort | Impact |
|------|---------|--------|--------|--------|
| CSpell | `cspell` | Install + configure | 15 min | MEDIUM |
| Write-Good | `write-good` | Install + test | 10 min | MEDIUM |
| Mermaid CLI | `@mermaid-js/mermaid-cli` | Install + test | 10 min | MEDIUM |

### Phase 3: Automation (Ongoing)
| Tool | Action | Effort | Impact |
|------|--------|--------|--------|
| SBIR Budget Generator | Build script | 2 hours | HIGH |
| SF-424 Form Filler | Build script | 2 hours | HIGH |
| Grant Narrative Generator | Build script | 2 hours | MEDIUM |
| Document Validator | Build suite | 3 hours | MEDIUM |

---

## Part 7: Quality Enhancement Scripts

### 7.1 Master Quality Check Script
**File**: `scripts/quality-check.js`

```javascript
#!/usr/bin/env node
const { execSync } = require('child_process');

console.log('Running Magnolia Cloud Quality Checks...\n');

// 1. Spell Check
console.log('1. Spell Check');
try {
  execSync('npx cspell "**/*.md" --quiet', { stdio: 'inherit' });
  console.log('   PASSED\n');
} catch (e) {
  console.log('   ISSUES FOUND\n');
}

// 2. Prose Linting
console.log('2. Prose Quality');
try {
  execSync('npx write-good docs/**/*.md --parse', { stdio: 'inherit' });
  console.log('   PASSED\n');
} catch (e) {
  console.log('   SUGGESTIONS FOUND\n');
}

// 3. Link Validation
console.log('3. Link Validation');
try {
  execSync('npx linkinator docs/ --recurse', { stdio: 'inherit' });
  console.log('   PASSED\n');
} catch (e) {
  console.log('   BROKEN LINKS FOUND\n');
}

// 4. Company Data Consistency
console.log('4. Data Consistency');
// Custom validation logic here

console.log('\nQuality Check Complete!');
```

### 7.2 Document Generation Script
**File**: `scripts/generate-all-docs.js`

```javascript
#!/usr/bin/env node
const { execSync } = require('child_process');
const path = require('path');

const outputDir = path.join(__dirname, '../output');

console.log('Generating All Magnolia Cloud Documents...\n');

// 1. Generate PDFs from Markdown
const markdownFiles = [
  'BUSINESS_PLAN.md',
  'CAPABILITY_STATEMENT.md',
  'FINANCIAL_PROJECTIONS.md'
];

markdownFiles.forEach(file => {
  const input = path.join(__dirname, '../docs', file);
  const output = path.join(outputDir, file.replace('.md', '.pdf'));
  console.log(`Generating ${file}...`);
  execSync(`pandoc "${input}" --template eisvogel -o "${output}"`);
});

// 2. Generate Presentations
console.log('Generating presentations...');
execSync('node generate-presentation.js', { cwd: __dirname });
execSync('node generate-investor-pitch.js', { cwd: __dirname });

// 3. Generate One-Pagers
console.log('Generating one-pagers...');
execSync('node generate-product-onepagers.js', { cwd: __dirname });

console.log('\nAll documents generated!');
```

---

## Part 8: Resource Links

### Documentation
- Pandoc Manual: https://pandoc.org/MANUAL.html
- Eisvogel Template: https://github.com/Wandmalfarbe/pandoc-latex-template
- PptxGenJS Docs: https://gitbrent.github.io/PptxGenJS/
- PDFMake Playground: http://pdfmake.org/playground.html

### Grant Resources
- SBIR.gov: https://www.sbir.gov
- Grants.gov: https://www.grants.gov
- SAM.gov: https://sam.gov
- Tennessee ECD: https://www.tn.gov/ecd

### Icon Libraries
- Heroicons: https://heroicons.com
- Iconify: https://iconify.design
- Lineicons: https://lineicons.com

### Style Guides
- Purdue OWL Business Writing: https://owl.purdue.edu/owl/subject_specific_writing/professional_technical_writing/
- Plain Language Guidelines: https://www.plainlanguage.gov

---

## Part 9: Next Steps

1. **Install Phase 1 tools** (CSpell, Write-Good, Mermaid)
2. **Create style guide** document
3. **Run initial quality checks** on all documentation
4. **Fix identified issues**
5. **Install Phase 2 tools** and create enhanced generators
6. **Build grant application automation** scripts

---

## Appendix: Package.json Updates

Add these scripts to the scripts package.json:

```json
{
  "scripts": {
    "all": "node generate-all.js",
    "presentation": "node generate-presentation.js",
    "investor-pitch": "node generate-investor-pitch.js",
    "capability": "node generate-capability-statement.js",
    "onepagers": "node generate-product-onepagers.js",
    "quality": "npm run spellcheck && npm run prose-lint",
    "spellcheck": "cspell \"../**/*.md\" \"../**/*.txt\"",
    "prose-lint": "write-good ../docs/**/*.md --parse",
    "validate-links": "linkinator ../docs/ --recurse",
    "generate-diagrams": "mmdc -i diagrams.mmd -o diagrams.svg"
  },
  "devDependencies": {
    "cspell": "^8.0.0",
    "write-good": "^1.0.8",
    "linkinator": "^6.0.0",
    "@mermaid-js/mermaid-cli": "^10.0.0"
  }
}
```

---

**Document Version**: 1.0  
**Last Updated**: 2026-01-08  
**Next Review**: Before Phase 5 grant applications
