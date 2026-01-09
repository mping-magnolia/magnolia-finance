#!/usr/bin/env node
/**
 * Magnolia Cloud - Unified Generation CLI
 * Single command to generate all documents, presentations, and PDFs
 */

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const SCRIPTS_DIR = __dirname;
const ROOT_DIR = path.join(SCRIPTS_DIR, '..');

const commands = {
  all: 'Generate all outputs (presentations, PDFs, documents)',
  presentations: 'Generate PowerPoint presentations',
  pdfs: 'Generate PDF documents',
  capability: 'Generate capability statement (DOCX)',
  budget: 'Generate SBIR budget spreadsheet',
  clean: 'Remove generated files from output directories'
};

function printHelp() {
  console.log(`
Magnolia Cloud - Document Generation CLI

Usage: node magnolia-cli.cjs <command>

Commands:
${Object.entries(commands).map(([cmd, desc]) => `  ${cmd.padEnd(15)} ${desc}`).join('\n')}

Examples:
  node scripts/magnolia-cli.cjs all
  node scripts/magnolia-cli.cjs presentations
  node scripts/magnolia-cli.cjs pdfs
`);
}

function runScript(scriptName, description) {
  const scriptPath = path.join(SCRIPTS_DIR, scriptName);
  if (!fs.existsSync(scriptPath)) {
    console.log(`  ⚠ Skipping ${scriptName} (not found)`);
    return false;
  }
  
  console.log(`  → ${description}...`);
  try {
    execSync(`node "${scriptPath}"`, { 
      stdio: 'inherit',
      cwd: ROOT_DIR
    });
    return true;
  } catch (error) {
    console.error(`  ✗ Failed: ${scriptName}`);
    return false;
  }
}

function generateAll() {
  console.log('\n=== Magnolia Cloud Document Generation ===\n');
  
  let success = 0;
  let failed = 0;

  // Presentations
  if (runScript('generate-presentations.cjs', 'Generating presentations')) success++; else failed++;
  
  // PDFs
  if (runScript('generate-overview-pdfs.cjs', 'Generating overview PDFs')) success++; else failed++;
  if (runScript('generate-capability-pdf-v2.cjs', 'Generating capability PDF')) success++; else failed++;
  
  // Documents
  if (runScript('generate-capability-docx.cjs', 'Generating capability DOCX')) success++; else failed++;
  
  // Budget
  if (runScript('generate-sbir-budget.cjs', 'Generating SBIR budget')) success++; else failed++;

  console.log(`\n=== Complete: ${success} succeeded, ${failed} failed ===\n`);
}

function generatePresentations() {
  console.log('\n=== Generating Presentations ===\n');
  runScript('generate-presentations.cjs', 'Generating PowerPoint files');
}

function generatePDFs() {
  console.log('\n=== Generating PDFs ===\n');
  runScript('generate-overview-pdfs.cjs', 'Generating overview PDFs');
  runScript('generate-capability-pdf-v2.cjs', 'Generating capability PDF');
}

function generateCapability() {
  console.log('\n=== Generating Capability Statement ===\n');
  runScript('generate-capability-docx.cjs', 'Generating capability DOCX');
  runScript('generate-capability-pdf-v2.cjs', 'Generating capability PDF');
}

function generateBudget() {
  console.log('\n=== Generating SBIR Budget ===\n');
  runScript('generate-sbir-budget.cjs', 'Generating budget spreadsheet');
}

function cleanOutputs() {
  console.log('\n=== Cleaning Generated Files ===\n');
  
  const outputDirs = [
    'funding-research/phase4-marketing-materials/output',
    'shareable-documents/presentations'
  ];

  const extensions = ['.pptx', '.pdf', '.docx', '.xlsx'];

  outputDirs.forEach(dir => {
    const fullPath = path.join(ROOT_DIR, dir);
    if (fs.existsSync(fullPath)) {
      const files = fs.readdirSync(fullPath);
      files.forEach(file => {
        if (extensions.some(ext => file.endsWith(ext))) {
          fs.unlinkSync(path.join(fullPath, file));
          console.log(`  Removed: ${dir}/${file}`);
        }
      });
    }
  });

  console.log('\n=== Clean Complete ===\n');
}

// Main
const command = process.argv[2];

switch (command) {
  case 'all':
    generateAll();
    break;
  case 'presentations':
    generatePresentations();
    break;
  case 'pdfs':
    generatePDFs();
    break;
  case 'capability':
    generateCapability();
    break;
  case 'budget':
    generateBudget();
    break;
  case 'clean':
    cleanOutputs();
    break;
  case 'help':
  case '--help':
  case '-h':
    printHelp();
    break;
  default:
    if (command) {
      console.error(`Unknown command: ${command}`);
    }
    printHelp();
    process.exit(command ? 1 : 0);
}
