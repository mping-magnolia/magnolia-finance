/**
 * Magnolia Cloud Product One-Pager PDF Generator
 * Generates individual PDF one-pagers for all 8 products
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

// Product Data
const products = [
  {
    name: 'magnolia-orchestration',
    tagline: 'AI Agent Orchestration System',
    status: 'In Development',
    category: 'AI Orchestration',
    description: 'AI agent orchestration system with self-improving capabilities. Coordinates multiple AI agents across departments for business process automation.',
    features: [
      'Multi-agent coordination across 4 departments',
      'Self-referential system (agents improve orchestration)',
      'Learning system with pattern recognition',
      'Real-time dashboard and monitoring',
      'Test sharding and RAG integration'
    ],
    technology: ['TypeScript', 'Node.js', 'NATS', 'Ollama'],
    targetMarket: 'Businesses needing AI automation and orchestration',
    pricing: 'SaaS subscription model'
  },
  {
    name: 'MSS',
    tagline: 'Magnolia Secure Server - Enterprise Firewall',
    status: 'In Testing',
    category: 'Cybersecurity',
    description: 'Go-based firewall and intrusion prevention system for Linux servers. High-performance security with enterprise-grade protection.',
    features: [
      'High-performance security (Go-based)',
      'Firewall and intrusion prevention',
      'Linux-based architecture',
      'Enterprise-grade security',
      'Real-time threat monitoring'
    ],
    technology: ['Go', 'Linux', 'nftables', 'systemd'],
    targetMarket: 'Businesses needing server security solutions',
    pricing: 'Licensing and professional services'
  },
  {
    name: 'MSS-AI',
    tagline: 'AI-Powered Security Operations',
    status: 'In Development',
    category: 'AI Security',
    description: 'Enterprise self-hosted AI multi-agent system for security operations. AI-driven threat detection and response.',
    features: [
      'AI-driven security operations',
      'Multi-agent security coordination',
      'Self-hosted AI capabilities',
      'Advanced threat detection',
      'Automated incident response'
    ],
    technology: ['AI', 'Multi-agent systems', 'Go', 'Security APIs'],
    targetMarket: 'Enterprises needing advanced AI security',
    pricing: 'Enterprise licensing'
  },
  {
    name: 'MAH',
    tagline: 'Magnolia Auto Host - Modern Hosting Control Panel',
    status: 'PreAlpha',
    category: 'Web Hosting',
    description: 'Complete hosting stack replacement and modern hosting management platform. WHMCS alternative with integrated billing and control panel.',
    features: [
      'Complete hosting stack solution',
      'Modern control panel interface',
      'Integrated billing system',
      'WHMCS alternative',
      'Automated provisioning'
    ],
    technology: ['Go', 'templ', 'HTMX', 'Tailwind CSS', 'PostgreSQL'],
    targetMarket: 'Web hosting providers and MSPs',
    pricing: 'SaaS subscription model'
  },
  {
    name: 'Magnolia-Marketing',
    tagline: 'AI Marketing Orchestration Platform',
    status: 'In Development',
    category: 'Marketing Automation',
    description: 'AI-powered marketing orchestration platform with 5 specialized agents for research, content, campaigns, analytics, and strategy.',
    features: [
      '5 specialized marketing agents',
      'AI-powered content generation',
      'Campaign management',
      'Analytics and reporting',
      'Strategy recommendations'
    ],
    technology: ['TypeScript', 'Node.js', 'magnolia-orchestration'],
    targetMarket: 'Businesses needing marketing automation',
    pricing: 'SaaS subscription model'
  },
  {
    name: 'Magnolia-Finance',
    tagline: 'Business & Funding Platform',
    status: 'In Development',
    category: 'Business Services',
    description: 'Funding preparation and business planning platform with 6 specialized agents for funding, financial, planning, document, compliance, and reporting.',
    features: [
      '6 specialized finance agents',
      'Funding opportunity research',
      'Financial analysis tools',
      'Document generation',
      'Compliance checking'
    ],
    technology: ['TypeScript', 'Node.js', 'magnolia-orchestration'],
    targetMarket: 'Businesses seeking funding and planning',
    pricing: 'SaaS subscription model'
  },
  {
    name: 'mss-suite',
    tagline: 'Unified Security Installer',
    status: 'In Development',
    category: 'Security Tools',
    description: 'Unified installer for the MSS security product family. Simplifies deployment of the complete security stack.',
    features: [
      'Unified installer for MSS products',
      'Simplified deployment',
      'Configuration management',
      'Update management',
      'Multi-product coordination'
    ],
    technology: ['Go', 'Bash', 'Linux'],
    targetMarket: 'Organizations deploying MSS products',
    pricing: 'Included with MSS products'
  },
  {
    name: 'Planner',
    tagline: 'Distributed Planning Coordination',
    status: 'In Development',
    category: 'Project Management',
    description: 'Distributed planning and project coordination tool. Multi-project management with coordination across development environments.',
    features: [
      'Distributed planning coordination',
      'Multi-project management',
      'Cross-environment coordination',
      'Progress tracking',
      'Task synchronization'
    ],
    technology: ['Go', 'templ', 'PostgreSQL'],
    targetMarket: 'Development teams and project managers',
    pricing: 'SaaS subscription model'
  }
];

function generateProductHTML(product) {
  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <style>
    @page {
      size: letter;
      margin: 0;
    }
    
    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
    }
    
    body {
      font-family: 'Segoe UI', Arial, sans-serif;
      font-size: 11pt;
      line-height: 1.5;
      color: ${COLORS.textDark};
    }
    
    .page {
      width: 8.5in;
      height: 11in;
      position: relative;
      padding: 0;
    }
    
    /* Header */
    .header {
      background: ${COLORS.primaryNavy};
      color: white;
      padding: 25px 30px;
    }
    
    .header h1 {
      font-size: 28pt;
      font-weight: bold;
      margin-bottom: 5px;
    }
    
    .header .tagline {
      font-size: 14pt;
      color: ${COLORS.primaryLight};
      margin-bottom: 10px;
    }
    
    .header .meta {
      display: flex;
      gap: 20px;
      font-size: 10pt;
    }
    
    .header .badge {
      background: ${COLORS.primaryLight};
      padding: 4px 12px;
      border-radius: 4px;
      font-weight: bold;
    }
    
    .header .category {
      background: rgba(255,255,255,0.2);
      padding: 4px 12px;
      border-radius: 4px;
    }
    
    /* Content */
    .content {
      padding: 25px 30px;
    }
    
    .description {
      font-size: 12pt;
      color: ${COLORS.textDark};
      margin-bottom: 25px;
      line-height: 1.6;
    }
    
    .two-column {
      display: flex;
      gap: 30px;
    }
    
    .column {
      flex: 1;
    }
    
    .section {
      margin-bottom: 20px;
    }
    
    .section-title {
      background: ${COLORS.primaryNavy};
      color: white;
      padding: 8px 12px;
      font-size: 12pt;
      font-weight: bold;
      margin-bottom: 12px;
    }
    
    .section-content {
      padding: 0 5px;
    }
    
    ul {
      margin-left: 20px;
    }
    
    li {
      margin-bottom: 6px;
    }
    
    .tech-tags {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
    }
    
    .tech-tag {
      background: ${COLORS.lightGray};
      border: 1px solid ${COLORS.primaryLight};
      padding: 4px 10px;
      border-radius: 4px;
      font-size: 10pt;
      color: ${COLORS.primaryNavy};
    }
    
    .info-box {
      background: ${COLORS.lightGray};
      border-left: 4px solid ${COLORS.primaryLight};
      padding: 12px 15px;
      margin-bottom: 15px;
    }
    
    .info-label {
      font-weight: bold;
      color: ${COLORS.primaryNavy};
      margin-bottom: 3px;
    }
    
    /* Footer */
    .footer {
      position: absolute;
      bottom: 0;
      left: 0;
      right: 0;
      background: ${COLORS.primaryNavy};
      color: white;
      padding: 15px 30px;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    
    .footer-logo {
      font-weight: bold;
      font-size: 12pt;
    }
    
    .footer-contact {
      font-size: 9pt;
      text-align: right;
    }
    
    .disclaimer {
      font-size: 8pt;
      color: ${COLORS.accentSlate};
      font-style: italic;
      position: absolute;
      bottom: 60px;
      left: 30px;
      right: 30px;
      padding: 8px;
      background: ${COLORS.lightGray};
    }
    
    .ecosystem-note {
      background: ${COLORS.primaryLight};
      color: white;
      padding: 15px;
      text-align: center;
      margin-top: 20px;
    }
    
    .ecosystem-note strong {
      font-size: 14pt;
    }
  </style>
</head>
<body>

<div class="page">
  <div class="header">
    <h1>${product.name}</h1>
    <div class="tagline">${product.tagline}</div>
    <div class="meta">
      <span class="badge">${product.status}</span>
      <span class="category">${product.category}</span>
    </div>
  </div>
  
  <div class="content">
    <div class="description">${product.description}</div>
    
    <div class="two-column">
      <div class="column">
        <div class="section">
          <div class="section-title">Key Features</div>
          <div class="section-content">
            <ul>
              ${product.features.map(f => `<li>${f}</li>`).join('\n              ')}
            </ul>
          </div>
        </div>
        
        <div class="section">
          <div class="section-title">Technology Stack</div>
          <div class="section-content">
            <div class="tech-tags">
              ${product.technology.map(t => `<span class="tech-tag">${t}</span>`).join('\n              ')}
            </div>
          </div>
        </div>
      </div>
      
      <div class="column">
        <div class="section">
          <div class="section-title">Market & Pricing</div>
          <div class="section-content">
            <div class="info-box">
              <div class="info-label">Target Market</div>
              <div>${product.targetMarket}</div>
            </div>
            <div class="info-box">
              <div class="info-label">Pricing Model</div>
              <div>${product.pricing}</div>
            </div>
          </div>
        </div>
        
        <div class="ecosystem-note">
          <strong>Part of the Magnolia Cloud Ecosystem</strong><br>
          8 integrated products working together
        </div>
      </div>
    </div>
  </div>
  
  <div class="disclaimer">
    This product is in active development and requires thorough development, review, and testing before production readiness.
  </div>
  
  <div class="footer">
    <div class="footer-logo">Magnolia Cloud LLC | SDVOSB | UEI: QP29PKEBT8F4</div>
    <div class="footer-contact">
      mping@magnoliacloud.net<br>
      magnoliacloud.net
    </div>
  </div>
</div>

</body>
</html>
`;
}

async function generateAllPDFs() {
  console.log('Launching browser...');
  const browser = await puppeteer.launch({ headless: 'new' });
  
  const outputDir = path.join(__dirname, '..', 'output', 'product-one-pagers');
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }
  
  for (const product of products) {
    console.log(`Generating: ${product.name}...`);
    const page = await browser.newPage();
    const html = generateProductHTML(product);
    
    await page.setContent(html, { waitUntil: 'networkidle0' });
    
    const safeName = product.name.replace(/[^a-zA-Z0-9-]/g, '-');
    const outputPath = path.join(outputDir, `${safeName}-OnePager.pdf`);
    
    await page.pdf({
      path: outputPath,
      format: 'Letter',
      printBackground: true,
      margin: { top: '0', right: '0', bottom: '0', left: '0' }
    });
    
    await page.close();
    console.log(`   Created: ${safeName}-OnePager.pdf`);
  }
  
  await browser.close();
  console.log(`\n All ${products.length} product one-pagers generated in: ${outputDir}`);
}

generateAllPDFs().catch(console.error);
