/**
 * Emoji Removal Script
 * 
 * This script scans the project for emoji usage in files and removes them.
 * Exception: This file itself may contain emojis for detection purposes.
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '..');

// Emoji regex pattern (comprehensive Unicode emoji ranges)
const emojiRegex = /[\u{1F300}-\u{1F9FF}]|[\u{1F600}-\u{1F64F}]|[\u{1F680}-\u{1F6FF}]|[\u{2600}-\u{26FF}]|[\u{2700}-\u{27BF}]|[\u{1F1E0}-\u{1F1FF}]|[\u{1F900}-\u{1F9FF}]|[\u{1FA00}-\u{1FA6F}]|[\u{1FA70}-\u{1FAFF}]|[\u{200D}]|[\u{203C}]|[\u{2049}]|[\u{2122}]|[\u{2139}]|[\u{2194}-\u{2199}]|[\u{21A9}-\u{21AA}]|[\u{231A}-\u{231B}]|[\u{2328}]|[\u{23CF}]|[\u{23E9}-\u{23F3}]|[\u{23F8}-\u{23FA}]|[\u{24C2}]|[\u{25AA}-\u{25AB}]|[\u{25B6}]|[\u{25C0}]|[\u{25FB}-\u{25FE}]|[\u{2600}-\u{2604}]|[\u{260E}]|[\u{2611}]|[\u{2614}-\u{2615}]|[\u{2618}]|[\u{261D}]|[\u{2620}]|[\u{2622}-\u{2623}]|[\u{2626}]|[\u{262A}]|[\u{262E}-\u{262F}]|[\u{2638}-\u{263A}]|[\u{2640}]|[\u{2642}]|[\u{2648}-\u{2653}]|[\u{2660}]|[\u{2663}]|[\u{2665}-\u{2666}]|[\u{2668}]|[\u{267B}]|[\u{267F}]|[\u{2692}-\u{2697}]|[\u{2699}]|[\u{269B}-\u{269C}]|[\u{26A0}-\u{26A1}]|[\u{26AA}-\u{26AB}]|[\u{26B0}-\u{26B1}]|[\u{26BD}-\u{26BE}]|[\u{26C4}-\u{26C5}]|[\u{26C8}]|[\u{26CE}-\u{26CF}]|[\u{26D1}]|[\u{26D3}-\u{26D4}]|[\u{26E9}-\u{26EA}]|[\u{26F0}-\u{26F5}]|[\u{26F7}-\u{26FA}]|[\u{26FD}]|[\u{2702}]|[\u{2705}]|[\u{2708}-\u{270D}]|[\u{270F}]|[\u{2712}]|[\u{2714}]|[\u{2716}]|[\u{271D}]|[\u{2721}]|[\u{2728}]|[\u{2733}-\u{2734}]|[\u{2744}]|[\u{2747}]|[\u{274C}]|[\u{274E}]|[\u{2753}-\u{2755}]|[\u{2757}]|[\u{2763}-\u{2764}]|[\u{2795}-\u{2797}]|[\u{27A1}]|[\u{27B0}]|[\u{27BF}]|[\u{2934}-\u{2935}]|[\u{2B05}-\u{2B07}]|[\u{2B1B}-\u{2B1C}]|[\u{2B50}]|[\u{2B55}]|[\u{3030}]|[\u{303D}]|[\u{3297}]|[\u{3299}]/gu;

// Files/directories to skip
const skipPaths = [
  'node_modules',
  '.git',
  'coverage',
  'data',
  'scripts',  // Skip scripts directory as it may contain emoji detection code
  '.archive',
  'package-lock.json'
];

// File extensions to process
const extensionsToProcess = ['.md', '.ts', '.js', '.tsx', '.jsx', '.json', '.txt'];

/**
 * Check if path should be skipped
 */
function shouldSkip(filePath) {
  const relativePath = path.relative(projectRoot, filePath);
  return skipPaths.some(skip => relativePath.includes(skip));
}

/**
 * Check if file extension should be processed
 */
function shouldProcessExtension(filePath) {
  const ext = path.extname(filePath);
  return extensionsToProcess.includes(ext);
}

/**
 * Remove emojis from file content
 */
function removeEmojis(content) {
  return content.replace(emojiRegex, '');
}

/**
 * Process a single file
 */
function processFile(filePath) {
  if (shouldSkip(filePath)) {
    return { processed: false, reason: 'skipped' };
  }

  if (!shouldProcessExtension(filePath)) {
    return { processed: false, reason: 'extension' };
  }

  try {
    const content = fs.readFileSync(filePath, 'utf8');
    const hasEmojis = emojiRegex.test(content);
    
    if (!hasEmojis) {
      return { processed: false, reason: 'no_emojis' };
    }

    const cleanedContent = removeEmojis(content);
    fs.writeFileSync(filePath, cleanedContent, 'utf8');
    
    return { processed: true, removed: true };
  } catch (error) {
    return { processed: false, error: error.message };
  }
}

/**
 * Recursively scan directory
 */
function scanDirectory(dir) {
  const results = {
    processed: 0,
    errors: 0,
    skipped: 0
  };

  try {
    const entries = fs.readdirSync(dir, { withFileTypes: true });

    for (const entry of entries) {
      const fullPath = path.join(dir, entry.name);

      if (shouldSkip(fullPath)) {
        results.skipped++;
        continue;
      }

      if (entry.isDirectory()) {
        const subResults = scanDirectory(fullPath);
        results.processed += subResults.processed;
        results.errors += subResults.errors;
        results.skipped += subResults.skipped;
      } else if (entry.isFile()) {
        const result = processFile(fullPath);
        if (result.processed && result.removed) {
          results.processed++;
          console.log(`Removed emojis from: ${path.relative(projectRoot, fullPath)}`);
        } else if (result.error) {
          results.errors++;
          console.error(`Error processing ${fullPath}: ${result.error}`);
        } else {
          results.skipped++;
        }
      }
    }
  } catch (error) {
    console.error(`Error scanning directory ${dir}: ${error.message}`);
    results.errors++;
  }

  return results;
}

/**
 * Main execution
 */
function main() {
  console.log('Scanning project for emojis...');
  console.log(`Project root: ${projectRoot}`);
  console.log('');

  const results = scanDirectory(projectRoot);

  console.log('');
  console.log('=== Results ===');
  console.log(`Files processed: ${results.processed}`);
  console.log(`Files skipped: ${results.skipped}`);
  console.log(`Errors: ${results.errors}`);

  if (results.errors > 0) {
    process.exit(1);
  }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  main();
}

