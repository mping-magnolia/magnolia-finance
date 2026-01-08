/**
 * Magnolia Cloud Capability Statement PDF Generator
 * Uses Puppeteer to render HTML to PDF
 */

const puppeteer = require('puppeteer');
const fs = require('fs');
const path = require('path');

// Design System Colors
const COLORS = {
  primaryNavy: '#1e3a8a',
  primaryLight: '#3b82f6',
  accentSlate: '#64748b',
  white: '#FFFFFF',
  lightGray: '#f8fafc',
  textDark: '#1e293b',
  borderColor: '#e2e8f0'
};

// Generate capability statement HTML
function generateCapabilityStatementHTML() {
  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <style>
    @page {
      size: letter;
      margin: 0.5in;
    }
    
    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
    }
    
    body {
      font-family: 'Segoe UI', Arial, sans-serif;
      font-size: 10pt;
      line-height: 1.4;
      color: ${COLORS.textDark};
    }
    
    .page {
      page-break-after: always;
      height: 10in;
      position: relative;
    }
    
    .page:last-child {
      page-break-after: avoid;
    }
    
    /* Header */
    .header {
      background: ${COLORS.primaryNavy};
      color: white;
      padding: 15px 20px;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    
    .header h1 {
      font-size: 18pt;
      font-weight: bold;
    }
    
    .header .tagline {
      font-size: 10pt;
      color: ${COLORS.primaryLight};
    }
    
    .header .badge {
      background: ${COLORS.primaryLight};
      padding: 5px 10px;
      border-radius: 4px;
      font-weight: bold;
      font-size: 9pt;
    }
    
    /* Content */
    .content {
      padding: 15px 20px;
    }
    
    .two-column {
      display: flex;
      gap: 20px;
    }
    
    .column {
      flex: 1;
    }
    
    .section {
      margin-bottom: 15px;
    }
    
    .section-title {
      background: ${COLORS.primaryNavy};
      color: white;
      padding: 6px 10px;
      font-size: 11pt;
      font-weight: bold;
      margin-bottom: 8px;
    }
    
    .section-content {
      padding: 0 5px;
    }
    
    h3 {
      color: ${COLORS.primaryNavy};
      font-size: 10pt;
      margin-bottom: 5px;
      border-bottom: 1px solid ${COLORS.primaryLight};
      padding-bottom: 2px;
    }
    
    ul {
      margin-left: 15px;
      margin-bottom: 8px;
    }
    
    li {
      margin-bottom: 2px;
    }
    
    .info-box {
      background: ${COLORS.lightGray};
      border: 1px solid ${COLORS.borderColor};
      padding: 8px;
      margin-bottom: 10px;
    }
    
    .info-row {
      display: flex;
      margin-bottom: 3px;
    }
    
    .info-label {
      font-weight: bold;
      width: 100px;
      color: ${COLORS.primaryNavy};
    }
    
    .highlight-box {
      background: ${COLORS.primaryLight};
      color: white;
      padding: 10px;
      text-align: center;
      margin-bottom: 10px;
    }
    
    .highlight-box .number {
      font-size: 24pt;
      font-weight: bold;
    }
    
    .highlight-box .label {
      font-size: 9pt;
    }
    
    .products-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 8px;
    }
    
    .product-item {
      background: ${COLORS.lightGray};
      border-left: 3px solid ${COLORS.primaryLight};
      padding: 5px 8px;
    }
    
    .product-name {
      font-weight: bold;
      color: ${COLORS.primaryNavy};
      font-size: 9pt;
    }
    
    .product-desc {
      font-size: 8pt;
      color: ${COLORS.accentSlate};
    }
    
    .footer {
      position: absolute;
      bottom: 0;
      left: 0;
      right: 0;
      background: ${COLORS.primaryNavy};
      color: white;
      padding: 8px 20px;
      display: flex;
      justify-content: space-between;
      font-size: 8pt;
    }
    
    .disclaimer {
      font-size: 7pt;
      color: ${COLORS.accentSlate};
      font-style: italic;
      margin-top: 10px;
      padding: 5px;
      background: ${COLORS.lightGray};
    }
  </style>
</head>
<body>

<!-- PAGE 1 -->
<div class="page">
  <div class="header">
    <div>
      <h1>Magnolia Cloud LLC</h1>
      <div class="tagline">Integrated Enterprise Software Solutions</div>
    </div>
    <div class="badge">SDVOSB</div>
  </div>
  
  <div class="content">
    <div class="two-column">
      <div class="column">
        <div class="section">
          <div class="section-title">Company Information</div>
          <div class="section-content">
            <div class="info-box">
              <div class="info-row"><span class="info-label">UEI:</span> QP29PKEBT8F4</div>
              <div class="info-row"><span class="info-label">Edison ID:</span> 0000062035</div>
              <div class="info-row"><span class="info-label">EIN:</span> 39-3450584</div>
              <div class="info-row"><span class="info-label">Founded:</span> 2024</div>
              <div class="info-row"><span class="info-label">Location:</span> Nashville, TN</div>
            </div>
            <p><strong>Address:</strong> 229 Wheeler Ave, Nashville, TN 37211</p>
            <p><strong>Email:</strong> mping@magnoliacloud.net</p>
            <p><strong>Website:</strong> magnoliacloud.net</p>
          </div>
        </div>
        
        <div class="section">
          <div class="section-title">Business Classifications</div>
          <div class="section-content">
            <ul>
              <li>Small Business</li>
              <li><strong>Service-Disabled Veteran-Owned Small Business (SDVOSB)</strong></li>
              <li>Limited Liability Company (LLC)</li>
              <li>State of Incorporation: Tennessee</li>
            </ul>
          </div>
        </div>
        
        <div class="section">
          <div class="section-title">Registrations</div>
          <div class="section-content">
            <ul>
              <li>✓ SAM.gov Registered</li>
              <li>✓ Edison (Tennessee) Registered</li>
              <li>✓ SDVOSB Eligible</li>
            </ul>
          </div>
        </div>
      </div>
      
      <div class="column">
        <div class="section">
          <div class="section-title">Core Capabilities</div>
          <div class="section-content">
            <h3>AI Agent Orchestration</h3>
            <ul>
              <li>AI agent orchestration systems</li>
              <li>Self-improving capabilities</li>
              <li>Multi-agent coordination</li>
              <li>Business process automation</li>
            </ul>
            
            <h3>Cybersecurity Solutions</h3>
            <ul>
              <li>Enterprise firewall and intrusion prevention</li>
              <li>AI-powered security operations</li>
              <li>Security system installation and management</li>
            </ul>
            
            <h3>Web Hosting Management</h3>
            <ul>
              <li>Complete hosting stack solutions</li>
              <li>Hosting control panel development</li>
              <li>Hosting infrastructure management</li>
            </ul>
            
            <h3>Business Automation</h3>
            <ul>
              <li>AI-powered marketing orchestration</li>
              <li>Business planning platforms</li>
              <li>Project management and planning</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
    
    <div class="disclaimer">
      All products are in active development and require thorough development, review, and testing before production readiness.
    </div>
  </div>
  
  <div class="footer">
    <span>Magnolia Cloud LLC | Nashville, Tennessee | SDVOSB</span>
    <span>mping@magnoliacloud.net | magnoliacloud.net</span>
  </div>
</div>

<!-- PAGE 2 -->
<div class="page">
  <div class="header">
    <div>
      <h1>Magnolia Cloud LLC</h1>
      <div class="tagline">Product Ecosystem & Technology</div>
    </div>
    <div class="badge">SDVOSB</div>
  </div>
  
  <div class="content">
    <div class="section">
      <div class="section-title">The Magnolia Cloud Ecosystem - 8 Integrated Products</div>
      <div class="section-content">
        <div class="products-grid">
          <div class="product-item">
            <div class="product-name">magnolia-orchestration</div>
            <div class="product-desc">AI Agent Orchestration System</div>
          </div>
          <div class="product-item">
            <div class="product-name">MSS</div>
            <div class="product-desc">Magnolia Secure Server - Firewall & IPS</div>
          </div>
          <div class="product-item">
            <div class="product-name">MSS-AI</div>
            <div class="product-desc">AI-Powered Security Operations</div>
          </div>
          <div class="product-item">
            <div class="product-name">MAH</div>
            <div class="product-desc">Magnolia Auto Host - Hosting Management</div>
          </div>
          <div class="product-item">
            <div class="product-name">Magnolia-Marketing</div>
            <div class="product-desc">AI Marketing Orchestration</div>
          </div>
          <div class="product-item">
            <div class="product-name">Magnolia-Finance</div>
            <div class="product-desc">Business & Funding Platform</div>
          </div>
          <div class="product-item">
            <div class="product-name">mss-suite</div>
            <div class="product-desc">Unified Security Installer</div>
          </div>
          <div class="product-item">
            <div class="product-name">Planner</div>
            <div class="product-desc">Project Management & Coordination</div>
          </div>
        </div>
      </div>
    </div>
    
    <div class="two-column">
      <div class="column">
        <div class="section">
          <div class="section-title">Technology Expertise</div>
          <div class="section-content">
            <h3>Programming Languages</h3>
            <p>Go, TypeScript, JavaScript, Python</p>
            
            <h3>Frameworks & Tools</h3>
            <p>Node.js, HTMX, Tailwind CSS, templ, Chi</p>
            
            <h3>Databases</h3>
            <p>PostgreSQL, Redis, SQLite</p>
            
            <h3>Infrastructure</h3>
            <p>Docker, Linux, AWS, systemd, NATS</p>
            
            <h3>AI/ML Capabilities</h3>
            <p>Self-improving agents, multi-agent systems, LLM integration</p>
          </div>
        </div>
      </div>
      
      <div class="column">
        <div class="section">
          <div class="section-title">Differentiators</div>
          <div class="section-content">
            <div class="highlight-box">
              <div class="number">8</div>
              <div class="label">Integrated Products</div>
            </div>
            
            <ul>
              <li><strong>SDVOSB Status:</strong> Federal contract eligibility</li>
              <li><strong>Integrated Ecosystem:</strong> Products work together</li>
              <li><strong>Modern Technology:</strong> Go & TypeScript based</li>
              <li><strong>AI Integration:</strong> Self-improving agents</li>
              <li><strong>Cost Effective:</strong> 30-75% savings vs competitors</li>
            </ul>
          </div>
        </div>
        
        <div class="section">
          <div class="section-title">Market Focus</div>
          <div class="section-content">
            <ul>
              <li>Federal Government (SDVOSB set-asides)</li>
              <li>Small & Medium Businesses</li>
              <li>Enterprise Organizations</li>
              <li>Web Hosting Providers</li>
              <li>Security-Conscious Organizations</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
    
    <div class="disclaimer">
      All products are in active development and require thorough development, review, and testing before production readiness.
    </div>
  </div>
  
  <div class="footer">
    <span>Magnolia Cloud LLC | Nashville, Tennessee | SDVOSB</span>
    <span>mping@magnoliacloud.net | magnoliacloud.net</span>
  </div>
</div>

</body>
</html>
`;
}

async function generatePDF() {
  console.log('Launching browser...');
  const browser = await puppeteer.launch({ headless: 'new' });
  const page = await browser.newPage();
  
  console.log('Generating HTML content...');
  const html = generateCapabilityStatementHTML();
  
  await page.setContent(html, { waitUntil: 'networkidle0' });
  
  const outputDir = path.join(__dirname, '..', 'output');
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }
  
  const outputPath = path.join(outputDir, 'Magnolia-Cloud-Capability-Statement.pdf');
  
  console.log('Generating PDF...');
  await page.pdf({
    path: outputPath,
    format: 'Letter',
    printBackground: true,
    margin: { top: '0', right: '0', bottom: '0', left: '0' }
  });
  
  await browser.close();
  console.log(`✅ PDF created: ${outputPath}`);
}

generatePDF().catch(console.error);
