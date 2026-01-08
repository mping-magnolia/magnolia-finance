/**
 * Master Document Generator
 * Generates all shareable documents from a single command
 * 
 * Usage: node scripts/generate-all.cjs [options]
 * Options:
 *   --presentations  Generate only presentations
 *   --capability     Generate only capability statements
 *   --budget         Generate only budget worksheets
 */

const { execSync } = require('child_process');
const path = require('path');
const fs = require('fs');

const scriptsDir = __dirname;

const GENERATORS = [
  { 
    name: 'Presentations (PPTX)', 
    script: 'generate-presentations.cjs',
    flag: 'presentations'
  },
  { 
    name: 'Capability Statement (PDF)', 
    script: 'generate-capability-pdf-v2.cjs',
    flag: 'capability'
  },
  { 
    name: 'Capability Statement (DOCX)', 
    script: 'generate-capability-docx.cjs',
    flag: 'capability'
  },
  { 
    name: 'Overview Documents (PDF)', 
    script: 'generate-overview-pdfs.cjs',
    flag: 'overviews'
  },
  { 
    name: 'SBIR Budget Phase I (XLSX)', 
    script: 'generate-sbir-budget.cjs',
    args: '1',
    flag: 'budget'
  },
  { 
    name: 'SBIR Budget Phase II (XLSX)', 
    script: 'generate-sbir-budget.cjs',
    args: '2',
    flag: 'budget'
  }
];

function runGenerator(generator) {
  const scriptPath = path.join(scriptsDir, generator.script);
  
  if (!fs.existsSync(scriptPath)) {
    console.log(`  [SKIP] ${generator.name} - Script not found`);
    return false;
  }
  
  try {
    const args = generator.args || '';
    execSync(`node "${scriptPath}" ${args}`, { 
      stdio: 'pipe',
      cwd: scriptsDir 
    });
    console.log(`  [OK] ${generator.name}`);
    return true;
  } catch (error) {
    console.log(`  [FAIL] ${generator.name} - ${error.message}`);
    return false;
  }
}

function main() {
  const args = process.argv.slice(2);
  const filterFlag = args.find(a => a.startsWith('--'))?.replace('--', '');
  
  console.log('==========================================');
  console.log('  MAGNOLIA CLOUD DOCUMENT GENERATOR');
  console.log('==========================================\n');
  
  if (filterFlag) {
    console.log(`Generating: ${filterFlag} only\n`);
  } else {
    console.log('Generating: All documents\n');
  }
  
  let successCount = 0;
  let failCount = 0;
  
  const generatorsToRun = filterFlag 
    ? GENERATORS.filter(g => g.flag === filterFlag)
    : GENERATORS;
  
  generatorsToRun.forEach(gen => {
    if (runGenerator(gen)) {
      successCount++;
    } else {
      failCount++;
    }
  });
  
  console.log('\n==========================================');
  console.log(`  Results: ${successCount} succeeded, ${failCount} failed`);
  console.log('==========================================\n');
  
  console.log('Output locations:');
  console.log('  - Presentations: shareable-documents/presentations/');
  console.log('  - Capability Statements: shareable-documents/capability-statements/');
  console.log('  - Overview Documents: shareable-documents/overviews/');
  console.log('  - Budgets: shareable-documents/budgets/');
  
  if (failCount > 0) {
    process.exit(1);
  }
}

main();
