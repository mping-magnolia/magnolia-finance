# Research Findings Report

**Date:** January 8, 2026  
**Status:** Complete  
**Purpose:** Document tools, templates, and resources to enhance project quality

---

## Executive Summary

This research identifies high-quality tools, libraries, and templates to enhance document generation, proposal writing, and marketing materials for Magnolia Cloud LLC. All recommended tools are either free/open-source or have free tiers suitable for startup use.

---

## 1. Document Generation Tools

### 1.1 PDF Generation

| Library | Type | Best For | Installed |
|---------|------|----------|-----------|
| **pdfmake** | Open Source | Data-driven reports, invoices, tables | ✅ Yes |
| **Puppeteer** | Open Source | HTML/CSS to PDF, pixel-perfect layouts | ✅ Yes |
| **PDFKit** | Open Source | Custom layouts, full control | Available |
| **pdf-lib** | Open Source | Edit/merge existing PDFs | Available |

**Recommendation:** Use **pdfmake** for structured documents (capability statements, one-pagers) and **Puppeteer** for HTML-based templates (branded materials).

### 1.2 PowerPoint Generation

| Library | Type | Best For | Installed |
|---------|------|----------|-----------|
| **PptxGenJS** | Open Source | Full-featured PPTX creation | ✅ Yes |
| **nodejs-pptx** | Open Source | Edit existing PPTX files | Available |

**Recommendation:** Use **PptxGenJS** - it's the most mature, well-documented option with 75+ demo slides, TypeScript support, and handles text, images, charts, tables, and SVG embeds.

### 1.3 Diagram Generation

| Library | Type | Best For | Installed |
|---------|------|----------|-----------|
| **Mermaid.js** | Open Source | Text-based diagrams, documentation | ✅ Yes |
| **JointJS** | Open Source | Interactive architecture diagrams | Available |
| **Arkit** | Open Source | Auto-generate from codebase | Available |

**Recommendation:** Use **Mermaid.js** for documentation diagrams (auto-generates from markdown-like syntax). Use existing SVG diagrams for marketing materials.

---

## 2. Content Quality Tools

### 2.1 Grammar & Spelling

| Tool | Type | Best For | Integration |
|------|------|----------|-------------|
| **LanguageTool** | Open Source | Full grammar/style checking | HTTP API |
| **nspell** | Open Source | Fast spell checking | ✅ Installed |
| **Vale** | Open Source | Technical documentation linting | CLI |

**Recommendation:** Use **nspell** for basic spell checking (already installed). For comprehensive grammar checking, integrate **LanguageTool** via their free API (20 requests/minute).

### 2.2 Email Templates

| Library | Type | Best For | Installed |
|---------|------|----------|-----------|
| **email-templates** | Open Source | Professional transactional emails | ✅ Yes |
| **EmailBuilder.js** | Open Source | Visual template building | Available |

**Recommendation:** Use **email-templates** with Handlebars for outreach emails, follow-ups, and investor communications.

---

## 3. Grant & Proposal Resources

### 3.1 SBIR/STTR Templates & Guides

| Resource | Agency | URL |
|----------|--------|-----|
| **DoD Phase I Template** | Department of Defense | [Template](https://media.defense.gov/2022/Jul/07/2003031165/-1/-1/0/PHASEI_TECH_VOL2_TEMPLATE.DOCX) |
| **NSF Phase I Booklet** | National Science Foundation | [Booklet](https://seedfund.nsf.gov/assets/files/applicants/Phase_I_Proposal_Preparation_Booklet.pdf) |
| **DOE Application Guide** | Department of Energy | [Guide](https://science.osti.gov/sbir/Applicant-Resources/Grant-Application) |
| **NIH Sample Applications** | National Institutes of Health | [Samples](https://nida.nih.gov/funding/small-business-innovation-research-sbir-technology-transfer-sttr-programs/resources/sample-applications) |
| **AFWERX Pitch Deck Template** | Air Force | [Template](https://afwerx.com/wp-content/uploads/AF_CSO_OPEN_TOPIC_TECH_VOL_TEMPLATE_9.23-2.pdf) |
| **Army Forms & Templates** | Army | [Templates](https://armysbir.army.mil/faq-resources/forms-templates/) |

### 3.2 Proposal Writing Tools

| Tool | Type | Purpose |
|------|------|---------|
| **SBIR-ToolKit™** | Commercial | Agency-specific templates with annotations |
| **OpenGrants** | AI Platform | Grant prospecting and pipeline management |
| **Keep Your Equity Templates** | Free | NIH-specific templates, commercialization plans |

**Recommendation:** Download official agency templates and create Node.js automation to populate them with company data.

---

## 4. Capability Statement Resources

### 4.1 Federal Requirements

**Required Elements:**
- Company name, logo, UEI (QP29PKEBT8F4), CAGE code
- Core competencies (bullet points)
- NAICS codes (541511, 541512, 541519, 518210, 541715)
- Past performance summaries
- Differentiators and certifications
- Contact information

### 4.2 Templates & Tools

| Resource | Type | URL |
|----------|------|-----|
| **GSA OSDBU Template** | Official | [PowerPoint](https://www.gsa.gov/system/files/GSA%20OSDBU%20Capability%20Statements-Dec2023_508v3forwebpage.pptx) |
| **VA Sample Template** | Official | [PDF](https://content.govdelivery.com/attachments/USVAOSDBU/2020/09/04/file_attachments/1538303/cs_template_v3.pdf) |
| **SamSearch Builder** | Free Tool | [Generator](https://samsearch.co/capability-statement-builder) |
| **Federal Processing Registry** | Guide | [How-To](https://federalprocessingregistry.com/how-to-create-a-winning-capability-statement-for-government-contracts-with-free-template/) |

---

## 5. Tennessee Funding Opportunities

### 5.1 State Programs (Documented in FUNDING_OPPORTUNITIES_TRACKER.md)

| Program | Type | Amount | Status |
|---------|------|--------|--------|
| **LendTN** | Loan | Varies | To Apply |
| **InvestTN** | Equity | $25K-$3M | Research |
| **AssistTN** | Technical Assistance | Free | Research |
| **LaunchTN SBIR/STTR Matching** | Grant Match | Up to 50% | Research |

### 5.2 New Opportunities Discovered

| Program | Type | Amount | Notes |
|---------|------|--------|-------|
| **Comcast RISE** | Grant | $5,000 + tech package | Nashville-specific, apply via comcastrise.com |
| **FastTrack** | Grant | Varies | Job creation focus, via TNECD |
| **Rural Opportunity Fund** | Loan | Varies | For rural/disadvantaged areas |

---

## 6. Installed Package Summary

```json
{
  "devDependencies": {
    "pptxgenjs": "^3.x",
    "pdfmake": "^0.2.x",
    "puppeteer": "^21.x",
    "mermaid": "^10.x",
    "nspell": "^2.x",
    "email-templates": "^11.x"
  }
}
```

---

## 7. Implementation Recommendations

### Immediate Actions (This Session)

1. ✅ Install document generation packages
2. ⬜ Create enhanced presentation generator using PptxGenJS
3. ⬜ Create professional PDF generator for capability statement
4. ⬜ Update capability statement with federal format requirements

### Short-Term (Next Session)

1. Download official SBIR/STTR templates from agencies
2. Create proposal template automation scripts
3. Integrate spell checking into content generation
4. Create email templates for outreach

### Medium-Term (Phase 5)

1. Apply for Comcast RISE grant (Nashville-specific)
2. Connect with LaunchTN for SBIR/STTR matching
3. Research InvestTN equity investment requirements
4. Submit SBIR/STTR proposals to relevant agencies

---

## 8. Key URLs Reference

### Document Generation
- PptxGenJS: https://gitbrent.github.io/PptxGenJS/
- pdfmake: http://pdfmake.org/
- Puppeteer: https://pptr.dev/
- Mermaid: https://mermaid.js.org/

### Federal Contracting
- SAM.gov: https://sam.gov/ (✅ Registered)
- SBIR.gov: https://www.sbir.gov/
- Grants.gov: https://www.grants.gov/
- GSA OSDBU: https://www.gsa.gov/about-us/organization/office-of-small-and-disadvantaged-business-utilization

### Tennessee Resources
- Fund Tennessee: https://fundtennessee.org/
- LaunchTN: https://launchtn.org/
- TNECD: https://tnecd.com/

---

## Document History

| Date | Action | Author |
|------|--------|--------|
| 2026-01-08 | Created research findings | Executive Agent |
