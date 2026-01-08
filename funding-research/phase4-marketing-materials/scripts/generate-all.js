/**
 * Magnolia Cloud - Generate All Marketing Documents
 * Runs all document generators in sequence
 */

const { execSync } = require('child_process');
const path = require('path');

const scripts = [
  { name: 'Company Overview Presentation', file: 'generate-presentation.js' },
  { name: 'Investor Pitch Deck', file: 'generate-investor-pitch.js' },
  { name: 'Capability Statement', file: 'generate-capability-statement.js' },
  { name: 'Product One-Pagers', file: 'generate-product-onepagers.js' }
];

console.log('═══════════════════════════════════════════════════════');
console.log('  Magnolia Cloud - Marketing Document Generator');
console.log('═══════════════════════════════════════════════════════\n');

let success = 0;
let failed = 0;

scripts.forEach((script, index) => {
  console.log(`[${index + 1}/${scripts.length}] Generating ${script.name}...`);
  
  try {
    execSync(`node ${script.file}`, { 
      cwd: __dirname,
      stdio: 'inherit'
    });
    success++;
    console.log(`    ✅ Complete\n`);
  } catch (error) {
    failed++;
    console.log(`    ❌ Failed: ${error.message}\n`);
  }
});

console.log('═══════════════════════════════════════════════════════');
console.log(`  Complete: ${success} succeeded, ${failed} failed`);
console.log('═══════════════════════════════════════════════════════');

if (failed > 0) {
  process.exit(1);
}
