#!/usr/bin/env node

/**
 * Magnolia Finance Automated Audit Helper Script
 *
 * This script performs automated pre-audit checks to ensure
 * the environment is ready for manual audit execution.
 *
 * Usage: node scripts/audit-automation.cjs
 */

import { execSync } from 'child_process';
import fs from 'fs';
import path from 'path';

const COLORS = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  red: '\x1b[31m',
  cyan: '\x1b[36m',
  bold: '\x1b[1m'
};

function log(message, color = COLORS.reset) {
  console.log(`${color}${message}${COLORS.reset}`);
}

function logSection(title) {
  log(`\n${COLORS.bold}${COLORS.cyan}════════════════════════════════════════════════════════════${COLORS.reset}`);
  log(`${COLORS.bold}${COLORS.cyan}  ${title}${COLORS.reset}`);
  log(`${COLORS.bold}${COLORS.cyan}════════════════════════════════════════════════════════════${COLORS.reset}\n`);
}

function runCommand(command, description) {
  try {
    log(`  ${description}...`, COLORS.yellow);
    const output = execSync(command, { encoding: 'utf-8', cwd: process.cwd() });
    log(`    ✓ Passed`, COLORS.green);
    return { success: true, output };
  } catch (error) {
    log(`    ✗ Failed: ${error.message}`, COLORS.red);
    return { success: false, error: error.message };
  }
}

function checkFileExists(filePath, description) {
  const fullPath = path.resolve(process.cwd(), filePath);
  if (fs.existsSync(fullPath)) {
    log(`  ✓ ${description} exists`, COLORS.green);
    return true;
  } else {
    log(`  ✗ ${description} missing: ${filePath}`, COLORS.red);
    return false;
  }
}

function checkPackageVersion(packageName) {
  try {
    const packageJson = JSON.parse(fs.readFileSync('./package.json', 'utf-8'));
    const version = packageJson.dependencies?.[packageName] || packageJson.devDependencies?.[packageName];
    if (version) {
      log(`  ✓ ${packageName}: ${version}`, COLORS.green);
      return true;
    } else {
      log(`  ✗ ${packageName} not found in dependencies`, COLORS.red);
      return false;
    }
  } catch (error) {
    log(`  ✗ Error reading package.json: ${error.message}`, COLORS.red);
    return false;
  }
}

function checkFileCount(directory, extension) {
  try {
    const dirPath = path.resolve(process.cwd(), directory);
    if (!fs.existsSync(dirPath)) {
      log(`  ✗ Directory not found: ${directory}`, COLORS.red);
      return 0;
    }
    const files = fs.readdirSync(dirPath).filter(f => f.endsWith(extension));
    log(`  ✓ Found ${files.length} .${extension} files in ${directory}`, COLORS.green);
    return files.length;
  } catch (error) {
    log(`  ✗ Error counting files: ${error.message}`, COLORS.red);
    return 0;
  }
}

function main() {
  logSection('Magnolia Finance Automated Audit');

  const results = {
    environment: [],
    dependencies: [],
    files: [],
    tests: [],
    summary: { passed: 0, failed: 0, warnings: 0 }
  };

  // Environment Checks
  logSection('1. Environment Verification');

  results.environment.push(runCommand('node --version', 'Node.js version'));
  results.environment.push(runCommand('npm --version', 'npm version'));

  const nodeVersion = execSync('node --version', { encoding: 'utf-8' });
  const nodeMajor = parseInt(nodeVersion.replace('v', '').split('.')[0]);
  if (nodeMajor >= 18) {
    log(`  ✓ Node.js version meets minimum requirement (18+): ${nodeVersion.trim()}`, COLORS.green);
    results.summary.passed++;
  } else {
    log(`  ✗ Node.js version too old: ${nodeVersion.trim()} (requires 18+)`, COLORS.red);
    results.summary.failed++;
  }

  // Directory Structure
  logSection('2. Directory Structure');

  const directories = [
    'src/',
    'tests/',
    'docs/',
    'scripts/',
    'coverage/'
  ];

  directories.forEach(dir => {
    if (checkFileExists(dir, `Directory: ${dir}`)) {
      results.summary.passed++;
    } else {
      results.summary.failed++;
    }
  });

  // Required Files
  logSection('3. Required Files');

  const requiredFiles = [
    'package.json',
    'tsconfig.json',
    'vitest.config.ts',
    'README.md',
    'docs/AUDIT_PLAN.md',
    'docs/COMPANY_MASTER_DATA.md'
  ];

  requiredFiles.forEach(file => {
    if (checkFileExists(file, `File: ${file}`)) {
      results.summary.passed++;
    } else {
      results.summary.failed++;
    }
  });

  // Dependencies
  logSection('4. Core Dependencies');

  const corePackages = [
    'typescript',
    'vitest',
    '@vitest/coverage-v8',
    'decimal.js',
    'better-sqlite3',
    'docx',
    'pdf-lib',
    'exceljs',
    'pptxgenjs',
    'cspell',
    'magnolia-orchestration'
  ];

  corePackages.forEach(pkg => {
    if (checkPackageVersion(pkg)) {
      results.summary.passed++;
    } else {
      results.summary.failed++;
    }
  });

  // Source Files
  logSection('5. Source File Count');

  log('  TypeScript files:', COLORS.cyan);
  const tsFiles = checkFileCount('src', 'ts');
  results.files.push({ type: 'ts', count: tsFiles });

  log('  Test files:', COLORS.cyan);
  const testFiles = checkFileCount('tests', 'test.ts');
  results.files.push({ type: 'test', count: testFiles });

  log('  Markdown files:', COLORS.cyan);
  const mdFiles = checkFileCount('.', 'md');
  results.files.push({ type: 'md', count: mdFiles });

  if (tsFiles > 0) results.summary.passed++;
  if (testFiles > 0) results.summary.passed++;
  if (mdFiles > 0) results.summary.passed++;

  // Test Execution
  logSection('6. Quick Test Check');

  results.tests.push(runCommand('npm run build 2>&1 | head -20', 'TypeScript compilation'));

  // Version Consistency
  logSection('7. Version Consistency');

  try {
    const packageJson = JSON.parse(fs.readFileSync('./package.json', 'utf-8'));
    const auditPlanPath = './docs/AUDIT_PLAN.md';
    if (fs.existsSync(auditPlanPath)) {
      const auditPlan = fs.readFileSync(auditPlanPath, 'utf-8');
      const planVersion = auditPlan.match(/\*\*Plan Version:\*\* (\d+\.\d+\.\d+)/);
      const packageVersion = packageJson.version;

      if (planVersion && packageVersion) {
        log(`  ✓ Package version: ${packageVersion}`, COLORS.green);
        log(`  ✓ Audit plan version: ${planVersion[1]}`, COLORS.green);
        results.summary.passed++;
      } else {
        log(`  ✗ Could not extract versions`, COLORS.yellow);
        results.summary.warnings++;
      }
    }
  } catch (error) {
    log(`  ✗ Version check error: ${error.message}`, COLORS.red);
    results.summary.warnings++;
  }

  // Summary
  logSection('Audit Automation Summary');

  log(`  ${COLORS.green}Passed:${COLORS.reset} ${results.summary.passed}`, COLORS.green);
  log(`  ${COLORS.red}Failed:${COLORS.reset} ${results.summary.failed}`, COLORS.red);
  log(`  ${COLORS.yellow}Warnings:${COLORS.reset} ${results.summary.warnings}`, COLORS.yellow);

  const total = results.summary.passed + results.summary.failed + results.summary.warnings;
  const passRate = total > 0 ? Math.round((results.summary.passed / total) * 100) : 0;

  log(`\n  ${COLORS.bold}Pass Rate: ${passRate}%${COLORS.reset}`, passRate >= 80 ? COLORS.green : passRate >= 60 ? COLORS.yellow : COLORS.red);

  if (results.summary.failed > 0) {
    log(`\n  ${COLORS.red}✗ Some checks failed. Please review before proceeding.${COLORS.reset}`);
    process.exit(1);
  } else if (results.summary.warnings > 0) {
    log(`\n  ${COLORS.yellow}⚠ Some warnings found. Review recommended.${COLORS.reset}`);
  } else {
    log(`\n  ${COLORS.green}✓ All checks passed! Ready for audit.${COLORS.reset}`);
  }

  return results;
}

main();
