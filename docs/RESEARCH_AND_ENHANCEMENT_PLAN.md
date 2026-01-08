# Research and Enhancement Plan

**Created**: 2026-01-08  
**Purpose**: Identify and implement tools, packages, and resources to improve project quality  
**Status**: ACTIVE

---

## Executive Summary

This plan identifies tools, libraries, templates, and resources to enhance:
1. **Document Generation** - Professional PDFs, presentations, proposals
2. **Content Quality** - Spell checking, grammar, tone, style
3. **Visual Assets** - Logos, icons, diagrams
4. **Grant Applications** - SBIR/STTR tools, templates, compliance

---

## Part 1: Document Generation Tools

### Current State
| Tool | Status | Purpose |
|------|--------|---------|
| PptxGenJS | Installed | PowerPoint generation |
| Puppeteer | Installed | HTML to PDF conversion |
| Marked | Installed | Markdown parsing |

### Recommended Additions

#### 1.1 PDFMake (Priority: HIGH)
**Purpose**: Declarative JSON-based PDF generation with better table/form support
```bash
npm install pdfmake
```
**Benefits**:
- Superior table rendering vs Puppeteer
- Built-in headers/footers
- No headless browser required
- Better for data-driven documents (budgets, forms)

**Use Cases**: Budget templates, grant forms, compliance checklists

#### 1.2 Pandoc + Eisvogel Template (Priority: HIGH)
**Purpose**: Professional PDF generation from Markdown with LaTeX quality
```bash
# Install Pandoc (system-level)
winget install pandoc

# Download Eisvogel template
# https://github.com/Wandmalfarbe/pandoc-latex-template
```
**Benefits**:
- Academic/professional quality output
- Table of contents, headers, footers
- Code highlighting
- Custom styling via variables

**Use Cases**: Business plans, technical documentation, capability statements

#### 1.3 Node.js Pandoc Wrapper
```javascript
// Execute Pandoc from Node.js
const { exec } = require('child_process');
exec('pandoc input.md --template eisvogel -o output.pdf', (error, stdout, stderr) => {
  if (error) throw error;
  console.log('PDF generated successfully!');
});
```

---

## Part 2: Content Quality Tools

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

## Part 4: Grant Proposal Tools

### 4.1 Official Resources (FREE)

| Resource | URL | Purpose |
|----------|-----|---------|
| SBIR.gov Tutorials | https://www.sbir.gov/tutorials | Application guidance |
| DOE SBIR Resources | https://science.osti.gov/sbir/Applicant-Resources | Templates, samples |
| NIH ASSIST | NIH application system | Electronic submission |
| Intrepid Gov Guide | https://intrepidgovproposals.com | 28-page free guide |

### 4.2 Template Libraries

#### Grant Narrative Generator (To Build)
Create automated narrative generation from company data:

**File**: `scripts/generate-grant-narrative.js`
```javascript
const companyData = require('../data/company-master.json');
const template = require('../templates/grant-narrative-template.md');

function generateNarrative(programName, fundingType, amount) {
  return template
    .replace('[PROGRAM NAME]', programName)
    .replace('[FUNDING TYPE]', fundingType)
    .replace('[AMOUNT]', amount)
    .replace('[COMPANY NAME]', companyData.legalName);
}
```

### 4.3 Budget Generator (To Build)
Automated budget worksheet generation:

**File**: `scripts/generate-budget.js`
- Pull rates from company data
- Calculate totals automatically
- Generate compliant budget formats

### 4.4 Compliance Checklist Generator (To Build)
Agency-specific checklists:

- SAM.gov requirements
- SBIR/STTR requirements
- State grant requirements
- Document checklist automation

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

## Part 6: Implementation Priority

### Phase 1: Immediate (This Session)
| Tool | Action | Effort |
|------|--------|--------|
| CSpell | Install + configure | 15 min |
| Write-Good | Install + test | 10 min |
| Mermaid CLI | Install | 5 min |
| Style Guide | Create document | 30 min |

### Phase 2: Short-Term (Next Session)
| Tool | Action | Effort |
|------|--------|--------|
| PDFMake | Install + create templates | 1 hour |
| Pandoc + Eisvogel | Install + test | 30 min |
| Icon-Gen | Install + generate assets | 20 min |
| Sharp | Install + image processing | 20 min |

### Phase 3: Medium-Term (Ongoing)
| Tool | Action | Effort |
|------|--------|--------|
| Grant Narrative Generator | Build script | 2 hours |
| Budget Generator | Build script | 2 hours |
| Compliance Checker | Build script | 2 hours |
| Document Validator | Build suite | 3 hours |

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
