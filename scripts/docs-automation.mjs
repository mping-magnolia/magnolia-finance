#!/usr/bin/env node
/**
 * Documentation Automation Script
 * 
 * Automated documentation generation and maintenance tools:
 * 1. API documentation extraction from TypeScript source
 * 2. Changelog generation from git commits
 * 3. Documentation header validation
 * 4. Link checking
 */

import { execSync } from 'child_process';
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'fs';
import { join, relative } from 'path';

const ROOT_DIR = process.cwd();
const DOCS_DIR = join(ROOT_DIR, 'docs');
const CHANGELOG_FILE = join(ROOT_DIR, 'CHANGELOG.md');

/**
 * Extract JSDoc comments from TypeScript files
 */
function extractAPIDocs() {
  console.log('📚 Extracting API documentation...');
  
  const srcDir = join(ROOT_DIR, 'src');
  const outputDir = join(DOCS_DIR, 'api');
  
  if (!existsSync(outputDir)) {
    mkdirSync(outputDir, { recursive: true });
  }
  
  const apiDocs = [];
  
  function scanDirectory(dir) {
    const files = execSync(`find "${dir}" -name "*.ts" -type f`).toString().split('\n').filter(Boolean);
    
    for (const file of files) {
      const content = readFileSync(file, 'utf-8');
      const relativePath = relative(ROOT_DIR, file);
      
      // Extract classes
      const classRegex = /export\s+class\s+(\w+)([\s\S]*?)(?=\nexport\s+class|\nexport\s+interface|\nexport\s+function|\nexport\s+enum|$)/g;
      let match;
      
      while ((match = classRegex.exec(content)) !== null) {
        const className = match[1];
        const classBody = match[0];
        
        // Extract JSDoc comment
        const jsdocMatch = classBody.match(/\/\*\*([\s\S]*?)\*\//);
        const description = jsdocMatch 
          ? jsdocMatch[1].replace(/\* @\w+.*$/gm, '').replace(/\* /g, '').trim()
          : 'No description available';
        
        // Extract methods
        const methods = [];
        const methodRegex = /\/\*\*([\s\S]*?)\*\/\s*\n\s*(?:public|private|protected)?\s*(?:async\s+)?(\w+)\s*\([^)]*\)/g;
        let methodMatch;
        
        while ((methodMatch = methodRegex.exec(classBody)) !== null) {
          methods.push({
            name: methodMatch[2],
            description: methodMatch[1].replace(/\* @\w+.*$/gm, '').replace(/\* /g, '').trim()
          });
        }
        
        apiDocs.push({
          type: 'class',
          name: className,
          file: relativePath,
          description,
          methods
        });
      }
      
      // Extract interfaces
      const interfaceRegex = /export\s+interface\s+(\w+)([\s\S]*?)(?=\nexport\s+interface|\nexport\s+class|\nexport\s+function|\nexport\s+enum|$)/g;
      
      while ((match = interfaceRegex.exec(content)) !== null) {
        const interfaceName = match[1];
        const interfaceBody = match[0];
        
        const jsdocMatch = interfaceBody.match(/\/\*\*([\s\S]*?)\*\//);
        const description = jsdocMatch 
          ? jsdocMatch[1].replace(/\* @\w+.*$/gm, '').replace(/\* /g, '').trim()
          : 'No description available';
        
        apiDocs.push({
          type: 'interface',
          name: interfaceName,
          file: relativePath,
          description
        });
      }
      
      // Extract functions
      const functionRegex = /export\s+(?:async\s+)?function\s+(\w+)\s*\(([^)]*)\)([\s\S]*?)(?=\nexport\s+(?:class|interface|function|enum)|$)/g;
      
      while ((match = functionRegex.exec(content)) !== null) {
        const funcName = match[1];
        const params = match[2];
        const funcBody = match[0];
        
        const jsdocMatch = funcBody.match(/\/\*\*([\s\S]*?)\*\//);
        const description = jsdocMatch 
          ? jsdocMatch[1].replace(/\* @\w+.*$/gm, '').replace(/\* /g, '').trim()
          : 'No description available';
        
        apiDocs.push({
          type: 'function',
          name: funcName,
          file: relativePath,
          description,
          params: params.split(',').map(p => p.trim()).filter(Boolean)
        });
      }
    }
  }
  
  scanDirectory(srcDir);
  
  // Generate markdown documentation
  let md = `# API Documentation\n\n`;
  md += `**Generated:** ${new Date().toISOString().split('T')[0]}\n\n`;
  md += `## Classes\n\n`;
  
  const classes = apiDocs.filter(d => d.type === 'class');
  for (const cls of classes) {
    md += `### ${cls.name}\n\n`;
    md += `**File:** \`${cls.file}\`\n\n`;
    md += `${cls.description}\n\n`;
    
    if (cls.methods.length > 0) {
      md += `**Methods:**\n\n`;
      for (const method of cls.methods) {
        md += `- \`${method.name}()\` - ${method.description}\n`;
      }
      md += '\n';
    }
  }
  
  md += `## Interfaces\n\n`;
  const interfaces = apiDocs.filter(d => d.type === 'interface');
  for (const iface of interfaces) {
    md += `### ${iface.name}\n\n`;
    md += `**File:** \`${iface.file}\`\n\n`;
    md += `${iface.description}\n\n`;
  }
  
  md += `## Functions\n\n`;
  const functions = apiDocs.filter(d => d.type === 'function');
  for (const func of functions) {
    md += `### ${func.name}()\n\n`;
    md += `**File:** \`${func.file}\`\n\n`;
    md += `${func.description}\n\n`;
    if (func.params.length > 0) {
      md += `**Parameters:** ${func.params.join(', ')}\n\n`;
    }
  }
  
  writeFileSync(join(outputDir, 'API_REFERENCE.md'), md);
  console.log(`✅ API documentation generated: ${outputDir}/API_REFERENCE.md`);
  console.log(`   Found ${classes.length} classes, ${interfaces.length} interfaces, ${functions.length} functions`);
}

/**
 * Generate changelog from git commits
 */
function generateChangelog() {
  console.log('📝 Generating changelog...');
  
  try {
    const commits = execSync(
      `git log --oneline --all -100 | head -50`,
      { encoding: 'utf-8' }
    ).split('\n').filter(Boolean);
    
    let changelog = `# Changelog\n\n`;
    changelog += `**Last Updated:** ${new Date().toISOString().split('T')[0]}\n\n`;
    
    let currentDate = '';
    const groupedCommits = {};
    
    for (const commit of commits) {
      const match = commit.match(/^(\w+)\s+(.*)$/);
      if (!match) continue;
      
      const hash = match[1];
      const message = match[2];
      
      // Group by prefix
      let prefix = 'Other';
      if (message.startsWith('feat:')) prefix = 'Features';
      else if (message.startsWith('fix:')) prefix = 'Bug Fixes';
      else if (message.startsWith('docs:')) prefix = 'Documentation';
      else if (message.startsWith('refactor:')) prefix = 'Refactoring';
      else if (message.startsWith('test:')) prefix = 'Tests';
      else if (message.startsWith('chore:')) prefix = 'Chores';
      
      if (!groupedCommits[prefix]) {
        groupedCommits[prefix] = [];
      }
      groupedCommits[prefix].push({ hash, message: message.replace(/^\w+:\s*/, '') });
    }
    
    for (const [category, items] of Object.entries(groupedCommits)) {
      changelog += `## ${category}\n\n`;
      for (const item of items) {
        changelog += `- ${item.message} (\`${item.hash.substring(0, 7)}\`)\n`;
      }
      changelog += '\n';
    }
    
    writeFileSync(CHANGELOG_FILE, changelog);
    console.log(`✅ Changelog generated: ${CHANGELOG_FILE}`);
    
  } catch (error) {
    console.log('⚠️  Could not generate changelog (git not available or no commits)');
  }
}

/**
 * Validate documentation headers
 */
function validateHeaders() {
  console.log('🔍 Validating documentation headers...');
  
  const requiredFields = ['Version:', 'Date:', 'Created:', 'Last Updated:'];
  const docsWithoutHeaders = [];
  
  const files = execSync(
    `find "${DOCS_DIR}" -name "*.md" -type f`,
    { encoding: 'utf-8' }
  ).split('\n').filter(Boolean);
  
  for (const file of files) {
    const content = readFileSync(file, 'utf-8');
    const relativePath = relative(DOCS_DIR, file);
    
    // Check if file starts with a header (has bold fields)
    const hasHeader = /^\w+.*\n\s*(\*\*|)Version:|Date:|Created:/.test(content);
    
    if (!hasHeader) {
      docsWithoutHeaders.push(relativePath);
    }
  }
  
  if (docsWithoutHeaders.length > 0) {
    console.log(`⚠️  ${docsWithoutHeaders.length} files without proper headers:`);
    for (const file of docsWithoutHeaders.slice(0, 10)) {
      console.log(`   - ${file}`);
    }
    if (docsWithoutHeaders.length > 10) {
      console.log(`   ... and ${docsWithoutHeaders.length - 10} more`);
    }
  } else {
    console.log('✅ All documentation files have proper headers');
  }
  
  return docsWithoutHeaders;
}

/**
 * Check for broken links in markdown files
 */
function checkLinks() {
  console.log('🔗 Checking for broken links...');
  
  const files = execSync(
    `find "${DOCS_DIR}" -name "*.md" -type f`,
    { encoding: 'utf-8' }
  ).split('\n').filter(Boolean);
  
  const brokenLinks = [];
  
  for (const file of files) {
    const content = readFileSync(file, 'utf-8');
    
    // Find markdown links
    const linkRegex = /\[([^\]]+)\]\(([^)]+)\)/g;
    let match;
    
    while ((match = linkRegex.exec(content)) !== null) {
      const text = match[1];
      const url = match[2];
      
      // Skip external URLs and anchors
      if (url.startsWith('http') || url.startsWith('#')) continue;
      
      // Check if file exists
      const linkPath = url.startsWith('/') 
        ? join(ROOT_DIR, url.split('#')[0])
        : join(file.replace(/\/[^\/]*$/, ''), url.split('#')[0]);
      
      if (!existsSync(linkPath)) {
        brokenLinks.push({ file: relative(DOCS_DIR, file), text, url });
      }
    }
  }
  
  if (brokenLinks.length > 0) {
    console.log(`⚠️  Found ${brokenLinks.length} broken links:`);
    for (const link of brokenLinks.slice(0, 10)) {
      console.log(`   - ${link.file}: [${link.text}](${link.url})`);
    }
  } else {
    console.log('✅ No broken links found');
  }
}

/**
 * Main CLI
 */
function main() {
  const args = process.argv.slice(2);
  const command = args[0] || 'all';
  
  console.log('📚 Documentation Automation Tool\n');
  
  switch (command) {
    case 'api':
      extractAPIDocs();
      break;
    case 'changelog':
      generateChangelog();
      break;
    case 'validate':
      validateHeaders();
      break;
    case 'links':
      checkLinks();
      break;
    case 'all':
    default:
      extractAPIDocs();
      generateChangelog();
      validateHeaders();
      checkLinks();
      break;
  }
  
  console.log('\n✨ Documentation automation complete!');
}

main();
