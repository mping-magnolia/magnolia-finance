/**
 * Enhanced Presentation Generator
 * Uses PptxGenJS to create professional PowerPoint presentations
 * 
 * Usage: node scripts/generate-presentations.js [type]
 * Types: investor, capability, overview
 */

const PptxGenJS = require('pptxgenjs');
const fs = require('fs');
const path = require('path');

// Magnolia Cloud Brand Colors
const BRAND = {
  primary: '1e3a8a',      // Deep blue
  secondary: '3b82f6',    // Bright blue
  accent: '10b981',       // Green
  dark: '1e293b',         // Slate dark
  light: 'f8fafc',        // Slate light
  text: '334155',         // Slate text
  white: 'FFFFFF'
};

// Company Data
const COMPANY = {
  name: 'Magnolia Cloud LLC',
  tagline: 'Integrated Enterprise Software Ecosystem',
  address: '229 Wheeler Ave, Nashville, TN 37211',
  email: 'contact@magnoliacloud.net',
  website: 'magnoliacloud.net',
  uei: 'QP29PKEBT8F4',
  ein: '39-3450584',
  cage: 'Pending',
  naics: ['541511', '541512', '541519', '518210', '541715'],
  formed: 'July 28, 2025',
  owner: 'Matthew A. Ping, CEO'
};

// Slide master template
function addMasterSlide(pptx) {
  pptx.defineSlideMaster({
    title: 'MAGNOLIA_MASTER',
    background: { color: BRAND.white },
    objects: [
      // Header bar
      { rect: { x: 0, y: 0, w: '100%', h: 0.5, fill: { color: BRAND.primary } } },
      // Footer bar
      { rect: { x: 0, y: 5.25, w: '100%', h: 0.25, fill: { color: BRAND.secondary } } },
      // Company name in header
      { text: { text: 'MAGNOLIA CLOUD', options: { x: 0.3, y: 0.1, w: 3, h: 0.3, fontSize: 14, bold: true, color: BRAND.white } } }
    ],
    slideNumber: { x: 9.0, y: 5.3, fontSize: 10, color: BRAND.white }
  });
}

// Generate Investor Pitch Deck
function generateInvestorDeck() {
  const pptx = new PptxGenJS();
  pptx.author = 'Magnolia Cloud LLC';
  pptx.title = 'Magnolia Cloud - Investor Pitch Deck';
  pptx.subject = 'Investment Opportunity';
  pptx.company = COMPANY.name;

  addMasterSlide(pptx);

  // Slide 1: Title
  let slide = pptx.addSlide({ masterName: 'MAGNOLIA_MASTER' });
  slide.addText('MAGNOLIA CLOUD', { x: 0.5, y: 1.5, w: 9, h: 1, fontSize: 48, bold: true, color: BRAND.primary, align: 'center' });
  slide.addText('AI-Powered Financial Intelligence Platform', { x: 0.5, y: 2.5, w: 9, h: 0.5, fontSize: 24, color: BRAND.secondary, align: 'center' });
  slide.addText('Investor Presentation | Q1 2026', { x: 0.5, y: 3.5, w: 9, h: 0.5, fontSize: 16, color: BRAND.text, align: 'center' });

  // Slide 2: Problem
  slide = pptx.addSlide({ masterName: 'MAGNOLIA_MASTER' });
  slide.addText('The Problem', { x: 0.5, y: 0.7, w: 9, h: 0.5, fontSize: 32, bold: true, color: BRAND.primary });
  slide.addText([
    { text: '• ', options: { color: BRAND.accent } },
    { text: 'Financial data is fragmented across 20+ systems\n', options: { color: BRAND.text } },
    { text: '• ', options: { color: BRAND.accent } },
    { text: 'Manual analysis takes 40+ hours per decision\n', options: { color: BRAND.text } },
    { text: '• ', options: { color: BRAND.accent } },
    { text: 'Current tools lack AI-native architecture\n', options: { color: BRAND.text } },
    { text: '• ', options: { color: BRAND.accent } },
    { text: 'SMBs priced out of enterprise solutions', options: { color: BRAND.text } }
  ], { x: 0.5, y: 1.5, w: 9, h: 3, fontSize: 20, valign: 'top' });

  // Slide 3: Solution
  slide = pptx.addSlide({ masterName: 'MAGNOLIA_MASTER' });
  slide.addText('Our Solution', { x: 0.5, y: 0.7, w: 9, h: 0.5, fontSize: 32, bold: true, color: BRAND.primary });
  slide.addText('Unified AI-Powered Financial Intelligence', { x: 0.5, y: 1.3, w: 9, h: 0.4, fontSize: 18, color: BRAND.secondary });
  
  // Solution boxes
  const solutions = [
    { title: 'Data Unification', desc: 'Connect all financial sources' },
    { title: 'AI Analysis', desc: 'Automated insights & predictions' },
    { title: 'Real-time Dashboards', desc: 'Live financial visibility' },
    { title: 'Workflow Automation', desc: 'Reduce manual processes 80%' }
  ];
  
  solutions.forEach((sol, i) => {
    const x = 0.5 + (i % 2) * 4.5;
    const y = 2 + Math.floor(i / 2) * 1.5;
    slide.addShape('rect', { x, y, w: 4, h: 1.2, fill: { color: BRAND.light }, line: { color: BRAND.secondary, width: 1 } });
    slide.addText(sol.title, { x, y: y + 0.1, w: 4, h: 0.5, fontSize: 16, bold: true, color: BRAND.primary, align: 'center' });
    slide.addText(sol.desc, { x, y: y + 0.6, w: 4, h: 0.5, fontSize: 12, color: BRAND.text, align: 'center' });
  });

  // Slide 4: Market Opportunity
  slide = pptx.addSlide({ masterName: 'MAGNOLIA_MASTER' });
  slide.addText('Market Opportunity', { x: 0.5, y: 0.7, w: 9, h: 0.5, fontSize: 32, bold: true, color: BRAND.primary });
  
  slide.addText('$50B+', { x: 0.5, y: 1.5, w: 3, h: 1, fontSize: 48, bold: true, color: BRAND.accent, align: 'center' });
  slide.addText('Total Addressable Market', { x: 0.5, y: 2.4, w: 3, h: 0.3, fontSize: 12, color: BRAND.text, align: 'center' });
  
  slide.addText('$12B', { x: 3.5, y: 1.5, w: 3, h: 1, fontSize: 48, bold: true, color: BRAND.secondary, align: 'center' });
  slide.addText('Serviceable Market', { x: 3.5, y: 2.4, w: 3, h: 0.3, fontSize: 12, color: BRAND.text, align: 'center' });
  
  slide.addText('$500M', { x: 6.5, y: 1.5, w: 3, h: 1, fontSize: 48, bold: true, color: BRAND.primary, align: 'center' });
  slide.addText('Initial Target', { x: 6.5, y: 2.4, w: 3, h: 0.3, fontSize: 12, color: BRAND.text, align: 'center' });

  slide.addText('Growing 15% annually as SMBs adopt AI-powered financial tools', { x: 0.5, y: 3.2, w: 9, h: 0.5, fontSize: 14, color: BRAND.text, align: 'center', italic: true });

  // Slide 5: Business Model
  slide = pptx.addSlide({ masterName: 'MAGNOLIA_MASTER' });
  slide.addText('Business Model', { x: 0.5, y: 0.7, w: 9, h: 0.5, fontSize: 32, bold: true, color: BRAND.primary });
  
  const tiers = [
    ['Tier', 'Price', 'Target', 'Features'],
    ['Starter', '$99/mo', 'Freelancers', 'Core analytics, 1 user'],
    ['Professional', '$299/mo', 'Small Business', 'Full suite, 5 users'],
    ['Enterprise', '$999/mo', 'Mid-Market', 'Custom, unlimited users'],
    ['Government', 'Custom', 'Federal/State', 'FedRAMP, compliance']
  ];
  
  slide.addTable(tiers, {
    x: 0.5, y: 1.5, w: 9, h: 2.5,
    fontSize: 12,
    color: BRAND.text,
    border: { type: 'solid', color: BRAND.secondary },
    fill: { color: BRAND.light },
    colW: [2, 1.5, 2.5, 3],
    firstRow: { fill: { color: BRAND.primary }, color: BRAND.white, bold: true }
  });

  // Slide 6: Team
  slide = pptx.addSlide({ masterName: 'MAGNOLIA_MASTER' });
  slide.addText('Leadership Team', { x: 0.5, y: 0.7, w: 9, h: 0.5, fontSize: 32, bold: true, color: BRAND.primary });
  
  slide.addShape('rect', { x: 3, y: 1.5, w: 4, h: 2, fill: { color: BRAND.light }, line: { color: BRAND.secondary } });
  slide.addText('Matthew A. Ping', { x: 3, y: 1.7, w: 4, h: 0.5, fontSize: 20, bold: true, color: BRAND.primary, align: 'center' });
  slide.addText('Founder & CEO', { x: 3, y: 2.2, w: 4, h: 0.3, fontSize: 14, color: BRAND.secondary, align: 'center' });
  slide.addText('Technology entrepreneur with expertise in\nAI/ML, financial systems, and enterprise software', { x: 3, y: 2.6, w: 4, h: 0.8, fontSize: 11, color: BRAND.text, align: 'center' });

  // Slide 7: Ask
  slide = pptx.addSlide({ masterName: 'MAGNOLIA_MASTER' });
  slide.addText('Investment Opportunity', { x: 0.5, y: 0.7, w: 9, h: 0.5, fontSize: 32, bold: true, color: BRAND.primary });
  
  slide.addText('Seeking: $500K Seed Round', { x: 0.5, y: 1.5, w: 9, h: 0.6, fontSize: 28, bold: true, color: BRAND.accent, align: 'center' });
  
  slide.addText([
    { text: 'Use of Funds:\n\n', options: { bold: true, color: BRAND.primary } },
    { text: '40% - Product Development\n', options: { color: BRAND.text } },
    { text: '30% - Sales & Marketing\n', options: { color: BRAND.text } },
    { text: '20% - Operations & Infrastructure\n', options: { color: BRAND.text } },
    { text: '10% - Legal & Compliance', options: { color: BRAND.text } }
  ], { x: 0.5, y: 2.3, w: 4.5, h: 2.5, fontSize: 16 });

  slide.addText([
    { text: '18-Month Milestones:\n\n', options: { bold: true, color: BRAND.primary } },
    { text: 'MVP Launch\n', options: { color: BRAND.text } },
    { text: '50 Paying Customers\n', options: { color: BRAND.text } },
    { text: '$500K ARR\n', options: { color: BRAND.text } },
    { text: 'Series A Ready', options: { color: BRAND.text } }
  ], { x: 5, y: 2.3, w: 4.5, h: 2.5, fontSize: 16 });

  // Slide 8: Contact
  slide = pptx.addSlide({ masterName: 'MAGNOLIA_MASTER' });
  slide.addText('Let\'s Connect', { x: 0.5, y: 1.5, w: 9, h: 0.8, fontSize: 40, bold: true, color: BRAND.primary, align: 'center' });
  slide.addText(COMPANY.owner, { x: 0.5, y: 2.5, w: 9, h: 0.5, fontSize: 24, color: BRAND.secondary, align: 'center' });
  slide.addText(COMPANY.email, { x: 0.5, y: 3.1, w: 9, h: 0.4, fontSize: 18, color: BRAND.text, align: 'center' });
  slide.addText(COMPANY.website, { x: 0.5, y: 3.5, w: 9, h: 0.4, fontSize: 18, color: BRAND.accent, align: 'center' });
  slide.addText(COMPANY.address, { x: 0.5, y: 4, w: 9, h: 0.4, fontSize: 14, color: BRAND.text, align: 'center' });

  return pptx;
}

// Generate Capability Statement Presentation - COMPREHENSIVE VERSION
function generateCapabilityDeck() {
  const pptx = new PptxGenJS();
  pptx.author = 'Magnolia Cloud LLC';
  pptx.title = 'Magnolia Cloud - Capability Statement';
  pptx.company = COMPANY.name;

  addMasterSlide(pptx);

  // Slide 1: Cover
  let slide = pptx.addSlide({ masterName: 'MAGNOLIA_MASTER' });
  slide.addText('CAPABILITY STATEMENT', { x: 0.5, y: 1.3, w: 9, h: 0.8, fontSize: 44, bold: true, color: BRAND.primary, align: 'center' });
  slide.addText(COMPANY.name, { x: 0.5, y: 2.2, w: 9, h: 0.5, fontSize: 26, color: BRAND.secondary, align: 'center' });
  slide.addText('Service-Disabled Veteran-Owned Small Business (SDVOSB)', { x: 0.5, y: 2.9, w: 9, h: 0.4, fontSize: 14, color: BRAND.accent, align: 'center', bold: true });
  slide.addText('AI-Powered Enterprise Software Solutions', { x: 0.5, y: 3.5, w: 9, h: 0.4, fontSize: 16, color: BRAND.text, align: 'center', italic: true });
  
  // Key info bar
  slide.addShape('rect', { x: 0.5, y: 4.2, w: 9, h: 0.8, fill: { color: BRAND.light }, line: { color: BRAND.secondary } });
  slide.addText('UEI: ' + COMPANY.uei + '  |  EIN: ' + COMPANY.ein + '  |  Nashville, TN  |  ' + COMPANY.email, 
    { x: 0.5, y: 4.35, w: 9, h: 0.5, fontSize: 11, color: BRAND.text, align: 'center' });

  // Slide 2: Company Overview & Core Competencies
  slide = pptx.addSlide({ masterName: 'MAGNOLIA_MASTER' });
  
  // Left column - Company Overview
  slide.addText('Company Overview', { x: 0.3, y: 0.7, w: 4.5, h: 0.4, fontSize: 20, bold: true, color: BRAND.primary });
  slide.addText([
    { text: 'Magnolia Cloud LLC is a veteran-owned technology company developing an integrated ecosystem of enterprise software solutions for AI orchestration, cybersecurity, hosting management, and business automation.\n\n' },
    { text: 'UEI: ', options: { bold: true } }, { text: COMPANY.uei + '\n' },
    { text: 'EIN: ', options: { bold: true } }, { text: COMPANY.ein + '\n' },
    { text: 'Founded: ', options: { bold: true } }, { text: COMPANY.formed + '\n' },
    { text: 'Location: ', options: { bold: true } }, { text: 'Nashville, Tennessee\n' },
    { text: 'Structure: ', options: { bold: true } }, { text: 'Single-Member LLC\n' },
    { text: 'Owner: ', options: { bold: true } }, { text: 'Service-Connected Disabled Veteran' }
  ], { x: 0.3, y: 1.2, w: 4.5, h: 3.5, fontSize: 10, color: BRAND.text });

  // Right column - Core Competencies
  slide.addText('Core Competencies', { x: 5, y: 0.7, w: 4.5, h: 0.4, fontSize: 20, bold: true, color: BRAND.primary });
  slide.addShape('rect', { x: 5, y: 1.15, w: 4.5, h: 3.6, fill: { color: BRAND.light }, line: { color: BRAND.secondary } });
  slide.addText([
    { text: 'AI Agent Orchestration\n', options: { bold: true } },
    { text: '  Self-improving multi-agent systems\n\n' },
    { text: 'Cybersecurity Solutions\n', options: { bold: true } },
    { text: '  Firewall, IPS, AI-powered security\n\n' },
    { text: 'Web Hosting Management\n', options: { bold: true } },
    { text: '  Complete hosting stack (WHMCS alt)\n\n' },
    { text: 'Business Automation\n', options: { bold: true } },
    { text: '  Marketing & finance automation\n\n' },
    { text: 'Custom Software Development\n', options: { bold: true } },
    { text: '  Go, TypeScript, cloud-native apps' }
  ], { x: 5.15, y: 1.3, w: 4.2, h: 3.4, fontSize: 10, color: BRAND.text });

  // Slide 3: NAICS Codes & Technology
  slide = pptx.addSlide({ masterName: 'MAGNOLIA_MASTER' });
  
  slide.addText('NAICS Codes', { x: 0.3, y: 0.7, w: 4.5, h: 0.4, fontSize: 20, bold: true, color: BRAND.primary });
  
  const naicsTable = [
    ['Code', 'Description'],
    ['541511', 'Custom Computer Programming Services'],
    ['541512', 'Computer Systems Design Services'],
    ['518210', 'Data Processing, Hosting, and Related Services'],
    ['541519', 'Other Computer Related Services'],
    ['541715', 'R&D in Physical, Engineering, Life Sciences'],
    ['541690', 'Other Scientific and Technical Consulting'],
    ['541613', 'Marketing Consulting Services']
  ];
  
  slide.addTable(naicsTable, {
    x: 0.3, y: 1.15, w: 4.5, h: 2.8,
    fontSize: 9,
    color: BRAND.text,
    border: { type: 'solid', color: BRAND.secondary, pt: 0.5 },
    colW: [0.8, 3.7],
    firstRow: { fill: { color: BRAND.primary }, color: BRAND.white, bold: true },
    rowH: 0.35
  });

  slide.addText('Technology Expertise', { x: 5, y: 0.7, w: 4.5, h: 0.4, fontSize: 20, bold: true, color: BRAND.primary });
  slide.addShape('rect', { x: 5, y: 1.15, w: 4.5, h: 2.8, fill: { color: BRAND.light }, line: { color: BRAND.secondary } });
  slide.addText([
    { text: 'Languages: ', options: { bold: true } }, { text: 'Go, TypeScript, Python\n' },
    { text: 'Frameworks: ', options: { bold: true } }, { text: 'Node.js, Express.js\n' },
    { text: 'Frontend: ', options: { bold: true } }, { text: 'HTMX, Tailwind CSS, templ\n' },
    { text: 'Databases: ', options: { bold: true } }, { text: 'PostgreSQL, Redis, SQLite\n' },
    { text: 'Infrastructure: ', options: { bold: true } }, { text: 'AWS, Docker, Terraform\n' },
    { text: 'Message Queue: ', options: { bold: true } }, { text: 'NATS\n' },
    { text: 'AI/ML: ', options: { bold: true } }, { text: 'Multi-provider support\n' },
    { text: '        ', options: { bold: true } }, { text: '(Claude, OpenAI, Gemini, Ollama)' }
  ], { x: 5.15, y: 1.3, w: 4.2, h: 2.6, fontSize: 10, color: BRAND.text });

  // Registrations
  slide.addText('Registrations & Certifications', { x: 0.3, y: 4.1, w: 9, h: 0.3, fontSize: 14, bold: true, color: BRAND.primary });
  slide.addText('SAM.gov (UEI: ' + COMPANY.uei + ')  |  SDVOSB Eligible  |  Tennessee LLC  |  Edison (TN State Contracts)', 
    { x: 0.3, y: 4.5, w: 9, h: 0.3, fontSize: 10, color: BRAND.text });

  // Slide 4: Product Portfolio
  slide = pptx.addSlide({ masterName: 'MAGNOLIA_MASTER' });
  slide.addText('Product Portfolio', { x: 0.3, y: 0.7, w: 9, h: 0.4, fontSize: 20, bold: true, color: BRAND.primary });
  slide.addText('8 Integrated Enterprise Solutions', { x: 0.3, y: 1.1, w: 9, h: 0.25, fontSize: 12, color: BRAND.text, italic: true });

  const productTable = [
    ['Product', 'Description', 'Market'],
    ['magnolia-orchestration', 'AI agent orchestration with self-improving capabilities', 'AI Platform'],
    ['MSS', 'Go-based firewall and intrusion prevention system', 'Cybersecurity'],
    ['MSS-AI', 'AI-powered security operations for Linux', 'AI Security'],
    ['MAH', 'Complete hosting stack (WHMCS alternative)', 'Hosting'],
    ['Magnolia-Marketing', 'AI marketing orchestration (5 agents)', 'Marketing'],
    ['Magnolia-Finance', 'Funding prep & business planning (6 agents)', 'Business'],
    ['mss-suite', 'Unified security product installer', 'Security'],
    ['Planner', 'Distributed project coordination', 'Project Mgmt']
  ];

  slide.addTable(productTable, {
    x: 0.3, y: 1.45, w: 9.4, h: 3.3,
    fontSize: 9,
    color: BRAND.text,
    border: { type: 'solid', color: BRAND.secondary, pt: 0.5 },
    colW: [2.2, 5.2, 1.5],
    firstRow: { fill: { color: BRAND.primary }, color: BRAND.white, bold: true },
    rowH: 0.36
  });

  // Slide 5: Differentiators & Past Performance
  slide = pptx.addSlide({ masterName: 'MAGNOLIA_MASTER' });
  
  slide.addText('Differentiators', { x: 0.3, y: 0.7, w: 4.5, h: 0.4, fontSize: 20, bold: true, color: BRAND.primary });
  
  const diffItems = [
    { title: 'Veteran-Owned Business', desc: 'SDVOSB eligible for federal set-asides' },
    { title: 'Integrated Ecosystem', desc: '8 products with unified management' },
    { title: 'Modern Technology', desc: 'Go, TypeScript, AI-native architecture' },
    { title: 'Cost Effectiveness', desc: '30-75% savings vs market leaders' },
    { title: 'Rapid Deployment', desc: 'Weeks not months implementation' }
  ];

  diffItems.forEach((item, i) => {
    const y = 1.2 + i * 0.65;
    slide.addShape('rect', { x: 0.3, y, w: 0.1, h: 0.55, fill: { color: BRAND.accent } });
    slide.addText(item.title, { x: 0.5, y, w: 4.3, h: 0.28, fontSize: 11, bold: true, color: BRAND.primary });
    slide.addText(item.desc, { x: 0.5, y: y + 0.28, w: 4.3, h: 0.25, fontSize: 9, color: BRAND.text });
  });

  // Contact box
  slide.addText('Contact Information', { x: 5, y: 0.7, w: 4.5, h: 0.4, fontSize: 20, bold: true, color: BRAND.primary });
  slide.addShape('rect', { x: 5, y: 1.15, w: 4.5, h: 2.8, fill: { color: BRAND.primary } });
  slide.addText([
    { text: COMPANY.name + '\n\n', options: { fontSize: 16, bold: true } },
    { text: COMPANY.owner + '\n\n', options: { fontSize: 12 } },
    { text: COMPANY.address + '\n\n', options: { fontSize: 11 } },
    { text: COMPANY.email + '\n', options: { fontSize: 11 } },
    { text: COMPANY.website + '\n\n', options: { fontSize: 11 } },
    { text: 'UEI: ' + COMPANY.uei, options: { fontSize: 10 } }
  ], { x: 5.2, y: 1.35, w: 4.1, h: 2.5, color: BRAND.white, align: 'center' });

  // Target Markets
  slide.addText('Target Markets', { x: 0.3, y: 4.2, w: 9, h: 0.3, fontSize: 14, bold: true, color: BRAND.primary });
  slide.addText('Federal Government  |  State & Local Government  |  Commercial Enterprise  |  Technology Companies  |  Hosting Providers', 
    { x: 0.3, y: 4.55, w: 9, h: 0.3, fontSize: 10, color: BRAND.text });

  // Slide 6: One-Page Summary (Traditional Capability Statement Format)
  slide = pptx.addSlide({ masterName: 'MAGNOLIA_MASTER' });
  
  // This is the traditional one-page format often requested
  slide.addText('CAPABILITY STATEMENT SUMMARY', { x: 0.3, y: 0.6, w: 9, h: 0.35, fontSize: 18, bold: true, color: BRAND.primary, align: 'center' });
  
  // Four quadrant layout
  // Top Left - Core Competencies
  slide.addShape('rect', { x: 0.3, y: 1.0, w: 4.5, h: 1.9, fill: { color: BRAND.light }, line: { color: BRAND.primary } });
  slide.addText('CORE COMPETENCIES', { x: 0.4, y: 1.05, w: 4.3, h: 0.25, fontSize: 10, bold: true, color: BRAND.primary });
  slide.addText('- AI Agent Orchestration Systems\n- Cybersecurity (Firewall/IPS)\n- Web Hosting Management\n- Custom Software Development\n- Cloud-Native Applications\n- Business Process Automation', 
    { x: 0.4, y: 1.35, w: 4.3, h: 1.5, fontSize: 9, color: BRAND.text });

  // Top Right - Differentiators
  slide.addShape('rect', { x: 5, y: 1.0, w: 4.5, h: 1.9, fill: { color: BRAND.light }, line: { color: BRAND.primary } });
  slide.addText('DIFFERENTIATORS', { x: 5.1, y: 1.05, w: 4.3, h: 0.25, fontSize: 10, bold: true, color: BRAND.primary });
  slide.addText('- Service-Disabled Veteran-Owned\n- 8-Product Integrated Ecosystem\n- AI-Native Architecture\n- Modern Tech (Go, TypeScript)\n- 30-75% Cost Savings\n- Rapid Deployment', 
    { x: 5.1, y: 1.35, w: 4.3, h: 1.5, fontSize: 9, color: BRAND.text });

  // Bottom Left - Company Data
  slide.addShape('rect', { x: 0.3, y: 3.0, w: 4.5, h: 1.9, fill: { color: BRAND.primary } });
  slide.addText('COMPANY DATA', { x: 0.4, y: 3.05, w: 4.3, h: 0.25, fontSize: 10, bold: true, color: BRAND.white });
  slide.addText('UEI: ' + COMPANY.uei + '\nEIN: ' + COMPANY.ein + '\nSDVOSB: Eligible\nSAM.gov: Registered\n\nNAICS: 541511, 541512, 518210,\n541519, 541715, 541690', 
    { x: 0.4, y: 3.35, w: 4.3, h: 1.5, fontSize: 9, color: BRAND.white });

  // Bottom Right - Contact
  slide.addShape('rect', { x: 5, y: 3.0, w: 4.5, h: 1.9, fill: { color: BRAND.secondary } });
  slide.addText('CONTACT', { x: 5.1, y: 3.05, w: 4.3, h: 0.25, fontSize: 10, bold: true, color: BRAND.white });
  slide.addText(COMPANY.name + '\n' + COMPANY.owner + '\n\n' + COMPANY.address + '\n\n' + COMPANY.email + '\n' + COMPANY.website, 
    { x: 5.1, y: 3.35, w: 4.3, h: 1.5, fontSize: 9, color: BRAND.white });

  return pptx;
}

// Generate Company Overview Deck - COMPREHENSIVE VERSION
function generateOverviewDeck() {
  const pptx = new PptxGenJS();
  pptx.author = 'Magnolia Cloud LLC';
  pptx.title = 'Magnolia Cloud - Company Overview';
  pptx.company = COMPANY.name;

  addMasterSlide(pptx);

  // Slide 1: Title
  let slide = pptx.addSlide({ masterName: 'MAGNOLIA_MASTER' });
  slide.addText('MAGNOLIA CLOUD', { x: 0.5, y: 1.8, w: 9, h: 0.8, fontSize: 48, bold: true, color: BRAND.primary, align: 'center' });
  slide.addText('Integrated Enterprise Software Ecosystem', { x: 0.5, y: 2.7, w: 9, h: 0.5, fontSize: 22, color: BRAND.secondary, align: 'center' });
  slide.addText('AI-Powered Solutions for Security, Hosting & Business Automation', { x: 0.5, y: 3.3, w: 9, h: 0.4, fontSize: 14, color: BRAND.text, align: 'center', italic: true });
  slide.addText('Service-Disabled Veteran-Owned Small Business (SDVOSB)', { x: 0.5, y: 4.2, w: 9, h: 0.3, fontSize: 12, color: BRAND.accent, align: 'center', bold: true });

  // Slide 2: Company Profile
  slide = pptx.addSlide({ masterName: 'MAGNOLIA_MASTER' });
  slide.addText('Company Profile', { x: 0.5, y: 0.7, w: 9, h: 0.5, fontSize: 32, bold: true, color: BRAND.primary });
  
  // Left column
  slide.addText([
    { text: 'About Us\n', options: { bold: true, fontSize: 14, color: BRAND.secondary } },
    { text: 'Magnolia Cloud LLC is a veteran-owned technology company developing an integrated ecosystem of enterprise software solutions spanning AI orchestration, cybersecurity, web hosting management, and business automation.\n\n', options: { fontSize: 11 } },
    { text: 'Mission\n', options: { bold: true, fontSize: 14, color: BRAND.secondary } },
    { text: 'To provide innovative, cost-effective technology solutions that empower businesses through integrated software ecosystems.', options: { fontSize: 11 } }
  ], { x: 0.5, y: 1.3, w: 4.3, h: 3.5, color: BRAND.text, valign: 'top' });

  // Right column - key facts
  slide.addShape('rect', { x: 5, y: 1.3, w: 4.5, h: 3.5, fill: { color: BRAND.light }, line: { color: BRAND.secondary } });
  slide.addText('Key Facts', { x: 5.2, y: 1.4, w: 4.1, h: 0.4, fontSize: 14, bold: true, color: BRAND.primary });
  slide.addText([
    { text: 'Founded: ', options: { bold: true } }, { text: 'July 2025\n' },
    { text: 'Location: ', options: { bold: true } }, { text: 'Nashville, Tennessee\n' },
    { text: 'Owner: ', options: { bold: true } }, { text: 'Service-Connected Disabled Veteran\n' },
    { text: 'Structure: ', options: { bold: true } }, { text: 'LLC (Single Member)\n' },
    { text: 'UEI: ', options: { bold: true } }, { text: COMPANY.uei + '\n' },
    { text: 'EIN: ', options: { bold: true } }, { text: COMPANY.ein + '\n\n' },
    { text: 'SDVOSB Eligible\n', options: { bold: true, color: BRAND.accent } },
    { text: 'Federal Set-Aside Contracts', options: { color: BRAND.accent } }
  ], { x: 5.2, y: 1.9, w: 4.1, h: 2.8, fontSize: 11, color: BRAND.text });

  // Slide 3: Ecosystem Architecture
  slide = pptx.addSlide({ masterName: 'MAGNOLIA_MASTER' });
  slide.addText('The Magnolia Cloud Ecosystem', { x: 0.5, y: 0.7, w: 9, h: 0.5, fontSize: 32, bold: true, color: BRAND.primary });
  slide.addText('8 Integrated Products Across 4 Technology Layers', { x: 0.5, y: 1.2, w: 9, h: 0.3, fontSize: 14, color: BRAND.text, italic: true });

  // Layer boxes
  const layers = [
    { name: 'AI ORCHESTRATION LAYER', products: 'magnolia-orchestration, Magnolia-Marketing, Magnolia-Finance', y: 1.7, color: BRAND.primary },
    { name: 'SECURITY LAYER', products: 'MSS (Firewall/IPS), MSS-AI (AI Security), mss-suite', y: 2.6, color: BRAND.secondary },
    { name: 'HOSTING LAYER', products: 'MAH - Magnolia Auto Host (WHMCS Alternative)', y: 3.5, color: BRAND.accent },
    { name: 'PLANNING LAYER', products: 'Planner - Distributed Project Coordination', y: 4.4, color: BRAND.dark }
  ];

  layers.forEach(layer => {
    slide.addShape('rect', { x: 0.5, y: layer.y, w: 9, h: 0.75, fill: { color: layer.color }, line: { color: layer.color } });
    slide.addText(layer.name, { x: 0.7, y: layer.y + 0.1, w: 3, h: 0.3, fontSize: 12, bold: true, color: BRAND.white });
    slide.addText(layer.products, { x: 3.5, y: layer.y + 0.1, w: 5.8, h: 0.55, fontSize: 10, color: BRAND.white, valign: 'middle' });
  });

  // Slide 4: Product Portfolio (Part 1)
  slide = pptx.addSlide({ masterName: 'MAGNOLIA_MASTER' });
  slide.addText('Product Portfolio', { x: 0.5, y: 0.7, w: 9, h: 0.5, fontSize: 32, bold: true, color: BRAND.primary });

  const products1 = [
    { name: 'magnolia-orchestration', desc: 'Enterprise AI agent orchestration with self-improving capabilities', market: '$5B TAM' },
    { name: 'MSS (Magnolia Secure Server)', desc: 'Go-based firewall and intrusion prevention system', market: '$15B TAM' },
    { name: 'MSS-AI', desc: 'AI-powered security operations for Linux administration', market: '$8B TAM' },
    { name: 'MAH (Magnolia Auto Host)', desc: 'Complete hosting stack replacement (WHMCS alternative)', market: '$10B TAM' }
  ];

  products1.forEach((prod, i) => {
    const y = 1.4 + i * 0.95;
    slide.addShape('rect', { x: 0.5, y, w: 9, h: 0.85, fill: { color: BRAND.light }, line: { color: BRAND.secondary, width: 0.5 } });
    slide.addText(prod.name, { x: 0.7, y: y + 0.1, w: 5, h: 0.3, fontSize: 12, bold: true, color: BRAND.primary });
    slide.addText(prod.market, { x: 7.5, y: y + 0.1, w: 1.8, h: 0.3, fontSize: 10, bold: true, color: BRAND.accent, align: 'right' });
    slide.addText(prod.desc, { x: 0.7, y: y + 0.45, w: 8, h: 0.3, fontSize: 10, color: BRAND.text });
  });

  // Slide 5: Product Portfolio (Part 2)
  slide = pptx.addSlide({ masterName: 'MAGNOLIA_MASTER' });
  slide.addText('Product Portfolio (continued)', { x: 0.5, y: 0.7, w: 9, h: 0.5, fontSize: 32, bold: true, color: BRAND.primary });

  const products2 = [
    { name: 'Magnolia-Marketing', desc: 'AI-powered marketing orchestration with 5 specialized agents', market: '$25B TAM' },
    { name: 'Magnolia-Finance', desc: 'Funding preparation and business planning platform with 6 agents', market: '$5B TAM' },
    { name: 'mss-suite', desc: 'Unified installer for security product deployment', market: 'Security Tools' },
    { name: 'Planner', desc: 'Distributed planning and project coordination tool', market: 'Project Mgmt' }
  ];

  products2.forEach((prod, i) => {
    const y = 1.4 + i * 0.95;
    slide.addShape('rect', { x: 0.5, y, w: 9, h: 0.85, fill: { color: BRAND.light }, line: { color: BRAND.secondary, width: 0.5 } });
    slide.addText(prod.name, { x: 0.7, y: y + 0.1, w: 5, h: 0.3, fontSize: 12, bold: true, color: BRAND.primary });
    slide.addText(prod.market, { x: 7.5, y: y + 0.1, w: 1.8, h: 0.3, fontSize: 10, bold: true, color: BRAND.accent, align: 'right' });
    slide.addText(prod.desc, { x: 0.7, y: y + 0.45, w: 8, h: 0.3, fontSize: 10, color: BRAND.text });
  });

  // Slide 6: Technology Stack
  slide = pptx.addSlide({ masterName: 'MAGNOLIA_MASTER' });
  slide.addText('Technology Stack', { x: 0.5, y: 0.7, w: 9, h: 0.5, fontSize: 32, bold: true, color: BRAND.primary });

  const techTable = [
    ['Category', 'Technologies'],
    ['Backend', 'Go 1.21+, TypeScript/Node.js 18+, Express.js'],
    ['Frontend', 'HTMX, Tailwind CSS, templ (type-safe templates)'],
    ['Databases', 'PostgreSQL, SQLite, Redis'],
    ['Message Queue', 'NATS (agent coordination)'],
    ['Infrastructure', 'Docker, AWS, Terraform, systemd'],
    ['AI/ML', 'Multi-provider (Claude, OpenAI, Gemini, Ollama)']
  ];

  slide.addTable(techTable, {
    x: 0.5, y: 1.4, w: 9, h: 3.2,
    fontSize: 11,
    color: BRAND.text,
    border: { type: 'solid', color: BRAND.secondary, pt: 0.5 },
    colW: [2.5, 6.5],
    firstRow: { fill: { color: BRAND.primary }, color: BRAND.white, bold: true },
    rowH: 0.45
  });

  // Slide 7: Market Opportunity
  slide = pptx.addSlide({ masterName: 'MAGNOLIA_MASTER' });
  slide.addText('Market Opportunity', { x: 0.5, y: 0.7, w: 9, h: 0.5, fontSize: 32, bold: true, color: BRAND.primary });

  // Market size boxes
  slide.addShape('rect', { x: 0.5, y: 1.4, w: 2.8, h: 1.6, fill: { color: BRAND.primary } });
  slide.addText('$60B+', { x: 0.5, y: 1.6, w: 2.8, h: 0.7, fontSize: 32, bold: true, color: BRAND.white, align: 'center' });
  slide.addText('Total Addressable\nMarket (TAM)', { x: 0.5, y: 2.3, w: 2.8, h: 0.6, fontSize: 11, color: BRAND.white, align: 'center' });

  slide.addShape('rect', { x: 3.5, y: 1.4, w: 2.8, h: 1.6, fill: { color: BRAND.secondary } });
  slide.addText('$12B', { x: 3.5, y: 1.6, w: 2.8, h: 0.7, fontSize: 32, bold: true, color: BRAND.white, align: 'center' });
  slide.addText('Serviceable Market\n(US Focus)', { x: 3.5, y: 2.3, w: 2.8, h: 0.6, fontSize: 11, color: BRAND.white, align: 'center' });

  slide.addShape('rect', { x: 6.5, y: 1.4, w: 3, h: 1.6, fill: { color: BRAND.accent } });
  slide.addText('$155K-620K', { x: 6.5, y: 1.6, w: 3, h: 0.7, fontSize: 24, bold: true, color: BRAND.white, align: 'center' });
  slide.addText('Obtainable Market\n(Year 1-2)', { x: 6.5, y: 2.3, w: 3, h: 0.6, fontSize: 11, color: BRAND.white, align: 'center' });

  // Market segments
  slide.addText('Market Segments:', { x: 0.5, y: 3.3, w: 9, h: 0.3, fontSize: 14, bold: true, color: BRAND.primary });
  const segments = [
    ['AI Orchestration', 'Server Security', 'Web Hosting Mgmt', 'Marketing Automation', 'Business Services'],
    ['$5B TAM', '$15B TAM', '$10B TAM', '$25B TAM', '$5B TAM']
  ];
  slide.addTable(segments, {
    x: 0.5, y: 3.7, w: 9, h: 0.9,
    fontSize: 10,
    align: 'center',
    border: { type: 'solid', color: BRAND.secondary },
    firstRow: { fill: { color: BRAND.light }, bold: true }
  });

  // Slide 8: Competitive Advantages
  slide = pptx.addSlide({ masterName: 'MAGNOLIA_MASTER' });
  slide.addText('Competitive Advantages', { x: 0.5, y: 0.7, w: 9, h: 0.5, fontSize: 32, bold: true, color: BRAND.primary });

  const advantages = [
    { title: 'Veteran-Owned Business', desc: 'SDVOSB eligible for federal set-aside contracts and veteran-specific funding programs' },
    { title: 'Integrated Ecosystem', desc: '8 products designed to work together, creating cross-sell opportunities and unified management' },
    { title: 'Modern Technology', desc: 'Built on Go and TypeScript with AI integration throughout for performance and maintainability' },
    { title: 'AI Differentiation', desc: 'Self-improving agents and multi-agent systems provide unique capabilities' },
    { title: 'Cost Effectiveness', desc: '30-75% cost savings compared to market leaders through efficient architecture' }
  ];

  advantages.forEach((adv, i) => {
    const y = 1.3 + i * 0.75;
    slide.addShape('rect', { x: 0.5, y, w: 0.15, h: 0.65, fill: { color: BRAND.accent } });
    slide.addText(adv.title, { x: 0.8, y, w: 8.5, h: 0.3, fontSize: 13, bold: true, color: BRAND.primary });
    slide.addText(adv.desc, { x: 0.8, y: y + 0.32, w: 8.5, h: 0.35, fontSize: 10, color: BRAND.text });
  });

  // Slide 9: Business Classifications
  slide = pptx.addSlide({ masterName: 'MAGNOLIA_MASTER' });
  slide.addText('Business Classifications', { x: 0.5, y: 0.7, w: 9, h: 0.5, fontSize: 32, bold: true, color: BRAND.primary });

  // NAICS Codes
  slide.addText('NAICS Codes', { x: 0.5, y: 1.3, w: 4, h: 0.3, fontSize: 16, bold: true, color: BRAND.secondary });
  slide.addText([
    { text: '541511 ', options: { bold: true } }, { text: 'Custom Computer Programming\n' },
    { text: '541512 ', options: { bold: true } }, { text: 'Computer Systems Design\n' },
    { text: '518210 ', options: { bold: true } }, { text: 'Data Processing & Hosting\n' },
    { text: '541519 ', options: { bold: true } }, { text: 'Other Computer Services\n' },
    { text: '541715 ', options: { bold: true } }, { text: 'R&D in Physical Sciences' }
  ], { x: 0.5, y: 1.7, w: 4.3, h: 2, fontSize: 10, color: BRAND.text });

  // Registrations
  slide.addText('Registrations', { x: 5, y: 1.3, w: 4.5, h: 0.3, fontSize: 16, bold: true, color: BRAND.secondary });
  slide.addShape('rect', { x: 5, y: 1.65, w: 4.5, h: 2.2, fill: { color: BRAND.light }, line: { color: BRAND.secondary } });
  slide.addText([
    { text: 'SAM.gov: ', options: { bold: true } }, { text: 'UEI ' + COMPANY.uei + '\n' },
    { text: 'EIN: ', options: { bold: true } }, { text: COMPANY.ein + '\n' },
    { text: 'SDVOSB: ', options: { bold: true } }, { text: 'Eligible\n' },
    { text: 'State: ', options: { bold: true } }, { text: 'Tennessee LLC\n' },
    { text: 'Edison: ', options: { bold: true } }, { text: 'Active (TN Contracts)' }
  ], { x: 5.2, y: 1.8, w: 4.1, h: 1.9, fontSize: 11, color: BRAND.text });

  // Target Markets
  slide.addText('Target Markets', { x: 0.5, y: 4, w: 9, h: 0.3, fontSize: 16, bold: true, color: BRAND.secondary });
  slide.addText('Federal Government (SDVOSB)  |  State & Local Government  |  Commercial Enterprise  |  Technology Companies', 
    { x: 0.5, y: 4.4, w: 9, h: 0.3, fontSize: 11, color: BRAND.text, align: 'center' });

  // Slide 10: Contact
  slide = pptx.addSlide({ masterName: 'MAGNOLIA_MASTER' });
  slide.addText('Get In Touch', { x: 0.5, y: 1.5, w: 9, h: 0.7, fontSize: 40, bold: true, color: BRAND.primary, align: 'center' });
  
  slide.addShape('rect', { x: 2.5, y: 2.4, w: 5, h: 2.2, fill: { color: BRAND.light }, line: { color: BRAND.secondary, width: 1 } });
  slide.addText([
    { text: COMPANY.name + '\n', options: { fontSize: 18, bold: true, color: BRAND.primary } },
    { text: COMPANY.owner + '\n\n', options: { fontSize: 14, color: BRAND.secondary } },
    { text: COMPANY.address + '\n\n', options: { fontSize: 12 } },
    { text: COMPANY.email + '\n', options: { fontSize: 12, color: BRAND.accent } },
    { text: COMPANY.website, options: { fontSize: 12, color: BRAND.accent } }
  ], { x: 2.7, y: 2.6, w: 4.6, h: 2, color: BRAND.text, align: 'center' });

  slide.addText('Service-Disabled Veteran-Owned Small Business', { x: 0.5, y: 4.8, w: 9, h: 0.3, fontSize: 11, color: BRAND.accent, align: 'center', bold: true });

  return pptx;
}

// Main execution
async function main() {
  const outputDir = path.join(__dirname, '..', 'shareable-documents', 'presentations');
  
  // Ensure output directory exists
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }

  const type = process.argv[2] || 'all';
  
  console.log('Generating presentations...\n');

  try {
    if (type === 'investor' || type === 'all') {
      const investorDeck = generateInvestorDeck();
      const investorPath = path.join(outputDir, 'Magnolia_Cloud_Investor_Pitch.pptx');
      await investorDeck.writeFile({ fileName: investorPath });
      console.log(`Created: ${investorPath}`);
    }

    if (type === 'capability' || type === 'all') {
      const capabilityDeck = generateCapabilityDeck();
      const capabilityPath = path.join(outputDir, 'Magnolia_Cloud_Capability_Statement.pptx');
      await capabilityDeck.writeFile({ fileName: capabilityPath });
      console.log(`Created: ${capabilityPath}`);
    }

    if (type === 'overview' || type === 'all') {
      const overviewDeck = generateOverviewDeck();
      const overviewPath = path.join(outputDir, 'Magnolia_Cloud_Overview.pptx');
      await overviewDeck.writeFile({ fileName: overviewPath });
      console.log(`Created: ${overviewPath}`);
    }

    console.log('\nPresentation generation complete!');
  } catch (error) {
    console.error('Error generating presentations:', error);
    process.exit(1);
  }
}

main();
