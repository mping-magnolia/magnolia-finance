/**
 * SBIR Budget Worksheet Generator
 * Uses ExcelJS to create federal-compliant budget spreadsheets
 * 
 * Usage: node scripts/generate-sbir-budget.cjs [phase] [amount]
 * Example: node scripts/generate-sbir-budget.cjs 1 275000
 */

const ExcelJS = require('exceljs');
const fs = require('fs');
const path = require('path');

// Load company data
const companyData = require('../data/company-master.json');

// SBIR Phase defaults
const PHASE_DEFAULTS = {
  1: { amount: 275000, duration: 6, description: 'Feasibility Study' },
  2: { amount: 1750000, duration: 24, description: 'Full R&D' }
};

// Standard budget categories with typical percentages
const BUDGET_CATEGORIES = [
  { name: 'Direct Labor', percent: 0.45, description: 'Principal Investigator and research staff salaries' },
  { name: 'Fringe Benefits', percent: 0.12, description: 'Health insurance, retirement, FICA' },
  { name: 'Equipment', percent: 0.08, description: 'Computing equipment, servers, software licenses' },
  { name: 'Travel', percent: 0.04, description: 'Conference attendance, partner meetings' },
  { name: 'Materials & Supplies', percent: 0.03, description: 'Office supplies, cloud services, subscriptions' },
  { name: 'Consultants', percent: 0.08, description: 'Subject matter experts, technical advisors' },
  { name: 'Subcontracts', percent: 0.05, description: 'External development, testing services' },
  { name: 'Other Direct Costs', percent: 0.05, description: 'Publication costs, patent filing' },
  { name: 'Indirect Costs (F&A)', percent: 0.10, description: 'Overhead and administrative costs' }
];

async function generateSBIRBudget(phase = 1, totalAmount = null) {
  const phaseInfo = PHASE_DEFAULTS[phase] || PHASE_DEFAULTS[1];
  const amount = totalAmount || phaseInfo.amount;
  
  const workbook = new ExcelJS.Workbook();
  workbook.creator = companyData.legal.name;
  workbook.created = new Date();
  
  // ========== Summary Sheet ==========
  const summarySheet = workbook.addWorksheet('Budget Summary');
  
  // Header styling
  summarySheet.mergeCells('A1:E1');
  summarySheet.getCell('A1').value = `${companyData.legal.name} - SBIR Phase ${phase} Budget`;
  summarySheet.getCell('A1').font = { size: 16, bold: true, color: { argb: '1e3a8a' } };
  summarySheet.getCell('A1').alignment = { horizontal: 'center' };
  
  summarySheet.mergeCells('A2:E2');
  summarySheet.getCell('A2').value = phaseInfo.description;
  summarySheet.getCell('A2').font = { size: 12, italic: true };
  summarySheet.getCell('A2').alignment = { horizontal: 'center' };
  
  // Company info
  summarySheet.getCell('A4').value = 'Organization:';
  summarySheet.getCell('B4').value = companyData.legal.name;
  summarySheet.getCell('A5').value = 'UEI:';
  summarySheet.getCell('B5').value = companyData.federal.uei;
  summarySheet.getCell('A6').value = 'EIN:';
  summarySheet.getCell('B6').value = companyData.tax.ein;
  summarySheet.getCell('A7').value = 'Project Duration:';
  summarySheet.getCell('B7').value = `${phaseInfo.duration} months`;
  summarySheet.getCell('A8').value = 'Total Budget:';
  summarySheet.getCell('B8').value = amount;
  summarySheet.getCell('B8').numFmt = '$#,##0.00';
  
  // Budget table header
  summarySheet.getRow(10).values = ['Category', 'Amount', 'Percentage', 'Description'];
  summarySheet.getRow(10).font = { bold: true };
  summarySheet.getRow(10).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: '1e3a8a' } };
  summarySheet.getRow(10).font = { bold: true, color: { argb: 'FFFFFF' } };
  
  // Column widths
  summarySheet.getColumn(1).width = 25;
  summarySheet.getColumn(2).width = 15;
  summarySheet.getColumn(3).width = 12;
  summarySheet.getColumn(4).width = 50;
  
  // Budget rows
  let rowNum = 11;
  let runningTotal = 0;
  
  BUDGET_CATEGORIES.forEach((cat, index) => {
    const catAmount = Math.round(amount * cat.percent);
    runningTotal += catAmount;
    
    summarySheet.getRow(rowNum).values = [
      cat.name,
      catAmount,
      cat.percent,
      cat.description
    ];
    summarySheet.getCell(`B${rowNum}`).numFmt = '$#,##0.00';
    summarySheet.getCell(`C${rowNum}`).numFmt = '0.0%';
    
    // Alternate row colors
    if (index % 2 === 0) {
      summarySheet.getRow(rowNum).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'f1f5f9' } };
    }
    rowNum++;
  });
  
  // Total row
  summarySheet.getRow(rowNum).values = ['TOTAL', { formula: `SUM(B11:B${rowNum-1})` }, { formula: `SUM(C11:C${rowNum-1})` }, ''];
  summarySheet.getRow(rowNum).font = { bold: true };
  summarySheet.getCell(`B${rowNum}`).numFmt = '$#,##0.00';
  summarySheet.getCell(`C${rowNum}`).numFmt = '0.0%';
  summarySheet.getRow(rowNum).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: '10b981' } };
  summarySheet.getRow(rowNum).font = { bold: true, color: { argb: 'FFFFFF' } };
  
  // ========== Labor Detail Sheet ==========
  const laborSheet = workbook.addWorksheet('Labor Detail');
  
  laborSheet.mergeCells('A1:F1');
  laborSheet.getCell('A1').value = 'Direct Labor Budget Detail';
  laborSheet.getCell('A1').font = { size: 14, bold: true };
  
  laborSheet.getRow(3).values = ['Position', 'Name', 'Hours/Month', 'Months', 'Hourly Rate', 'Total'];
  laborSheet.getRow(3).font = { bold: true };
  laborSheet.getRow(3).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: '1e3a8a' } };
  laborSheet.getRow(3).font = { bold: true, color: { argb: 'FFFFFF' } };
  
  // Sample labor entries
  const laborEntries = [
    { position: 'Principal Investigator', name: companyData.owner.displayName, hoursMonth: 80, months: phaseInfo.duration, rate: 125 },
    { position: 'Senior Developer', name: 'TBD', hoursMonth: 160, months: phaseInfo.duration, rate: 85 },
    { position: 'Data Scientist', name: 'TBD', hoursMonth: 120, months: phaseInfo.duration, rate: 75 }
  ];
  
  rowNum = 4;
  laborEntries.forEach(entry => {
    laborSheet.getRow(rowNum).values = [
      entry.position,
      entry.name,
      entry.hoursMonth,
      entry.months,
      entry.rate,
      { formula: `C${rowNum}*D${rowNum}*E${rowNum}` }
    ];
    laborSheet.getCell(`E${rowNum}`).numFmt = '$#,##0.00';
    laborSheet.getCell(`F${rowNum}`).numFmt = '$#,##0.00';
    rowNum++;
  });
  
  // Labor total
  laborSheet.getRow(rowNum).values = ['', '', '', '', 'TOTAL:', { formula: `SUM(F4:F${rowNum-1})` }];
  laborSheet.getRow(rowNum).font = { bold: true };
  laborSheet.getCell(`F${rowNum}`).numFmt = '$#,##0.00';
  
  // Column widths
  laborSheet.getColumn(1).width = 25;
  laborSheet.getColumn(2).width = 20;
  laborSheet.getColumn(3).width = 15;
  laborSheet.getColumn(4).width = 10;
  laborSheet.getColumn(5).width = 15;
  laborSheet.getColumn(6).width = 15;
  
  // ========== Justification Sheet ==========
  const justSheet = workbook.addWorksheet('Budget Justification');
  
  justSheet.mergeCells('A1:B1');
  justSheet.getCell('A1').value = 'Budget Justification Narrative';
  justSheet.getCell('A1').font = { size: 14, bold: true };
  
  justSheet.getColumn(1).width = 25;
  justSheet.getColumn(2).width = 80;
  
  rowNum = 3;
  BUDGET_CATEGORIES.forEach(cat => {
    justSheet.getCell(`A${rowNum}`).value = cat.name;
    justSheet.getCell(`A${rowNum}`).font = { bold: true };
    justSheet.getCell(`B${rowNum}`).value = `[Enter detailed justification for ${cat.name.toLowerCase()} expenses]`;
    justSheet.getCell(`B${rowNum}`).font = { italic: true, color: { argb: '666666' } };
    justSheet.getRow(rowNum).height = 40;
    justSheet.getCell(`B${rowNum}`).alignment = { wrapText: true, vertical: 'top' };
    rowNum++;
  });
  
  return workbook;
}

async function main() {
  const phase = parseInt(process.argv[2]) || 1;
  const amount = parseInt(process.argv[3]) || null;
  
  const outputDir = path.join(__dirname, '..', 'shareable-documents', 'budgets');
  
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }

  const outputPath = path.join(outputDir, `SBIR_Phase${phase}_Budget.xlsx`);

  console.log(`Generating SBIR Phase ${phase} Budget Worksheet...\n`);

  try {
    const workbook = await generateSBIRBudget(phase, amount);
    await workbook.xlsx.writeFile(outputPath);
    
    console.log(`Created: ${outputPath}`);
    console.log('\nBudget worksheet generation complete!');
  } catch (error) {
    console.error('Error generating budget:', error);
    process.exit(1);
  }
}

main();
