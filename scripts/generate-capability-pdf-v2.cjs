/**
 * Federal Capability Statement PDF Generator
 * Uses Puppeteer to create a professional, GSA-compliant capability statement
 * 
 * Usage: node scripts/generate-capability-pdf-v2.cjs
 */

const puppeteer = require('puppeteer');
const fs = require('fs');
const path = require('path');

// Company Data
const COMPANY = {
  name: 'MAGNOLIA CLOUD LLC',
  tagline: 'AI-Powered Financial Intelligence',
  address: '229 Wheeler Ave',
  city: 'Nashville, TN 37211',
  email: 'contact@magnoliacloud.net',
  website: 'www.magnoliacloud.net',
  uei: 'QP29PKEBT8F4',
  ein: '39-3450584',
  cage: 'Pending',
  naics: [
    { code: '541511', desc: 'Custom Computer Programming Services' },
    { code: '541512', desc: 'Computer Systems Design Services' },
    { code: '541519', desc: 'Other Computer Related Services' },
    { code: '518210', desc: 'Computing Infrastructure Providers' },
    { code: '541715', desc: 'R&D in Physical, Engineering, Life Sciences' }
  ],
  formed: 'July 28, 2025',
  owner: 'Matthew A. Ping',
  title: 'Founder & CEO'
};

const coreCompetencies = [
  'Artificial Intelligence & Machine Learning Solutions',
  'Financial Data Analytics & Business Intelligence',
  'Cloud Architecture & Infrastructure (AWS)',
  'Custom Software Development & API Integration',
  'Real-time Data Processing & Visualization',
  'Workflow Automation & Process Optimization',
  'Predictive Analytics & Forecasting Systems'
];

const differentiators = [
  'AI-Native Architecture',
  'Rapid Deployment',
  'Nashville-Based Small Business',
  'Modern Technology Stack',
  'Government-Ready'
];

// Generate HTML content
function generateHTML() {
  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <style>
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }
    
    body {
      font-family: 'Segoe UI', Arial, sans-serif;
      font-size: 11px;
      color: #334155;
      line-height: 1.4;
    }
    
    .page {
      width: 8.5in;
      height: 11in;
      padding: 0.4in;
      background: white;
    }
    
    .header {
      text-align: center;
      margin-bottom: 15px;
    }
    
    .company-name {
      background: #1e3a8a;
      color: white;
      padding: 12px;
      font-size: 24px;
      font-weight: bold;
    }
    
    .title-bar {
      background: #3b82f6;
      color: white;
      padding: 8px;
      font-size: 14px;
      font-weight: bold;
    }
    
    .content {
      display: flex;
      gap: 20px;
    }
    
    .left-column {
      flex: 1;
    }
    
    .right-column {
      width: 280px;
    }
    
    .section-header {
      color: #1e3a8a;
      font-size: 12px;
      font-weight: bold;
      border-bottom: 2px solid #1e3a8a;
      padding-bottom: 3px;
      margin-bottom: 8px;
      margin-top: 12px;
    }
    
    .section-header:first-child {
      margin-top: 0;
    }
    
    .body-text {
      margin-bottom: 10px;
    }
    
    ul {
      padding-left: 18px;
      margin-bottom: 10px;
    }
    
    li {
      margin-bottom: 3px;
    }
    
    .info-box {
      margin-bottom: 12px;
    }
    
    .box-header {
      background: #1e3a8a;
      color: white;
      padding: 6px 10px;
      font-weight: bold;
      font-size: 10px;
      text-align: center;
    }
    
    .box-header.accent {
      background: #10b981;
    }
    
    .box-content {
      background: #f1f5f9;
      padding: 10px;
      font-size: 10px;
    }
    
    .data-row {
      margin-bottom: 3px;
    }
    
    .data-label {
      font-weight: bold;
    }
    
    .naics-item {
      margin-bottom: 2px;
      font-size: 9px;
    }
    
    .naics-code {
      font-weight: bold;
    }
    
    .contact-name {
      font-size: 13px;
      font-weight: bold;
      color: #1e293b;
    }
    
    .contact-title {
      font-style: italic;
      margin-bottom: 8px;
    }
    
    .contact-link {
      color: #3b82f6;
    }
    
    .footer {
      margin-top: 15px;
    }
    
    .tagline-bar {
      background: #1e293b;
      color: white;
      text-align: center;
      padding: 10px;
      font-style: italic;
      font-size: 13px;
    }
  </style>
</head>
<body>
  <div class="page">
    <div class="header">
      <div class="company-name">${COMPANY.name}</div>
      <div class="title-bar">CAPABILITY STATEMENT</div>
    </div>
    
    <div class="content">
      <div class="left-column">
        <div class="section-header">COMPANY OVERVIEW</div>
        <div class="body-text">
          ${COMPANY.name} provides AI-powered financial intelligence solutions designed for government agencies and enterprises. We specialize in transforming complex financial data into actionable insights through modern cloud-native technology.
        </div>
        
        <div class="section-header">CORE COMPETENCIES</div>
        <ul>
          ${coreCompetencies.map(c => `<li>${c}</li>`).join('\n          ')}
        </ul>
        
        <div class="section-header">DIFFERENTIATORS</div>
        <ul>
          ${differentiators.map(d => `<li>${d}</li>`).join('\n          ')}
        </ul>
      </div>
      
      <div class="right-column">
        <div class="info-box">
          <div class="box-header">CORPORATE DATA</div>
          <div class="box-content">
            <div class="data-row"><span class="data-label">UEI:</span> ${COMPANY.uei}</div>
            <div class="data-row"><span class="data-label">CAGE:</span> ${COMPANY.cage}</div>
            <div class="data-row"><span class="data-label">EIN:</span> ${COMPANY.ein}</div>
            <div class="data-row"><span class="data-label">Established:</span> ${COMPANY.formed}</div>
            <div class="data-row"><span class="data-label">Business Type:</span> LLC - Small Business</div>
            <div class="data-row"><span class="data-label">SAM.gov:</span> Registered (Active)</div>
          </div>
        </div>
        
        <div class="info-box">
          <div class="box-header">NAICS CODES</div>
          <div class="box-content">
            ${COMPANY.naics.map(n => `<div class="naics-item"><span class="naics-code">${n.code}</span> - ${n.desc}</div>`).join('\n            ')}
          </div>
        </div>
        
        <div class="info-box">
          <div class="box-header accent">CONTACT INFORMATION</div>
          <div class="box-content">
            <div class="contact-name">${COMPANY.owner}</div>
            <div class="contact-title">${COMPANY.title}</div>
            <div class="data-row">${COMPANY.address}</div>
            <div class="data-row">${COMPANY.city}</div>
            <div class="data-row" style="margin-top: 8px;">
              <span class="contact-link">${COMPANY.email}</span>
            </div>
            <div class="data-row">
              <span class="contact-link">${COMPANY.website}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
    
    <div class="footer">
      <div class="tagline-bar">${COMPANY.tagline}</div>
    </div>
  </div>
</body>
</html>
`;
}

// Generate PDF
async function main() {
  const outputDir = path.join(__dirname, '..', 'shareable-documents', 'capability-statements');
  
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }

  const outputPath = path.join(outputDir, 'Magnolia_Cloud_Capability_Statement.pdf');

  console.log('Generating Federal Capability Statement PDF...\n');

  try {
    const browser = await puppeteer.launch({ headless: true });
    const page = await browser.newPage();
    
    const html = generateHTML();
    await page.setContent(html, { waitUntil: 'networkidle0' });
    
    await page.pdf({
      path: outputPath,
      format: 'Letter',
      printBackground: true,
      margin: { top: 0, right: 0, bottom: 0, left: 0 }
    });
    
    await browser.close();
    
    console.log(`Created: ${outputPath}`);
    console.log('\nCapability Statement PDF generation complete!');
  } catch (error) {
    console.error('Error generating PDF:', error);
    process.exit(1);
  }
}

main();
