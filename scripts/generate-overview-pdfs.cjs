/**
 * Overview Documents PDF Generator
 * Generates professional PDFs for Company Overview, Ecosystem Overview, and Business Plan
 * 
 * Usage: node scripts/generate-overview-pdfs.cjs
 */

const puppeteer = require('puppeteer');
const fs = require('fs');
const path = require('path');

// Company Data
const COMPANY = {
  name: 'MAGNOLIA CLOUD LLC',
  tagline: 'AI-Powered Enterprise Solutions',
  address: '229 Wheeler Ave',
  city: 'Nashville, TN 37211',
  email: 'mping@magnoliacloud.net',
  website: 'magnoliacloud.net',
  uei: 'QP29PKEBT8F4',
  ein: '39-3450584',
  formed: 'July 28, 2025',
  owner: 'Matthew A. Ping',
  title: 'Founder & CEO'
};

// Common styles
const commonStyles = `
  * {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
  }
  
  body {
    font-family: 'Segoe UI', Arial, sans-serif;
    font-size: 11px;
    color: #334155;
    line-height: 1.5;
  }
  
  .page {
    width: 8.5in;
    min-height: 11in;
    padding: 0.5in;
    background: white;
  }
  
  .header {
    text-align: center;
    margin-bottom: 20px;
  }
  
  .company-name {
    background: linear-gradient(135deg, #1e3a8a 0%, #3b82f6 100%);
    color: white;
    padding: 15px;
    font-size: 22px;
    font-weight: bold;
    letter-spacing: 1px;
  }
  
  .title-bar {
    background: #64748b;
    color: white;
    padding: 8px;
    font-size: 13px;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.5px;
  }
  
  .section-header {
    color: #1e3a8a;
    font-size: 13px;
    font-weight: bold;
    border-bottom: 2px solid #3b82f6;
    padding-bottom: 5px;
    margin-bottom: 10px;
    margin-top: 18px;
  }
  
  .section-header:first-child {
    margin-top: 0;
  }
  
  .body-text {
    margin-bottom: 12px;
    text-align: justify;
  }
  
  ul {
    padding-left: 20px;
    margin-bottom: 12px;
  }
  
  li {
    margin-bottom: 4px;
  }
  
  .two-column {
    display: flex;
    gap: 25px;
  }
  
  .column {
    flex: 1;
  }
  
  .highlight-box {
    background: #f1f5f9;
    border-left: 4px solid #3b82f6;
    padding: 12px 15px;
    margin: 12px 0;
  }
  
  .highlight-box h4 {
    color: #1e3a8a;
    margin-bottom: 5px;
    font-size: 11px;
  }
  
  .stat-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 15px;
    margin: 15px 0;
  }
  
  .stat-box {
    background: #1e3a8a;
    color: white;
    padding: 15px;
    text-align: center;
    border-radius: 4px;
  }
  
  .stat-value {
    font-size: 20px;
    font-weight: bold;
    margin-bottom: 5px;
  }
  
  .stat-label {
    font-size: 9px;
    text-transform: uppercase;
    opacity: 0.9;
  }
  
  .product-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 10px;
    margin: 12px 0;
  }
  
  .product-card {
    background: #f8fafc;
    border: 1px solid #e2e8f0;
    padding: 10px;
    border-radius: 4px;
  }
  
  .product-name {
    font-weight: bold;
    color: #1e3a8a;
    font-size: 10px;
    margin-bottom: 3px;
  }
  
  .product-desc {
    font-size: 9px;
    color: #64748b;
  }
  
  .footer {
    margin-top: 25px;
    padding-top: 15px;
    border-top: 1px solid #e2e8f0;
    text-align: center;
    font-size: 9px;
    color: #64748b;
  }
  
  .tagline-bar {
    background: linear-gradient(135deg, #1e293b 0%, #334155 100%);
    color: white;
    text-align: center;
    padding: 12px;
    font-style: italic;
    font-size: 12px;
    margin-top: 20px;
  }
  
  table {
    width: 100%;
    border-collapse: collapse;
    margin: 12px 0;
    font-size: 10px;
  }
  
  th {
    background: #1e3a8a;
    color: white;
    padding: 8px;
    text-align: left;
  }
  
  td {
    padding: 8px;
    border-bottom: 1px solid #e2e8f0;
  }
  
  tr:nth-child(even) {
    background: #f8fafc;
  }
`;

// Company Overview HTML
function generateCompanyOverviewHTML() {
  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <style>${commonStyles}</style>
</head>
<body>
  <div class="page">
    <div class="header">
      <div class="company-name">${COMPANY.name}</div>
      <div class="title-bar">Company Overview</div>
    </div>
    
    <div class="section-header">ABOUT MAGNOLIA CLOUD</div>
    <div class="body-text">
      Magnolia Cloud LLC is a veteran-owned technology company developing an integrated ecosystem of enterprise 
      software solutions. Founded in 2025 and based in Nashville, Tennessee, the company operates as a 
      Service-Disabled Veteran-Owned Small Business (SDVOSB) eligible for federal set-aside contracts.
    </div>
    
    <div class="stat-grid">
      <div class="stat-box">
        <div class="stat-value">8</div>
        <div class="stat-label">Products in Ecosystem</div>
      </div>
      <div class="stat-box">
        <div class="stat-value">$60B+</div>
        <div class="stat-label">Total Addressable Market</div>
      </div>
      <div class="stat-box">
        <div class="stat-value">SDVOSB</div>
        <div class="stat-label">Veteran-Owned Business</div>
      </div>
    </div>
    
    <div class="two-column">
      <div class="column">
        <div class="section-header">MISSION</div>
        <div class="body-text">
          To provide innovative, cost-effective technology solutions that empower businesses through 
          integrated software ecosystems, while leveraging veteran-owned business advantages to serve 
          government and commercial markets.
        </div>
        
        <div class="section-header">VISION</div>
        <div class="body-text">
          To become a leading provider of integrated enterprise software solutions, recognized for 
          innovation, quality, and veteran-owned business excellence.
        </div>
      </div>
      
      <div class="column">
        <div class="section-header">COMPETITIVE ADVANTAGES</div>
        <ul>
          <li><strong>Veteran-Owned:</strong> SDVOSB eligible for federal set-asides</li>
          <li><strong>Integrated Ecosystem:</strong> 8 products designed to work together</li>
          <li><strong>Modern Technology:</strong> Go, TypeScript, AI throughout</li>
          <li><strong>AI Differentiation:</strong> Self-improving agents</li>
          <li><strong>Cost Effective:</strong> 30-75% savings vs. competitors</li>
        </ul>
      </div>
    </div>
    
    <div class="section-header">TECHNOLOGY EXPERTISE</div>
    <div class="two-column">
      <div class="column">
        <div class="highlight-box">
          <h4>Programming Languages</h4>
          Go, TypeScript, JavaScript, Python
        </div>
        <div class="highlight-box">
          <h4>Infrastructure</h4>
          Docker, AWS, Linux, Terraform
        </div>
      </div>
      <div class="column">
        <div class="highlight-box">
          <h4>Databases</h4>
          PostgreSQL, Redis, SQLite
        </div>
        <div class="highlight-box">
          <h4>AI/ML Capabilities</h4>
          Multi-agent systems, Self-improving agents
        </div>
      </div>
    </div>
    
    <div class="section-header">CORPORATE INFORMATION</div>
    <table>
      <tr>
        <td><strong>Legal Name</strong></td>
        <td>${COMPANY.name}</td>
        <td><strong>EIN</strong></td>
        <td>${COMPANY.ein}</td>
      </tr>
      <tr>
        <td><strong>Location</strong></td>
        <td>${COMPANY.city}</td>
        <td><strong>UEI</strong></td>
        <td>${COMPANY.uei}</td>
      </tr>
      <tr>
        <td><strong>Founded</strong></td>
        <td>${COMPANY.formed}</td>
        <td><strong>SAM.gov</strong></td>
        <td>Registered (Active)</td>
      </tr>
    </table>
    
    <div class="tagline-bar">${COMPANY.tagline}</div>
    
    <div class="footer">
      ${COMPANY.email} | ${COMPANY.website} | ${COMPANY.address}, ${COMPANY.city}
    </div>
  </div>
</body>
</html>
`;
}

// Ecosystem Overview HTML
function generateEcosystemOverviewHTML() {
  const products = [
    { name: 'magnolia-orchestration', desc: 'AI agent orchestration with self-improving capabilities', market: '$5B TAM' },
    { name: 'MSS (Magnolia Secure Server)', desc: 'Go-based firewall and intrusion prevention', market: '$15B TAM' },
    { name: 'MSS-AI', desc: 'AI multi-agent system for security operations', market: '$8B TAM' },
    { name: 'MAH (Magnolia Auto Host)', desc: 'Complete hosting stack (WHMCS alternative)', market: '$10B TAM' },
    { name: 'Magnolia-Marketing', desc: 'AI-powered marketing orchestration', market: '$25B TAM' },
    { name: 'Magnolia-Finance', desc: 'Funding preparation and business planning', market: '$5B TAM' },
    { name: 'mss-suite', desc: 'Unified installer for security products', market: 'Bundled' },
    { name: 'Planner', desc: 'Distributed planning and coordination', market: 'Bundled' }
  ];

  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <style>${commonStyles}
    .layer-section {
      margin: 15px 0;
      padding: 12px;
      background: #f8fafc;
      border-radius: 4px;
    }
    .layer-title {
      font-weight: bold;
      color: #1e3a8a;
      font-size: 11px;
      margin-bottom: 8px;
      padding-bottom: 5px;
      border-bottom: 1px solid #e2e8f0;
    }
    .layer-ai { border-left: 4px solid #8b5cf6; }
    .layer-security { border-left: 4px solid #ef4444; }
    .layer-hosting { border-left: 4px solid #10b981; }
    .layer-planning { border-left: 4px solid #f59e0b; }
  </style>
</head>
<body>
  <div class="page">
    <div class="header">
      <div class="company-name">${COMPANY.name}</div>
      <div class="title-bar">Ecosystem Overview</div>
    </div>
    
    <div class="section-header">THE MAGNOLIA CLOUD ECOSYSTEM</div>
    <div class="body-text">
      The Magnolia Cloud Ecosystem is a suite of 8 interconnected software products designed to provide 
      comprehensive technology solutions for businesses. Built on modern technologies (Go, TypeScript) 
      with AI integration throughout, the ecosystem addresses multiple high-value market segments with 
      a combined Total Addressable Market exceeding $60 billion.
    </div>
    
    <div class="stat-grid">
      <div class="stat-box">
        <div class="stat-value">8</div>
        <div class="stat-label">Integrated Products</div>
      </div>
      <div class="stat-box">
        <div class="stat-value">4</div>
        <div class="stat-label">Solution Layers</div>
      </div>
      <div class="stat-box">
        <div class="stat-value">$60B+</div>
        <div class="stat-label">Combined TAM</div>
      </div>
    </div>
    
    <div class="section-header">ECOSYSTEM ARCHITECTURE</div>
    
    <div class="layer-section layer-ai">
      <div class="layer-title">AI ORCHESTRATION LAYER</div>
      <div class="product-grid">
        <div class="product-card">
          <div class="product-name">magnolia-orchestration</div>
          <div class="product-desc">Foundation for all AI agents with self-improving capabilities</div>
        </div>
        <div class="product-card">
          <div class="product-name">Magnolia-Marketing</div>
          <div class="product-desc">5 specialized marketing agents</div>
        </div>
        <div class="product-card">
          <div class="product-name">Magnolia-Finance</div>
          <div class="product-desc">6 specialized finance agents</div>
        </div>
      </div>
    </div>
    
    <div class="layer-section layer-security">
      <div class="layer-title">SECURITY LAYER</div>
      <div class="product-grid">
        <div class="product-card">
          <div class="product-name">MSS (Magnolia Secure Server)</div>
          <div class="product-desc">Go-based firewall and IPS - $15B TAM</div>
        </div>
        <div class="product-card">
          <div class="product-name">MSS-AI</div>
          <div class="product-desc">AI-powered security operations - $8B TAM</div>
        </div>
        <div class="product-card">
          <div class="product-name">mss-suite</div>
          <div class="product-desc">Unified installer for security products</div>
        </div>
      </div>
    </div>
    
    <div class="layer-section layer-hosting">
      <div class="layer-title">HOSTING LAYER</div>
      <div class="product-grid">
        <div class="product-card">
          <div class="product-name">MAH (Magnolia Auto Host)</div>
          <div class="product-desc">Complete hosting stack replacement - $10B TAM</div>
        </div>
      </div>
    </div>
    
    <div class="layer-section layer-planning">
      <div class="layer-title">PLANNING LAYER</div>
      <div class="product-grid">
        <div class="product-card">
          <div class="product-name">Planner</div>
          <div class="product-desc">Distributed planning and project coordination</div>
        </div>
      </div>
    </div>
    
    <div class="section-header">TECHNOLOGY STACK</div>
    <table>
      <tr>
        <th>Category</th>
        <th>Technologies</th>
      </tr>
      <tr>
        <td><strong>Backend</strong></td>
        <td>Go 1.21+, TypeScript/Node.js 18+, Express.js</td>
      </tr>
      <tr>
        <td><strong>Frontend</strong></td>
        <td>HTMX, Tailwind CSS, templ (type-safe templates)</td>
      </tr>
      <tr>
        <td><strong>Databases</strong></td>
        <td>PostgreSQL, Redis, SQLite</td>
      </tr>
      <tr>
        <td><strong>Infrastructure</strong></td>
        <td>Docker, AWS, Terraform, systemd</td>
      </tr>
      <tr>
        <td><strong>Messaging</strong></td>
        <td>NATS (agent coordination)</td>
      </tr>
    </table>
    
    <div class="tagline-bar">Integrated Solutions for Modern Business</div>
    
    <div class="footer">
      ${COMPANY.email} | ${COMPANY.website} | ${COMPANY.address}, ${COMPANY.city}
    </div>
  </div>
</body>
</html>
`;
}

// Business Plan Executive Summary HTML
function generateBusinessPlanHTML() {
  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <style>${commonStyles}
    .exec-highlight {
      background: linear-gradient(135deg, #1e3a8a 0%, #3b82f6 100%);
      color: white;
      padding: 20px;
      margin: 15px 0;
      border-radius: 4px;
    }
    .exec-highlight h3 {
      font-size: 14px;
      margin-bottom: 10px;
    }
    .exec-highlight p {
      font-size: 11px;
      opacity: 0.95;
    }
    .market-bar {
      display: flex;
      margin: 8px 0;
      font-size: 10px;
    }
    .market-label {
      width: 140px;
      font-weight: bold;
    }
    .market-bar-fill {
      flex: 1;
      background: #e2e8f0;
      border-radius: 4px;
      overflow: hidden;
    }
    .market-bar-inner {
      background: linear-gradient(90deg, #1e3a8a, #3b82f6);
      color: white;
      padding: 3px 8px;
      font-size: 9px;
    }
  </style>
</head>
<body>
  <div class="page">
    <div class="header">
      <div class="company-name">${COMPANY.name}</div>
      <div class="title-bar">Business Plan Executive Summary</div>
    </div>
    
    <div class="exec-highlight">
      <h3>Investment Opportunity</h3>
      <p>
        Magnolia Cloud LLC is a veteran-owned technology company developing an integrated ecosystem of 
        8 enterprise software products spanning AI orchestration, cybersecurity, web hosting, and business 
        automation. With SDVOSB eligibility and a combined TAM exceeding $60 billion, the company is 
        positioned for significant growth through federal contracts, commercial sales, and strategic funding.
      </p>
    </div>
    
    <div class="two-column">
      <div class="column">
        <div class="section-header">MARKET OPPORTUNITY</div>
        
        <div class="market-bar">
          <span class="market-label">Marketing Automation</span>
          <div class="market-bar-fill">
            <div class="market-bar-inner" style="width: 100%">$25B TAM</div>
          </div>
        </div>
        
        <div class="market-bar">
          <span class="market-label">Server Security</span>
          <div class="market-bar-fill">
            <div class="market-bar-inner" style="width: 60%">$15B TAM</div>
          </div>
        </div>
        
        <div class="market-bar">
          <span class="market-label">Hosting Management</span>
          <div class="market-bar-fill">
            <div class="market-bar-inner" style="width: 40%">$10B TAM</div>
          </div>
        </div>
        
        <div class="market-bar">
          <span class="market-label">AI Security</span>
          <div class="market-bar-fill">
            <div class="market-bar-inner" style="width: 32%">$8B TAM</div>
          </div>
        </div>
        
        <div class="market-bar">
          <span class="market-label">AI Orchestration</span>
          <div class="market-bar-fill">
            <div class="market-bar-inner" style="width: 20%">$5B TAM</div>
          </div>
        </div>
        
        <div class="market-bar">
          <span class="market-label">Business Services</span>
          <div class="market-bar-fill">
            <div class="market-bar-inner" style="width: 20%">$5B TAM</div>
          </div>
        </div>
        
        <div class="highlight-box" style="margin-top: 15px;">
          <h4>Serviceable Markets</h4>
          <strong>SAM:</strong> $12B (US Focus)<br>
          <strong>SOM:</strong> $155K-$620K (Year 1-2)
        </div>
      </div>
      
      <div class="column">
        <div class="section-header">FINANCIAL PROJECTIONS</div>
        <table>
          <tr>
            <th>Period</th>
            <th>Revenue Range</th>
          </tr>
          <tr>
            <td>Year 1-2</td>
            <td>$155K - $620K</td>
          </tr>
          <tr>
            <td>Year 3-5</td>
            <td>$1.3M - $5M</td>
          </tr>
        </table>
        
        <div class="section-header">USE OF FUNDS</div>
        <table>
          <tr>
            <th>Category</th>
            <th>Allocation</th>
          </tr>
          <tr>
            <td>Development</td>
            <td>60%</td>
          </tr>
          <tr>
            <td>Marketing & Sales</td>
            <td>25%</td>
          </tr>
          <tr>
            <td>Operations</td>
            <td>15%</td>
          </tr>
        </table>
      </div>
    </div>
    
    <div class="section-header">PRODUCT PORTFOLIO</div>
    <div class="product-grid">
      <div class="product-card">
        <div class="product-name">magnolia-orchestration</div>
        <div class="product-desc">AI agent orchestration system</div>
      </div>
      <div class="product-card">
        <div class="product-name">MSS / MSS-AI</div>
        <div class="product-desc">Security solutions suite</div>
      </div>
      <div class="product-card">
        <div class="product-name">MAH</div>
        <div class="product-desc">Hosting management platform</div>
      </div>
      <div class="product-card">
        <div class="product-name">Magnolia-Marketing</div>
        <div class="product-desc">AI marketing automation</div>
      </div>
      <div class="product-card">
        <div class="product-name">Magnolia-Finance</div>
        <div class="product-desc">Funding preparation platform</div>
      </div>
      <div class="product-card">
        <div class="product-name">Planner</div>
        <div class="product-desc">Project coordination tool</div>
      </div>
    </div>
    
    <div class="section-header">FUNDING SOURCES</div>
    <div class="two-column">
      <div class="column">
        <ul>
          <li>Veteran-specific grants (SBA, VA)</li>
          <li>Federal grants (SBIR/STTR)</li>
          <li>State grants (Launch Tennessee)</li>
        </ul>
      </div>
      <div class="column">
        <ul>
          <li>SBA loans (7(a), microloans)</li>
          <li>Federal contracts (SDVOSB set-asides)</li>
          <li>State contracts (Edison registered)</li>
        </ul>
      </div>
    </div>
    
    <div class="tagline-bar">Veteran-Owned | AI-Powered | Government-Ready</div>
    
    <div class="footer">
      ${COMPANY.email} | ${COMPANY.website} | ${COMPANY.address}, ${COMPANY.city}
    </div>
  </div>
</body>
</html>
`;
}

// Generate PDFs
async function main() {
  const outputDir = path.join(__dirname, '..', 'shareable-documents', 'overviews');
  
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }

  const documents = [
    { name: 'Company_Overview', generator: generateCompanyOverviewHTML },
    { name: 'Ecosystem_Overview', generator: generateEcosystemOverviewHTML },
    { name: 'Business_Plan_Executive_Summary', generator: generateBusinessPlanHTML }
  ];

  console.log('Generating Overview PDFs...\n');

  try {
    const browser = await puppeteer.launch({ headless: true });
    
    for (const doc of documents) {
      const page = await browser.newPage();
      const html = doc.generator();
      await page.setContent(html, { waitUntil: 'networkidle0' });
      
      const outputPath = path.join(outputDir, `Magnolia_Cloud_${doc.name}.pdf`);
      
      await page.pdf({
        path: outputPath,
        format: 'Letter',
        printBackground: true,
        margin: { top: 0, right: 0, bottom: 0, left: 0 }
      });
      
      await page.close();
      console.log(`  [OK] ${doc.name}.pdf`);
    }
    
    await browser.close();
    
    console.log(`\nPDFs saved to: ${outputDir}`);
    console.log('\nOverview PDF generation complete!');
  } catch (error) {
    console.error('Error generating PDFs:', error);
    process.exit(1);
  }
}

main();
