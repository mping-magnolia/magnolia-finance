/**
 * Magnolia Cloud Investor Pitch Deck Generator
 * Uses PptxGenJS to create a professional investor pitch presentation
 */

const PptxGenJS = require('pptxgenjs');
const fs = require('fs');
const path = require('path');

// Design System Colors
const COLORS = {
  primaryNavy: '1e3a8a',
  primaryLight: '3b82f6',
  accentSlate: '64748b',
  white: 'FFFFFF',
  lightGray: 'f8fafc',
  darkGray: '334155',
  textDark: '1e293b',
  success: '22c55e',
  warning: 'eab308'
};

const TITLE_STYLE = {
  fontSize: 32,
  bold: true,
  color: COLORS.primaryNavy,
  fontFace: 'Arial'
};

function createInvestorPitch() {
  const pptx = new PptxGenJS();
  
  pptx.author = 'Magnolia Cloud LLC';
  pptx.title = 'Magnolia Cloud Investor Pitch Deck';
  pptx.subject = 'Investment Opportunity';
  pptx.company = 'Magnolia Cloud LLC';
  
  // Define slide master
  pptx.defineSlideMaster({
    title: 'INVESTOR_MASTER',
    background: { color: COLORS.white },
    objects: [
      { rect: { x: 0, y: 0, w: '100%', h: 0.4, fill: { color: COLORS.primaryNavy } } },
      { text: { text: 'Magnolia Cloud LLC | Investor Presentation | Confidential', options: { x: 0.5, y: 5.3, w: 6, h: 0.3, fontSize: 8, color: COLORS.accentSlate } } },
      { text: { text: 'SDVOSB', options: { x: 9, y: 5.3, w: 0.8, h: 0.3, fontSize: 8, color: COLORS.primaryLight, bold: true, align: 'right' } } }
    ]
  });

  // ============== SLIDE 1: Title Slide ==============
  let slide = pptx.addSlide();
  slide.addShape(pptx.ShapeType.rect, { x: 0, y: 0, w: '100%', h: '100%', fill: { color: COLORS.primaryNavy } });
  slide.addText('Magnolia Cloud LLC', { x: 0.5, y: 1.2, w: 9, h: 0.9, fontSize: 44, bold: true, color: COLORS.white, fontFace: 'Arial' });
  slide.addText('Integrated Enterprise Software Ecosystem', { x: 0.5, y: 2.1, w: 9, h: 0.5, fontSize: 22, color: COLORS.lightGray, fontFace: 'Arial' });
  slide.addText('Service-Disabled Veteran-Owned Small Business (SDVOSB)', { x: 0.5, y: 2.8, w: 9, h: 0.4, fontSize: 14, color: COLORS.primaryLight, fontFace: 'Arial' });
  
  // Investment ask box
  slide.addShape(pptx.ShapeType.rect, { x: 2.5, y: 3.5, w: 5, h: 0.8, fill: { color: COLORS.primaryLight } });
  slide.addText('Investment Opportunity: $985,000', { x: 2.5, y: 3.6, w: 5, h: 0.6, fontSize: 20, bold: true, color: COLORS.white, align: 'center', fontFace: 'Arial' });
  
  slide.addText('mping@magnoliacloud.net | magnoliacloud.net', { x: 0.5, y: 4.8, w: 9, h: 0.4, fontSize: 12, color: COLORS.lightGray, fontFace: 'Arial', align: 'center' });

  // ============== SLIDE 2: Problem Statement ==============
  slide = pptx.addSlide({ masterName: 'INVESTOR_MASTER' });
  slide.addText('The Problem', { x: 0.5, y: 0.6, w: 9, h: 0.6, ...TITLE_STYLE });
  
  const problems = [
    { title: 'Fragmented Solutions', desc: 'Businesses need multiple disconnected point solutions' },
    { title: 'High Costs', desc: 'Enterprise software is expensive - market leaders charge premium prices' },
    { title: 'Complex Integration', desc: 'Solutions don\'t work together, requiring costly custom integrations' },
    { title: 'Lack of AI Innovation', desc: 'Most solutions lack modern AI capabilities and self-improvement' }
  ];
  
  problems.forEach((prob, i) => {
    const y = 1.4 + (i * 0.9);
    slide.addShape(pptx.ShapeType.rect, { x: 0.5, y, w: 9, h: 0.75, fill: { color: COLORS.lightGray }, line: { color: COLORS.primaryLight, width: 0.5 } });
    slide.addText((i + 1).toString(), { x: 0.6, y: y + 0.15, w: 0.5, h: 0.45, fontSize: 20, bold: true, color: COLORS.primaryLight, fontFace: 'Arial' });
    slide.addText(prob.title, { x: 1.2, y: y + 0.1, w: 8, h: 0.35, fontSize: 16, bold: true, color: COLORS.primaryNavy, fontFace: 'Arial' });
    slide.addText(prob.desc, { x: 1.2, y: y + 0.4, w: 8, h: 0.3, fontSize: 12, color: COLORS.textDark, fontFace: 'Arial' });
  });
  
  slide.addShape(pptx.ShapeType.rect, { x: 2, y: 5, w: 6, h: 0.4, fill: { color: COLORS.primaryNavy } });
  slide.addText('Market Gap: Integrated, affordable, AI-powered enterprise solutions', { x: 2, y: 5.05, w: 6, h: 0.3, fontSize: 11, color: COLORS.white, align: 'center', fontFace: 'Arial' });

  // ============== SLIDE 3: Solution ==============
  slide = pptx.addSlide({ masterName: 'INVESTOR_MASTER' });
  slide.addText('The Magnolia Cloud Ecosystem', { x: 0.5, y: 0.6, w: 9, h: 0.6, ...TITLE_STYLE });
  slide.addText('8 integrated products designed to work together', { x: 0.5, y: 1.2, w: 9, h: 0.4, fontSize: 16, color: COLORS.accentSlate, fontFace: 'Arial' });
  
  const benefits = [
    { icon: '', title: 'Unified Platform', desc: 'Single ecosystem for all enterprise needs' },
    { icon: '', title: 'Cost Effective', desc: '30-75% savings vs. market leaders' },
    { icon: '', title: 'AI-Powered', desc: 'Self-improving agents and automation' },
    { icon: '', title: 'Modern Technology', desc: 'Latest tech stack (Go, TypeScript)' },
    { icon: '', title: 'Veteran-Owned', desc: 'SDVOSB advantage for federal market' }
  ];
  
  benefits.forEach((ben, i) => {
    const y = 1.7 + (i * 0.7);
    slide.addText(ben.title, { x: 0.5, y, w: 3, h: 0.35, fontSize: 14, bold: true, color: COLORS.primaryNavy, fontFace: 'Arial' });
    slide.addText(ben.desc, { x: 0.5, y: y + 0.3, w: 4, h: 0.3, fontSize: 11, color: COLORS.textDark, fontFace: 'Arial' });
  });
  
  // Products list on right
  slide.addShape(pptx.ShapeType.rect, { x: 5, y: 1.7, w: 4.5, h: 3.2, fill: { color: COLORS.lightGray }, line: { color: COLORS.primaryLight, width: 1 } });
  slide.addText('8 Products', { x: 5.1, y: 1.8, w: 4.3, h: 0.4, fontSize: 14, bold: true, color: COLORS.primaryNavy, fontFace: 'Arial' });
  const productList = ['magnolia-orchestration', 'MSS', 'MSS-AI', 'MAH', 'Magnolia-Marketing', 'Magnolia-Finance', 'mss-suite', 'Planner'];
  productList.forEach((prod, i) => {
    slide.addText(`• ${prod}`, { x: 5.2, y: 2.2 + (i * 0.35), w: 4, h: 0.3, fontSize: 11, color: COLORS.textDark, fontFace: 'Arial' });
  });

  // ============== SLIDE 4: Market Opportunity ==============
  slide = pptx.addSlide({ masterName: 'INVESTOR_MASTER' });
  slide.addText('Massive Market Opportunity', { x: 0.5, y: 0.6, w: 9, h: 0.6, ...TITLE_STYLE });
  
  // Market size boxes
  const marketData = [
    { value: '$60B+', label: 'TAM', desc: 'Total Addressable Market' },
    { value: '$12B', label: 'SAM', desc: 'Serviceable (US)' },
    { value: '$620K', label: 'SOM Y2', desc: 'Year 2 Target' }
  ];
  
  marketData.forEach((item, i) => {
    const x = 0.5 + (i * 3.2);
    slide.addShape(pptx.ShapeType.rect, { x, y: 1.3, w: 3, h: 1.6, fill: { color: i === 0 ? COLORS.primaryNavy : COLORS.lightGray }, line: { color: COLORS.primaryLight, width: 1 } });
    slide.addText(item.value, { x, y: 1.4, w: 3, h: 0.7, fontSize: 32, bold: true, color: i === 0 ? COLORS.white : COLORS.primaryNavy, align: 'center', fontFace: 'Arial' });
    slide.addText(item.label, { x, y: 2.1, w: 3, h: 0.35, fontSize: 14, bold: true, color: i === 0 ? COLORS.primaryLight : COLORS.accentSlate, align: 'center', fontFace: 'Arial' });
    slide.addText(item.desc, { x, y: 2.45, w: 3, h: 0.3, fontSize: 10, color: i === 0 ? COLORS.lightGray : COLORS.textDark, align: 'center', fontFace: 'Arial' });
  });
  
  // Growth drivers
  slide.addText('Growth Drivers', { x: 0.5, y: 3.2, w: 9, h: 0.4, fontSize: 16, bold: true, color: COLORS.primaryNavy, fontFace: 'Arial' });
  const drivers = ['AI adoption accelerating', 'Cybersecurity demand increasing', 'Cloud infrastructure expanding', 'Business automation growing'];
  drivers.forEach((driver, i) => {
    slide.addText(` ${driver}`, { x: 0.5 + (i % 2 * 4.5), y: 3.6 + (Math.floor(i / 2) * 0.4), w: 4.3, h: 0.35, fontSize: 12, color: COLORS.textDark, fontFace: 'Arial' });
  });
  
  slide.addShape(pptx.ShapeType.rect, { x: 2, y: 4.6, w: 6, h: 0.5, fill: { color: COLORS.success } });
  slide.addText('Target: Capture 0.01% of SAM = $1.2M revenue', { x: 2, y: 4.65, w: 6, h: 0.4, fontSize: 14, bold: true, color: COLORS.white, align: 'center', fontFace: 'Arial' });

  // ============== SLIDE 5: Product Portfolio ==============
  slide = pptx.addSlide({ masterName: 'INVESTOR_MASTER' });
  slide.addText('8 Integrated Products', { x: 0.5, y: 0.6, w: 9, h: 0.6, ...TITLE_STYLE });
  
  const products = [
    { name: 'magnolia-orchestration', desc: 'AI Agent Orchestration', market: '$5B TAM' },
    { name: 'MSS', desc: 'Enterprise Firewall/IPS', market: '$15B TAM' },
    { name: 'MSS-AI', desc: 'AI Security Operations', market: 'Part of Security' },
    { name: 'MAH', desc: 'Hosting Control Panel', market: '$10B TAM' },
    { name: 'Magnolia-Marketing', desc: 'Marketing Automation', market: '$25B TAM' },
    { name: 'Magnolia-Finance', desc: 'Business Planning', market: '$5B TAM' },
    { name: 'mss-suite', desc: 'Unified Installer', market: 'Bundled' },
    { name: 'Planner', desc: 'Project Management', market: 'Bundled' }
  ];
  
  products.forEach((prod, i) => {
    const row = Math.floor(i / 4);
    const col = i % 4;
    const x = 0.3 + (col * 2.4);
    const y = 1.3 + (row * 1.7);
    
    slide.addShape(pptx.ShapeType.rect, { x, y, w: 2.2, h: 1.5, fill: { color: COLORS.lightGray }, line: { color: COLORS.primaryLight, width: 1 } });
    slide.addText(prod.name, { x, y: y + 0.1, w: 2.2, h: 0.4, fontSize: 10, bold: true, color: COLORS.primaryNavy, align: 'center', fontFace: 'Arial' });
    slide.addText(prod.desc, { x, y: y + 0.5, w: 2.2, h: 0.35, fontSize: 9, color: COLORS.textDark, align: 'center', fontFace: 'Arial' });
    slide.addText(prod.market, { x, y: y + 0.95, w: 2.2, h: 0.35, fontSize: 9, color: COLORS.primaryLight, align: 'center', fontFace: 'Arial', bold: true });
  });
  
  slide.addText('All products in active development - require thorough development, review, and testing', { x: 0.5, y: 4.9, w: 9, h: 0.3, fontSize: 9, color: COLORS.accentSlate, fontFace: 'Arial', italic: true });

  // ============== SLIDE 6: Business Model ==============
  slide = pptx.addSlide({ masterName: 'INVESTOR_MASTER' });
  slide.addText('Recurring Revenue Model', { x: 0.5, y: 0.6, w: 9, h: 0.6, ...TITLE_STYLE });
  
  const revenueStreams = [
    { title: 'SaaS Subscriptions', pct: '50%', desc: 'Monthly/annual recurring revenue' },
    { title: 'Licensing', pct: '25%', desc: 'Enterprise licensing models' },
    { title: 'Professional Services', pct: '15%', desc: 'Implementation, support, consulting' },
    { title: 'Federal Contracts', pct: '10%', desc: 'SDVOSB set-aside contracts' }
  ];
  
  revenueStreams.forEach((stream, i) => {
    const y = 1.3 + (i * 0.85);
    const width = parseFloat(stream.pct) / 100 * 6;
    slide.addShape(pptx.ShapeType.rect, { x: 0.5, y, w: width, h: 0.6, fill: { color: COLORS.primaryLight } });
    slide.addText(stream.pct, { x: 0.6, y: y + 0.1, w: 0.8, h: 0.4, fontSize: 16, bold: true, color: COLORS.white, fontFace: 'Arial' });
    slide.addText(stream.title, { x: 1.5, y: y + 0.1, w: 3, h: 0.4, fontSize: 14, bold: true, color: COLORS.white, fontFace: 'Arial' });
    slide.addText(stream.desc, { x: 6.7, y: y + 0.15, w: 3, h: 0.35, fontSize: 11, color: COLORS.textDark, fontFace: 'Arial' });
  });
  
  slide.addShape(pptx.ShapeType.rect, { x: 0.5, y: 4.8, w: 4.3, h: 0.5, fill: { color: COLORS.primaryNavy } });
  slide.addText('80%+ Recurring Revenue Target', { x: 0.5, y: 4.85, w: 4.3, h: 0.4, fontSize: 14, bold: true, color: COLORS.white, align: 'center', fontFace: 'Arial' });
  
  slide.addShape(pptx.ShapeType.rect, { x: 5.2, y: 4.8, w: 4.3, h: 0.5, fill: { color: COLORS.success } });
  slide.addText('30-75% Cost Savings vs Competition', { x: 5.2, y: 4.85, w: 4.3, h: 0.4, fontSize: 14, bold: true, color: COLORS.white, align: 'center', fontFace: 'Arial' });

  // ============== SLIDE 7: Financial Projections ==============
  slide = pptx.addSlide({ masterName: 'INVESTOR_MASTER' });
  slide.addText('Revenue Projections', { x: 0.5, y: 0.6, w: 9, h: 0.6, ...TITLE_STYLE });
  
  const projections = [
    { year: 'Year 1', revenue: '$155K', bar: 0.6 },
    { year: 'Year 2', revenue: '$310K', bar: 1.2 },
    { year: 'Year 3', revenue: '$620K', bar: 2.4 },
    { year: 'Year 4', revenue: '$1.3M', bar: 5.0 },
    { year: 'Year 5', revenue: '$2.6M', bar: 7.5 }
  ];
  
  projections.forEach((proj, i) => {
    const y = 1.4 + (i * 0.7);
    slide.addText(proj.year, { x: 0.5, y: y + 0.1, w: 1.2, h: 0.4, fontSize: 12, color: COLORS.textDark, fontFace: 'Arial' });
    slide.addShape(pptx.ShapeType.rect, { x: 1.8, y, w: proj.bar, h: 0.5, fill: { color: COLORS.primaryLight } });
    slide.addText(proj.revenue, { x: 1.8 + proj.bar + 0.1, y: y + 0.1, w: 1, h: 0.4, fontSize: 12, bold: true, color: COLORS.primaryNavy, fontFace: 'Arial' });
  });
  
  slide.addText('Base Scenario Projections', { x: 0.5, y: 5, w: 3, h: 0.3, fontSize: 10, color: COLORS.accentSlate, italic: true, fontFace: 'Arial' });
  slide.addText('Break-Even: 12-18 months', { x: 6, y: 5, w: 3.5, h: 0.3, fontSize: 12, bold: true, color: COLORS.success, fontFace: 'Arial', align: 'right' });

  // ============== SLIDE 8: Competitive Advantage ==============
  slide = pptx.addSlide({ masterName: 'INVESTOR_MASTER' });
  slide.addText('Why We Win', { x: 0.5, y: 0.6, w: 9, h: 0.6, ...TITLE_STYLE });
  
  const advantages = [
    { num: '1', title: 'Integrated Ecosystem', desc: '8 products vs. fragmented point solutions' },
    { num: '2', title: 'Veteran-Owned', desc: 'SDVOSB advantage for $180B+ federal market' },
    { num: '3', title: 'Modern Technology', desc: 'Latest tech stack: Go, TypeScript, AI' },
    { num: '4', title: 'AI Innovation', desc: 'Self-improving agents, multi-agent systems' },
    { num: '5', title: 'Cost Advantage', desc: '30-75% savings vs. market leaders' }
  ];
  
  advantages.forEach((adv, i) => {
    const y = 1.3 + (i * 0.75);
    slide.addShape(pptx.ShapeType.ellipse, { x: 0.5, y: y + 0.1, w: 0.5, h: 0.5, fill: { color: COLORS.primaryLight } });
    slide.addText(adv.num, { x: 0.5, y: y + 0.15, w: 0.5, h: 0.4, fontSize: 16, bold: true, color: COLORS.white, align: 'center', fontFace: 'Arial' });
    slide.addText(adv.title, { x: 1.2, y, w: 3, h: 0.4, fontSize: 16, bold: true, color: COLORS.primaryNavy, fontFace: 'Arial' });
    slide.addText(adv.desc, { x: 1.2, y: y + 0.4, w: 8, h: 0.3, fontSize: 12, color: COLORS.textDark, fontFace: 'Arial' });
  });

  // ============== SLIDE 9: Team ==============
  slide = pptx.addSlide({ masterName: 'INVESTOR_MASTER' });
  slide.addText('Strong Leadership', { x: 0.5, y: 0.6, w: 9, h: 0.6, ...TITLE_STYLE });
  
  slide.addShape(pptx.ShapeType.rect, { x: 0.5, y: 1.3, w: 4.2, h: 3.5, fill: { color: COLORS.lightGray }, line: { color: COLORS.primaryLight, width: 1 } });
  slide.addText('Founder / Owner', { x: 0.7, y: 1.4, w: 4, h: 0.4, fontSize: 16, bold: true, color: COLORS.primaryNavy, fontFace: 'Arial' });
  slide.addText([
    { text: '• Service-Connected Disabled Veteran', options: { breakLine: true } },
    { text: '• VP of IT for large web development company', options: { breakLine: true } },
    { text: '• 15+ years technology experience', options: { breakLine: true } },
    { text: '• Expertise: Software development, AI/ML, cloud', options: {} }
  ], { x: 0.7, y: 1.9, w: 4, h: 2.5, fontSize: 12, color: COLORS.textDark, fontFace: 'Arial' });
  
  slide.addShape(pptx.ShapeType.rect, { x: 5, y: 1.3, w: 4.5, h: 3.5, fill: { color: COLORS.primaryNavy } });
  slide.addText('Key Advantages', { x: 5.2, y: 1.4, w: 4.3, h: 0.4, fontSize: 16, bold: true, color: COLORS.white, fontFace: 'Arial' });
  slide.addText([
    { text: ' Strong technical background', options: { breakLine: true } },
    { text: ' Deep industry experience', options: { breakLine: true } },
    { text: ' Veteran business advantages', options: { breakLine: true } },
    { text: ' Nashville tech hub location', options: { breakLine: true } },
    { text: ' Full-stack development capability', options: {} }
  ], { x: 5.2, y: 1.9, w: 4.3, h: 2.5, fontSize: 13, color: COLORS.white, fontFace: 'Arial' });

  // ============== SLIDE 10: Traction ==============
  slide = pptx.addSlide({ masterName: 'INVESTOR_MASTER' });
  slide.addText('Progress to Date', { x: 0.5, y: 0.6, w: 9, h: 0.6, ...TITLE_STYLE });
  
  slide.addText('Completed', { x: 0.5, y: 1.2, w: 4, h: 0.4, fontSize: 16, bold: true, color: COLORS.success, fontFace: 'Arial' });
  const completed = [
    '8 products in ecosystem',
    'All products in active development',
    'Business plan complete',
    'SAM.gov registration (UEI)',
    'Edison registration (Tennessee)',
    'Website live (magnoliacloud.net)'
  ];
  completed.forEach((item, i) => {
    slide.addText(` ${item}`, { x: 0.5, y: 1.6 + (i * 0.4), w: 4.5, h: 0.35, fontSize: 12, color: COLORS.textDark, fontFace: 'Arial' });
  });
  
  slide.addText('In Progress', { x: 5, y: 1.2, w: 4, h: 0.4, fontSize: 16, bold: true, color: COLORS.warning, fontFace: 'Arial' });
  const inProgress = [
    'MSS security product testing',
    'AI orchestration development',
    'Marketing automation build',
    'Customer acquisition',
    'Federal contract pursuit'
  ];
  inProgress.forEach((item, i) => {
    slide.addText(`→ ${item}`, { x: 5, y: 1.6 + (i * 0.4), w: 4.5, h: 0.35, fontSize: 12, color: COLORS.textDark, fontFace: 'Arial' });
  });

  // ============== SLIDE 11: Funding Request ==============
  slide = pptx.addSlide({ masterName: 'INVESTOR_MASTER' });
  slide.addText('Investment Opportunity', { x: 0.5, y: 0.6, w: 9, h: 0.6, ...TITLE_STYLE });
  
  // Big number
  slide.addShape(pptx.ShapeType.rect, { x: 2.5, y: 1.2, w: 5, h: 1.2, fill: { color: COLORS.primaryNavy } });
  slide.addText('$985,000', { x: 2.5, y: 1.3, w: 5, h: 0.8, fontSize: 44, bold: true, color: COLORS.white, align: 'center', fontFace: 'Arial' });
  slide.addText('over 3 years', { x: 2.5, y: 2, w: 5, h: 0.35, fontSize: 14, color: COLORS.primaryLight, align: 'center', fontFace: 'Arial' });
  
  // Use of funds
  slide.addText('Use of Funds', { x: 0.5, y: 2.7, w: 4, h: 0.4, fontSize: 14, bold: true, color: COLORS.primaryNavy, fontFace: 'Arial' });
  const funds = [
    { pct: '60%', amount: '$591K', use: 'Product Development' },
    { pct: '25%', amount: '$246K', use: 'Marketing & Sales' },
    { pct: '15%', amount: '$148K', use: 'Operations' }
  ];
  funds.forEach((fund, i) => {
    const y = 3.1 + (i * 0.5);
    slide.addText(fund.pct, { x: 0.5, y, w: 0.8, h: 0.4, fontSize: 14, bold: true, color: COLORS.primaryLight, fontFace: 'Arial' });
    slide.addText(fund.amount, { x: 1.3, y, w: 1, h: 0.4, fontSize: 12, color: COLORS.textDark, fontFace: 'Arial' });
    slide.addText(fund.use, { x: 2.4, y, w: 2.5, h: 0.4, fontSize: 12, color: COLORS.textDark, fontFace: 'Arial' });
  });
  
  // Phases
  slide.addText('Investment Phases', { x: 5, y: 2.7, w: 4, h: 0.4, fontSize: 14, bold: true, color: COLORS.primaryNavy, fontFace: 'Arial' });
  const phases = [
    { phase: 'Immediate (0-6 mo)', amount: '$85,000' },
    { phase: 'Growth (6-18 mo)', amount: '$250,000' },
    { phase: 'Scale (18-36 mo)', amount: '$650,000' }
  ];
  phases.forEach((phase, i) => {
    const y = 3.1 + (i * 0.5);
    slide.addText(phase.phase, { x: 5, y, w: 2.5, h: 0.4, fontSize: 12, color: COLORS.textDark, fontFace: 'Arial' });
    slide.addText(phase.amount, { x: 7.5, y, w: 1.5, h: 0.4, fontSize: 12, bold: true, color: COLORS.primaryLight, fontFace: 'Arial', align: 'right' });
  });

  // ============== SLIDE 12: Exit Strategy ==============
  slide = pptx.addSlide({ masterName: 'INVESTOR_MASTER' });
  slide.addText('Exit Opportunities', { x: 0.5, y: 0.6, w: 9, h: 0.6, ...TITLE_STYLE });
  
  const exits = [
    { title: 'Strategic Acquisition', desc: 'Large tech companies seeking integrated solutions', timeline: '3-5 years' },
    { title: 'Private Equity', desc: 'Growth equity firms targeting recurring revenue', timeline: '4-6 years' },
    { title: 'IPO', desc: 'Public market offering', timeline: '5-7 years' },
    { title: 'Management Buyout', desc: 'Founders repurchase at premium', timeline: 'Ongoing option' }
  ];
  
  exits.forEach((exit, i) => {
    const y = 1.3 + (i * 0.9);
    slide.addShape(pptx.ShapeType.rect, { x: 0.5, y, w: 7, h: 0.75, fill: { color: i % 2 === 0 ? COLORS.lightGray : COLORS.white }, line: { color: COLORS.primaryLight, width: 0.5 } });
    slide.addText(exit.title, { x: 0.7, y: y + 0.1, w: 3, h: 0.35, fontSize: 14, bold: true, color: COLORS.primaryNavy, fontFace: 'Arial' });
    slide.addText(exit.desc, { x: 0.7, y: y + 0.4, w: 6.5, h: 0.3, fontSize: 11, color: COLORS.textDark, fontFace: 'Arial' });
    slide.addText(exit.timeline, { x: 7.6, y: y + 0.2, w: 2, h: 0.35, fontSize: 11, color: COLORS.primaryLight, bold: true, fontFace: 'Arial', align: 'right' });
  });
  
  slide.addText('Valuation Drivers: Recurring revenue • Market position • Technology portfolio • Federal contracts (SDVOSB)', 
    { x: 0.5, y: 4.9, w: 9, h: 0.3, fontSize: 10, color: COLORS.accentSlate, fontFace: 'Arial' });

  // ============== SLIDE 13: Ask ==============
  slide = pptx.addSlide({ masterName: 'INVESTOR_MASTER' });
  slide.addText('Join Us', { x: 0.5, y: 0.6, w: 9, h: 0.6, ...TITLE_STYLE });
  
  slide.addShape(pptx.ShapeType.rect, { x: 2.5, y: 1.2, w: 5, h: 0.8, fill: { color: COLORS.primaryLight } });
  slide.addText('Investment Ask: $985,000', { x: 2.5, y: 1.35, w: 5, h: 0.5, fontSize: 22, bold: true, color: COLORS.white, align: 'center', fontFace: 'Arial' });
  
  slide.addText('What We Offer', { x: 0.5, y: 2.3, w: 4.2, h: 0.4, fontSize: 16, bold: true, color: COLORS.primaryNavy, fontFace: 'Arial' });
  const offers = ['Equity stake', 'Board position (negotiable)', 'Strategic partnership', 'Technology portfolio access'];
  offers.forEach((offer, i) => {
    slide.addText(`• ${offer}`, { x: 0.5, y: 2.7 + (i * 0.4), w: 4.2, h: 0.35, fontSize: 13, color: COLORS.textDark, fontFace: 'Arial' });
  });
  
  slide.addText('What We Bring', { x: 5, y: 2.3, w: 4.5, h: 0.4, fontSize: 16, bold: true, color: COLORS.primaryNavy, fontFace: 'Arial' });
  const brings = ['8-product technology ecosystem', 'SDVOSB federal market advantage', 'Experienced leadership', 'Clear path to revenue'];
  brings.forEach((bring, i) => {
    slide.addText(` ${bring}`, { x: 5, y: 2.7 + (i * 0.4), w: 4.5, h: 0.35, fontSize: 13, color: COLORS.textDark, fontFace: 'Arial' });
  });

  // ============== SLIDE 14: Contact ==============
  slide = pptx.addSlide();
  slide.addShape(pptx.ShapeType.rect, { x: 0, y: 0, w: '100%', h: '100%', fill: { color: COLORS.primaryNavy } });
  slide.addText("Let's Talk", { x: 0.5, y: 1.2, w: 9, h: 0.8, fontSize: 40, bold: true, color: COLORS.white, fontFace: 'Arial', align: 'center' });
  
  slide.addShape(pptx.ShapeType.rect, { x: 2, y: 2.3, w: 6, h: 2, fill: { color: 'FFFFFF' } });
  slide.addText('Magnolia Cloud LLC', { x: 2, y: 2.4, w: 6, h: 0.5, fontSize: 20, bold: true, color: COLORS.primaryNavy, align: 'center', fontFace: 'Arial' });
  slide.addText([
    { text: 'Email: mping@magnoliacloud.net', options: { breakLine: true } },
    { text: 'Website: magnoliacloud.net', options: { breakLine: true } },
    { text: 'Location: Nashville, Tennessee', options: { breakLine: true } },
    { text: 'UEI: QP29PKEBT8F4', options: {} }
  ], { x: 2, y: 3, w: 6, h: 1.2, fontSize: 14, color: COLORS.textDark, align: 'center', fontFace: 'Arial' });
  
  slide.addText('Service-Disabled Veteran-Owned Small Business (SDVOSB)', { x: 0.5, y: 4.6, w: 9, h: 0.4, fontSize: 14, color: COLORS.primaryLight, align: 'center', fontFace: 'Arial', bold: true });

  // Save
  const outputDir = path.join(__dirname, '..', 'output');
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }
  
  const outputPath = path.join(outputDir, 'Magnolia-Cloud-Investor-Pitch.pptx');
  
  pptx.writeFile({ fileName: outputPath })
    .then(fileName => {
      console.log(` Investor Pitch Deck created: ${fileName}`);
      console.log(`   14 slides | Professional investor-ready presentation`);
    })
    .catch(err => {
      console.error('Error creating presentation:', err);
    });
}

createInvestorPitch();
