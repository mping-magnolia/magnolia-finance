/**
 * Magnolia Cloud Company Overview Presentation Generator
 * Uses PptxGenJS to create a professional PowerPoint presentation
 */

const PptxGenJS = require('pptxgenjs');
const fs = require('fs');
const path = require('path');

// Design System Colors (matching website)
const COLORS = {
  primaryNavy: '1e3a8a',
  primaryLight: '3b82f6',
  accentSlate: '64748b',
  white: 'FFFFFF',
  lightGray: 'f8fafc',
  darkGray: '334155',
  textDark: '1e293b'
};

// Common slide styling
const TITLE_STYLE = {
  fontSize: 32,
  bold: true,
  color: COLORS.primaryNavy,
  fontFace: 'Arial'
};

const SUBTITLE_STYLE = {
  fontSize: 18,
  color: COLORS.accentSlate,
  fontFace: 'Arial'
};

const BODY_STYLE = {
  fontSize: 14,
  color: COLORS.textDark,
  fontFace: 'Arial'
};

const BULLET_STYLE = {
  fontSize: 16,
  color: COLORS.textDark,
  fontFace: 'Arial',
  bullet: { type: 'bullet', color: COLORS.primaryLight }
};

function createPresentation() {
  const pptx = new PptxGenJS();
  
  // Set presentation properties
  pptx.author = 'Magnolia Cloud LLC';
  pptx.title = 'Magnolia Cloud Company Overview';
  pptx.subject = 'Company Overview Presentation';
  pptx.company = 'Magnolia Cloud LLC';
  
  // Define slide master with branding
  pptx.defineSlideMaster({
    title: 'MAGNOLIA_MASTER',
    background: { color: COLORS.white },
    objects: [
      // Header bar
      { rect: { x: 0, y: 0, w: '100%', h: 0.5, fill: { color: COLORS.primaryNavy } } },
      // Footer
      { text: { text: 'Magnolia Cloud LLC | Confidential', options: { x: 0.5, y: 5.3, w: 4, h: 0.3, fontSize: 8, color: COLORS.accentSlate } } },
      { text: { text: '© 2026 Magnolia Cloud LLC', options: { x: 8, y: 5.3, w: 2, h: 0.3, fontSize: 8, color: COLORS.accentSlate, align: 'right' } } }
    ]
  });

  // ============== SLIDE 1: Title Slide ==============
  let slide = pptx.addSlide();
  slide.addShape(pptx.ShapeType.rect, { x: 0, y: 0, w: '100%', h: '100%', fill: { color: COLORS.primaryNavy } });
  slide.addText('Magnolia Cloud LLC', { x: 0.5, y: 1.5, w: 9, h: 1, fontSize: 44, bold: true, color: COLORS.white, fontFace: 'Arial' });
  slide.addText('Integrated Enterprise Software Solutions', { x: 0.5, y: 2.5, w: 9, h: 0.5, fontSize: 24, color: COLORS.lightGray, fontFace: 'Arial' });
  slide.addText('Service-Disabled Veteran-Owned Small Business (SDVOSB)', { x: 0.5, y: 3.2, w: 9, h: 0.4, fontSize: 16, color: COLORS.primaryLight, fontFace: 'Arial' });
  slide.addText([
    { text: 'Nashville, Tennessee | Founded 2024', options: { breakLine: true } },
    { text: 'mping@magnoliacloud.net', options: {} }
  ], { x: 0.5, y: 4.5, w: 9, h: 0.8, fontSize: 14, color: COLORS.lightGray, fontFace: 'Arial' });

  // ============== SLIDE 2: Executive Summary ==============
  slide = pptx.addSlide({ masterName: 'MAGNOLIA_MASTER' });
  slide.addText('At a Glance', { x: 0.5, y: 0.7, w: 9, h: 0.6, ...TITLE_STYLE });
  slide.addText([
    { text: '8 Integrated Products', options: { bullet: true, breakLine: true } },
    { text: 'Complete enterprise software ecosystem', options: { fontSize: 14, color: COLORS.accentSlate, breakLine: true, indentLevel: 1 } },
    { text: '$60B+ Total Addressable Market', options: { bullet: true, breakLine: true } },
    { text: 'AI, Security, Hosting, Marketing, Business Services', options: { fontSize: 14, color: COLORS.accentSlate, breakLine: true, indentLevel: 1 } },
    { text: 'All Products in Active Development', options: { bullet: true, breakLine: true } },
    { text: 'Require thorough development, review, and testing before production', options: { fontSize: 14, color: COLORS.accentSlate, breakLine: true, indentLevel: 1 } },
    { text: 'SDVOSB Certified', options: { bullet: true, breakLine: true } },
    { text: 'Federal set-aside contract eligibility', options: { fontSize: 14, color: COLORS.accentSlate, breakLine: true, indentLevel: 1 } },
    { text: 'Nashville, Tennessee', options: { bullet: true, breakLine: true } },
    { text: 'Technology hub location', options: { fontSize: 14, color: COLORS.accentSlate, indentLevel: 1 } }
  ], { x: 0.5, y: 1.5, w: 9, h: 3.5, fontSize: 18, color: COLORS.textDark, fontFace: 'Arial', valign: 'top' });

  // ============== SLIDE 3: Company Overview ==============
  slide = pptx.addSlide({ masterName: 'MAGNOLIA_MASTER' });
  slide.addText('Who We Are', { x: 0.5, y: 0.7, w: 9, h: 0.6, ...TITLE_STYLE });
  slide.addText(
    'Magnolia Cloud LLC is a veteran-owned technology company developing an integrated ecosystem of enterprise software solutions. Founded in 2024 and based in Nashville, Tennessee, the company operates as a Service-Disabled Veteran-Owned Small Business (SDVOSB) eligible for federal set-aside contracts.',
    { x: 0.5, y: 1.5, w: 9, h: 1.2, fontSize: 16, color: COLORS.textDark, fontFace: 'Arial', valign: 'top' }
  );
  slide.addText('Our Mission', { x: 0.5, y: 3, w: 9, h: 0.4, fontSize: 20, bold: true, color: COLORS.primaryNavy, fontFace: 'Arial' });
  slide.addText(
    'To provide innovative, cost-effective technology solutions that empower businesses through integrated software ecosystems, while leveraging veteran-owned business advantages.',
    { x: 0.5, y: 3.5, w: 9, h: 1, fontSize: 16, color: COLORS.textDark, fontFace: 'Arial', valign: 'top', italic: true }
  );

  // ============== SLIDE 4: Market Opportunity ==============
  slide = pptx.addSlide({ masterName: 'MAGNOLIA_MASTER' });
  slide.addText('The Opportunity', { x: 0.5, y: 0.7, w: 9, h: 0.6, ...TITLE_STYLE });
  
  // Market size boxes
  const marketData = [
    { label: 'TAM', value: '$60B+', desc: 'Total Addressable Market' },
    { label: 'SAM', value: '$12B', desc: 'Serviceable Market (US)' },
    { label: 'SOM', value: '$155K-$620K', desc: 'Year 1-2 Target' }
  ];
  
  marketData.forEach((item, i) => {
    const x = 0.5 + (i * 3.2);
    slide.addShape(pptx.ShapeType.rect, { x, y: 1.4, w: 3, h: 1.5, fill: { color: COLORS.lightGray }, line: { color: COLORS.primaryLight, width: 1 } });
    slide.addText(item.value, { x, y: 1.5, w: 3, h: 0.6, fontSize: 28, bold: true, color: COLORS.primaryNavy, align: 'center', fontFace: 'Arial' });
    slide.addText(item.desc, { x, y: 2.2, w: 3, h: 0.4, fontSize: 12, color: COLORS.accentSlate, align: 'center', fontFace: 'Arial' });
  });
  
  // Market segments table
  slide.addText('Market Segments', { x: 0.5, y: 3.2, w: 9, h: 0.4, fontSize: 18, bold: true, color: COLORS.primaryNavy, fontFace: 'Arial' });
  slide.addTable([
    [{ text: 'Segment', options: { bold: true, fill: { color: COLORS.primaryNavy }, color: COLORS.white } }, 
     { text: 'TAM', options: { bold: true, fill: { color: COLORS.primaryNavy }, color: COLORS.white } }],
    ['AI Orchestration', '$5B'],
    ['Server Security', '$15B'],
    ['Web Hosting Management', '$10B'],
    ['Marketing Automation', '$25B'],
    ['Business Services', '$5B']
  ], { x: 0.5, y: 3.7, w: 6, h: 1.5, fontSize: 11, fontFace: 'Arial', border: { color: COLORS.accentSlate, pt: 0.5 } });

  // ============== SLIDE 5: Ecosystem ==============
  slide = pptx.addSlide({ masterName: 'MAGNOLIA_MASTER' });
  slide.addText('8 Integrated Products', { x: 0.5, y: 0.7, w: 9, h: 0.6, ...TITLE_STYLE });
  
  const products = [
    { name: 'magnolia-orchestration', desc: 'AI Agent Orchestration', status: 'In Development' },
    { name: 'MSS', desc: 'Secure Server/Firewall', status: 'In Testing' },
    { name: 'MSS-AI', desc: 'AI Security System', status: 'In Development' },
    { name: 'MAH', desc: 'Hosting Control Panel', status: 'PreAlpha' },
    { name: 'Magnolia-Marketing', desc: 'Marketing Agents', status: 'In Development' },
    { name: 'Magnolia-Finance', desc: 'Finance Agents', status: 'In Development' },
    { name: 'mss-suite', desc: 'Unified Installer', status: 'In Development' },
    { name: 'Planner', desc: 'Project Management', status: 'In Development' }
  ];
  
  products.forEach((prod, i) => {
    const row = Math.floor(i / 4);
    const col = i % 4;
    const x = 0.3 + (col * 2.4);
    const y = 1.4 + (row * 1.6);
    
    slide.addShape(pptx.ShapeType.rect, { x, y, w: 2.2, h: 1.4, fill: { color: COLORS.lightGray }, line: { color: COLORS.primaryLight, width: 1 } });
    slide.addText(prod.name, { x, y: y + 0.1, w: 2.2, h: 0.4, fontSize: 11, bold: true, color: COLORS.primaryNavy, align: 'center', fontFace: 'Arial' });
    slide.addText(prod.desc, { x, y: y + 0.5, w: 2.2, h: 0.4, fontSize: 10, color: COLORS.textDark, align: 'center', fontFace: 'Arial' });
    slide.addText(prod.status, { x, y: y + 0.9, w: 2.2, h: 0.3, fontSize: 9, color: COLORS.accentSlate, align: 'center', fontFace: 'Arial', italic: true });
  });
  
  slide.addText('All products in active development - require thorough development, review, and testing before production readiness', 
    { x: 0.5, y: 4.8, w: 9, h: 0.3, fontSize: 10, color: COLORS.accentSlate, fontFace: 'Arial', italic: true });

  // ============== SLIDE 6: Competitive Advantages ==============
  slide = pptx.addSlide({ masterName: 'MAGNOLIA_MASTER' });
  slide.addText('Why Magnolia Cloud?', { x: 0.5, y: 0.7, w: 9, h: 0.6, ...TITLE_STYLE });
  
  const advantages = [
    { title: 'Veteran-Owned Status', desc: 'SDVOSB eligibility, federal contracts, veteran funding' },
    { title: 'Integrated Ecosystem', desc: '8 products work together, cross-sell opportunities' },
    { title: 'Modern Technology', desc: 'Go, TypeScript, AI integration throughout' },
    { title: 'AI Differentiation', desc: 'Self-improving agents, multi-agent systems' },
    { title: 'Cost Advantages', desc: '30-75% savings vs. market leaders' }
  ];
  
  advantages.forEach((adv, i) => {
    const y = 1.4 + (i * 0.7);
    slide.addShape(pptx.ShapeType.ellipse, { x: 0.5, y: y + 0.1, w: 0.4, h: 0.4, fill: { color: COLORS.primaryLight } });
    slide.addText((i + 1).toString(), { x: 0.5, y: y + 0.15, w: 0.4, h: 0.3, fontSize: 14, bold: true, color: COLORS.white, align: 'center', fontFace: 'Arial' });
    slide.addText(adv.title, { x: 1.1, y, w: 3, h: 0.35, fontSize: 16, bold: true, color: COLORS.primaryNavy, fontFace: 'Arial' });
    slide.addText(adv.desc, { x: 1.1, y: y + 0.35, w: 8, h: 0.3, fontSize: 13, color: COLORS.textDark, fontFace: 'Arial' });
  });

  // ============== SLIDE 7: Technology Stack ==============
  slide = pptx.addSlide({ masterName: 'MAGNOLIA_MASTER' });
  slide.addText('Built on Modern Technology', { x: 0.5, y: 0.7, w: 9, h: 0.6, ...TITLE_STYLE });
  
  const techStack = [
    { category: 'Backend', tech: 'Go (high-performance)' },
    { category: 'Frontend', tech: 'TypeScript, HTMX, Tailwind CSS' },
    { category: 'AI', tech: 'Self-improving agents, multi-agent systems' },
    { category: 'Infrastructure', tech: 'Docker, Linux, cloud-ready' },
    { category: 'Messaging', tech: 'NATS' },
    { category: 'Databases', tech: 'PostgreSQL, Redis, SQLite' }
  ];
  
  techStack.forEach((item, i) => {
    const row = Math.floor(i / 2);
    const col = i % 2;
    const x = 0.5 + (col * 4.5);
    const y = 1.4 + (row * 1.1);
    
    slide.addShape(pptx.ShapeType.rect, { x, y, w: 4.2, h: 0.9, fill: { color: COLORS.lightGray }, line: { color: COLORS.primaryLight, width: 1 } });
    slide.addText(item.category, { x: x + 0.1, y: y + 0.1, w: 4, h: 0.35, fontSize: 14, bold: true, color: COLORS.primaryNavy, fontFace: 'Arial' });
    slide.addText(item.tech, { x: x + 0.1, y: y + 0.45, w: 4, h: 0.35, fontSize: 12, color: COLORS.textDark, fontFace: 'Arial' });
  });

  // ============== SLIDE 8: Business Model ==============
  slide = pptx.addSlide({ masterName: 'MAGNOLIA_MASTER' });
  slide.addText('How We Make Money', { x: 0.5, y: 0.7, w: 9, h: 0.6, ...TITLE_STYLE });
  
  const revenueStreams = [
    { title: 'SaaS Subscriptions', desc: 'Monthly/annual recurring revenue from all products' },
    { title: 'Enterprise Licensing', desc: 'Self-hosted licensing for larger organizations' },
    { title: 'Professional Services', desc: 'Implementation, support, consulting' },
    { title: 'Federal Contracts', desc: 'SDVOSB set-aside contract opportunities' }
  ];
  
  revenueStreams.forEach((stream, i) => {
    const y = 1.4 + (i * 0.9);
    slide.addShape(pptx.ShapeType.rect, { x: 0.5, y, w: 9, h: 0.75, fill: { color: i % 2 === 0 ? COLORS.lightGray : COLORS.white }, line: { color: COLORS.primaryLight, width: 0.5 } });
    slide.addText(stream.title, { x: 0.7, y: y + 0.1, w: 3, h: 0.35, fontSize: 16, bold: true, color: COLORS.primaryNavy, fontFace: 'Arial' });
    slide.addText(stream.desc, { x: 0.7, y: y + 0.4, w: 8.5, h: 0.3, fontSize: 13, color: COLORS.textDark, fontFace: 'Arial' });
  });

  // ============== SLIDE 9: SDVOSB Benefits ==============
  slide = pptx.addSlide({ masterName: 'MAGNOLIA_MASTER' });
  slide.addText('Veteran-Owned Advantages', { x: 0.5, y: 0.7, w: 9, h: 0.6, ...TITLE_STYLE });
  slide.addText('Service-Disabled Veteran-Owned Small Business (SDVOSB)', { x: 0.5, y: 1.3, w: 9, h: 0.4, fontSize: 16, color: COLORS.primaryLight, fontFace: 'Arial', bold: true });
  
  slide.addText([
    { text: 'Federal Contract Benefits:', options: { bold: true, breakLine: true } },
    { text: '• 3% of federal contracts set aside for SDVOSBs', options: { breakLine: true } },
    { text: '• Sole-source contracts up to $5M', options: { breakLine: true } },
    { text: '• VA OSDBU programs and support', options: { breakLine: true } },
    { text: '', options: { breakLine: true } },
    { text: 'Funding Opportunities:', options: { bold: true, breakLine: true } },
    { text: '• SBA Veteran Advantage Loans', options: { breakLine: true } },
    { text: '• Veteran-focused investors and funds', options: { breakLine: true } },
    { text: '• State-level veteran business programs', options: { breakLine: true } },
    { text: '', options: { breakLine: true } },
    { text: 'Registrations:', options: { bold: true, breakLine: true } },
    { text: '• SAM.gov Registered', options: { breakLine: true } },
    { text: '• Edison (Tennessee) Registered', options: {} }
  ], { x: 0.5, y: 1.8, w: 9, h: 3, fontSize: 14, color: COLORS.textDark, fontFace: 'Arial', valign: 'top' });

  // ============== SLIDE 10: Contact/Call to Action ==============
  slide = pptx.addSlide();
  slide.addShape(pptx.ShapeType.rect, { x: 0, y: 0, w: '100%', h: '100%', fill: { color: COLORS.primaryNavy } });
  slide.addText('Ready to Learn More?', { x: 0.5, y: 1.5, w: 9, h: 0.8, fontSize: 36, bold: true, color: COLORS.white, fontFace: 'Arial', align: 'center' });
  slide.addText('Contact Us', { x: 0.5, y: 2.5, w: 9, h: 0.5, fontSize: 24, color: COLORS.primaryLight, fontFace: 'Arial', align: 'center' });
  slide.addText([
    { text: 'Email: mping@magnoliacloud.net', options: { breakLine: true } },
    { text: 'Website: magnoliacloud.net', options: { breakLine: true } },
    { text: 'Location: Nashville, Tennessee', options: { breakLine: true } },
    { text: 'UEI: QP29PKEBT8F4', options: {} }
  ], { x: 0.5, y: 3.2, w: 9, h: 1.4, fontSize: 18, color: COLORS.lightGray, fontFace: 'Arial', align: 'center' });
  
  slide.addText('Magnolia Cloud LLC | SDVOSB | Founded 2024', { x: 0.5, y: 4.8, w: 9, h: 0.4, fontSize: 12, color: COLORS.accentSlate, fontFace: 'Arial', align: 'center' });

  // Save the presentation
  const outputDir = path.join(__dirname, '..', 'output');
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }
  
  const outputPath = path.join(outputDir, 'Magnolia-Cloud-Company-Overview.pptx');
  
  pptx.writeFile({ fileName: outputPath })
    .then(fileName => {
      console.log(` Presentation created: ${fileName}`);
    })
    .catch(err => {
      console.error('Error creating presentation:', err);
    });
}

// Run the generator
createPresentation();
