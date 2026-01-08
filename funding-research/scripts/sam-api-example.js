/**
 * SAM.gov API Integration Example
 * 
 * This script demonstrates how to use the SAM.gov API to search for
 * SDVOSB set-aside opportunities for Magnolia Cloud LLC
 * 
 * Usage:
 *   node sam-api-example.js
 * 
 * Requirements:
 *   - Set SAM_API_KEY environment variable
 *   - Or create .env file with SAM_API_KEY
 */

import https from 'https';

// API Configuration
const SAM_API_BASE = 'https://api.sam.gov';
const API_KEY = process.env.SAM_API_KEY || 'SAM-2904b6de-c751-44f2-82ca-a3c3447e0d80';

// NAICS Codes for Magnolia Cloud
const NAICS_CODES = [
  '541511', // Custom Computer Programming Services
  '541512', // Computer Systems Design Services
  '541519', // Other Computer Related Services
  '518210'  // Data Processing, Hosting, and Related Services
];

/**
 * Search for SDVOSB set-aside opportunities
 */
async function searchSDVOSBOpportunities() {
  const endpoint = '/opportunities/v2/search';
  const params = new URLSearchParams({
    api_key: API_KEY,
    limit: 100,
    postedFrom: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // Last 30 days
    postedTo: new Date().toISOString().split('T')[0],
    setAside: 'SDVOSB', // Service-Disabled Veteran-Owned Small Business
    state: 'TN', // Tennessee
    // naicsCode: NAICS_CODES.join(','), // If API supports multiple codes
  });

  const url = `${SAM_API_BASE}${endpoint}?${params.toString()}`;
  
  console.log('Searching SAM.gov for SDVOSB opportunities...');
  console.log('URL:', url.replace(API_KEY, 'API_KEY_HIDDEN'));
  
  return new Promise((resolve, reject) => {
    https.get(url, (res) => {
      let data = '';
      
      res.on('data', (chunk) => {
        data += chunk;
      });
      
      res.on('end', () => {
        try {
          const json = JSON.parse(data);
          resolve(json);
        } catch (e) {
          reject(new Error(`Failed to parse response: ${e.message}`));
        }
      });
    }).on('error', (err) => {
      reject(err);
    });
  });
}

/**
 * Get entity information for Magnolia Cloud LLC
 */
async function getEntityInfo() {
  const endpoint = '/entity-information/v2/entities';
  const params = new URLSearchParams({
    api_key: API_KEY,
    uei: 'YOUR_UEI', // Need to get UEI from SAM.gov registration
    // Or search by EIN: ein=39-3450584
  });

  const url = `${SAM_API_BASE}${endpoint}?${params.toString()}`;
  
  return new Promise((resolve, reject) => {
    https.get(url, (res) => {
      let data = '';
      
      res.on('data', (chunk) => {
        data += chunk;
      });
      
      res.on('end', () => {
        try {
          const json = JSON.parse(data);
          resolve(json);
        } catch (e) {
          reject(new Error(`Failed to parse response: ${e.message}`));
        }
      });
    }).on('error', (err) => {
      reject(err);
    });
  });
}

/**
 * Main execution
 */
async function main() {
  try {
    console.log('=== SAM.gov API Integration Test ===\n');
    
    // Test opportunity search
    console.log('1. Searching for SDVOSB opportunities...');
    const opportunities = await searchSDVOSBOpportunities();
    console.log('Results:', JSON.stringify(opportunities, null, 2));
    
    // Note: Entity info requires UEI - need to get from SAM.gov account
    // console.log('\n2. Getting entity information...');
    // const entity = await getEntityInfo();
    // console.log('Entity Info:', JSON.stringify(entity, null, 2));
    
  } catch (error) {
    console.error('Error:', error.message);
    process.exit(1);
  }
}

// Run if executed directly
if (process.argv[1] && import.meta.url.endsWith(process.argv[1].replace(/\\/g, '/'))) {
  main().catch(console.error);
}

export { searchSDVOSBOpportunities, getEntityInfo };

