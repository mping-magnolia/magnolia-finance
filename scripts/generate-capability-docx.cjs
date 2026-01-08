/**
 * Word Document Capability Statement Generator
 * Uses docx library to create a professional Word document
 * 
 * Usage: node scripts/generate-capability-docx.cjs
 */

const { Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, 
        WidthType, AlignmentType, BorderStyle, HeadingLevel } = require('docx');
const fs = require('fs');
const path = require('path');

// Load company data
const companyData = require('../data/company-master.json');

// Brand colors (for reference - Word uses limited styling)
const BRAND = companyData.branding.colors;

async function generateCapabilityStatement() {
  const doc = new Document({
    creator: companyData.legal.name,
    title: `${companyData.legal.name} - Capability Statement`,
    description: 'Federal Capability Statement',
    styles: {
      paragraphStyles: [
        {
          id: 'Title',
          name: 'Title',
          basedOn: 'Normal',
          next: 'Normal',
          run: { size: 48, bold: true, color: '1e3a8a' },
          paragraph: { alignment: AlignmentType.CENTER, spacing: { after: 200 } }
        },
        {
          id: 'Heading1',
          name: 'Heading 1',
          basedOn: 'Normal',
          next: 'Normal',
          run: { size: 28, bold: true, color: '1e3a8a' },
          paragraph: { spacing: { before: 240, after: 120 } }
        },
        {
          id: 'Heading2',
          name: 'Heading 2',
          basedOn: 'Normal',
          next: 'Normal',
          run: { size: 24, bold: true, color: '3b82f6' },
          paragraph: { spacing: { before: 200, after: 100 } }
        }
      ]
    },
    sections: [{
      properties: {},
      children: [
        // Title
        new Paragraph({
          text: companyData.legal.name,
          heading: HeadingLevel.TITLE,
          alignment: AlignmentType.CENTER
        }),
        new Paragraph({
          alignment: AlignmentType.CENTER,
          children: [
            new TextRun({ text: 'CAPABILITY STATEMENT', bold: true, size: 32, color: '3b82f6' })
          ],
          spacing: { after: 400 }
        }),

        // Company Overview
        new Paragraph({ text: 'COMPANY OVERVIEW', heading: HeadingLevel.HEADING_1 }),
        new Paragraph({
          children: [
            new TextRun({
              text: `${companyData.legal.name} provides AI-powered financial intelligence solutions designed for government agencies and enterprises. We specialize in transforming complex financial data into actionable insights through modern cloud-native technology.`
            })
          ],
          spacing: { after: 200 }
        }),

        // Corporate Data Table
        new Paragraph({ text: 'CORPORATE DATA', heading: HeadingLevel.HEADING_2 }),
        new Table({
          width: { size: 100, type: WidthType.PERCENTAGE },
          rows: [
            createTableRow('UEI', companyData.federal.uei),
            createTableRow('CAGE Code', companyData.federal.cageCode),
            createTableRow('EIN', companyData.tax.ein),
            createTableRow('Established', companyData.legal.formationDate),
            createTableRow('Business Type', 'LLC - Small Business'),
            createTableRow('SAM.gov Status', 'Registered (Active)')
          ]
        }),

        // NAICS Codes
        new Paragraph({ text: 'NAICS CODES', heading: HeadingLevel.HEADING_2 }),
        ...companyData.naics.map(n => new Paragraph({
          children: [
            new TextRun({ text: n.code, bold: true }),
            new TextRun({ text: ` - ${n.description}` })
          ],
          bullet: { level: 0 }
        })),

        // Core Competencies
        new Paragraph({ text: 'CORE COMPETENCIES', heading: HeadingLevel.HEADING_1 }),
        ...companyData.coreCompetencies.map(c => new Paragraph({
          text: c,
          bullet: { level: 0 }
        })),

        // Differentiators
        new Paragraph({ text: 'DIFFERENTIATORS', heading: HeadingLevel.HEADING_1 }),
        ...companyData.differentiators.map(d => new Paragraph({
          text: d,
          bullet: { level: 0 }
        })),

        // Contact Information
        new Paragraph({ text: 'CONTACT INFORMATION', heading: HeadingLevel.HEADING_1 }),
        new Paragraph({
          children: [
            new TextRun({ text: companyData.owner.displayName, bold: true, size: 28 })
          ]
        }),
        new Paragraph({
          children: [
            new TextRun({ text: companyData.owner.title, italics: true })
          ],
          spacing: { after: 200 }
        }),
        new Paragraph({ text: companyData.address.street }),
        new Paragraph({ text: `${companyData.address.city}, ${companyData.address.state} ${companyData.address.zip}` }),
        new Paragraph({ text: '' }),
        new Paragraph({
          children: [
            new TextRun({ text: companyData.contact.email, color: '3b82f6' })
          ]
        }),
        new Paragraph({
          children: [
            new TextRun({ text: companyData.contact.website, color: '3b82f6' })
          ]
        }),

        // Tagline footer
        new Paragraph({ text: '' }),
        new Paragraph({
          alignment: AlignmentType.CENTER,
          children: [
            new TextRun({ text: companyData.branding.tagline, italics: true, size: 24, color: '1e293b' })
          ],
          spacing: { before: 400 }
        })
      ]
    }]
  });

  return doc;
}

function createTableRow(label, value) {
  return new TableRow({
    children: [
      new TableCell({
        width: { size: 30, type: WidthType.PERCENTAGE },
        children: [new Paragraph({ children: [new TextRun({ text: label, bold: true })] })]
      }),
      new TableCell({
        width: { size: 70, type: WidthType.PERCENTAGE },
        children: [new Paragraph({ text: value || '' })]
      })
    ]
  });
}

async function main() {
  const outputDir = path.join(__dirname, '..', 'shareable-documents', 'capability-statements');
  
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }

  const outputPath = path.join(outputDir, 'Magnolia_Cloud_Capability_Statement.docx');

  console.log('Generating Capability Statement (Word Document)...\n');

  try {
    const doc = await generateCapabilityStatement();
    const buffer = await Packer.toBuffer(doc);
    fs.writeFileSync(outputPath, buffer);
    
    console.log(`Created: ${outputPath}`);
    console.log('\nWord document generation complete!');
  } catch (error) {
    console.error('Error generating document:', error);
    process.exit(1);
  }
}

main();
