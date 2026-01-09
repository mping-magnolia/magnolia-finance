/**
 * Tax Calculator and Estimator Module
 * Estimates quarterly and annual taxes for self-employed individuals
 */
import { Money } from '../shared/money.js';

/**
 * Tax filing status
 */
export enum FilingStatus {
  SINGLE = 'SINGLE',
  MARRIED_FILING_JOINTLY = 'MARRIED_FILING_JOINTLY',
  MARRIED_FILING_SEPARATELY = 'MARRIED_FILING_SEPARATELY',
  HEAD_OF_HOUSEHOLD = 'HEAD_OF_HOUSEHOLD',
}

/**
 * 2025 Federal Tax Brackets (Single)
 */
const FEDERAL_TAX_BRACKETS_2025_SINGLE = [
  { min: 0, max: 11925, rate: 0.10 },
  { min: 11925, max: 48475, rate: 0.12 },
  { min: 48475, max: 103350, rate: 0.22 },
  { min: 103350, max: 197300, rate: 0.24 },
  { min: 197300, max: 250525, rate: 0.32 },
  { min: 250525, max: 626350, rate: 0.35 },
  { min: 626350, max: Infinity, rate: 0.37 },
];

/**
 * Self-employment tax rates
 */
const SELF_EMPLOYMENT_TAX = {
  socialSecurityRate: 0.124, // 12.4%
  medicareRate: 0.029, // 2.9%
  additionalMedicareThreshold: 200000,
  additionalMedicareRate: 0.009, // 0.9%
  socialSecurityWageBase2025: 176100,
};

/**
 * Tennessee state tax info
 */
const TENNESSEE_TAX = {
  hasIncomeTax: false, // Tennessee has no income tax on wages
  franchiseExciseTax: true, // For businesses
};

/**
 * Tax estimate result
 */
export interface TaxEstimate {
  grossIncome: Money;
  deductions: Money;
  netSelfEmploymentIncome: Money;
  
  // Self-employment taxes
  selfEmploymentTax: Money;
  selfEmploymentTaxDeduction: Money; // Half of SE tax is deductible
  
  // Federal income tax
  adjustedGrossIncome: Money;
  taxableIncome: Money;
  federalIncomeTax: Money;
  effectiveFederalRate: number;
  marginalFederalRate: number;
  
  // State tax
  stateTax: Money;
  stateNotes: string;
  
  // Totals
  totalTaxLiability: Money;
  effectiveTotalRate: number;
  
  // Quarterly estimates
  quarterlyPayment: Money;
  quarterlyDueDates: string[];
  
  // Take-home
  estimatedTakeHome: Money;
  takeHomePercentage: number;
}

/**
 * Deduction categories for Schedule C
 */
export interface BusinessDeductions {
  advertising: number;
  carAndTruck: number;
  commissions: number;
  contractLabor: number;
  depreciation: number;
  insurance: number;
  interest: number;
  legalAndProfessional: number;
  officeExpense: number;
  pensionAndProfitSharing: number;
  rent: number;
  repairsAndMaintenance: number;
  supplies: number;
  taxes: number;
  travel: number;
  meals: number; // 50% deductible
  utilities: number;
  wages: number;
  otherExpenses: number;
  homeOffice: number;
}

/**
 * QBI (Qualified Business Income) deduction result
 */
export interface QBIDeduction {
  qualifies: boolean;
  deductionAmount: Money;
  limitationType: 'standard' | 'wage-based' | 'phased-out' | 'none';
  notes: string;
}

/**
 * Tax Calculator for self-employed individuals
 */
export class TaxCalculator {
  private currency: string;
  private year: number;

  constructor(currency: string = 'USD', year: number = 2025) {
    this.currency = currency;
    this.year = year;
  }

  /**
   * Calculate comprehensive tax estimate
   */
  calculateTaxEstimate(
    grossIncome: number,
    deductions: BusinessDeductions,
    filingStatus: FilingStatus = FilingStatus.SINGLE,
    otherIncome: number = 0,
    standardDeduction: boolean = true
  ): TaxEstimate {
    const grossMoney = new Money(grossIncome, this.currency);
    
    // Calculate total deductions
    const totalDeductions = this.calculateTotalDeductions(deductions);
    const deductionsMoney = new Money(totalDeductions, this.currency);
    
    // Net self-employment income
    const netSEIncome = grossIncome - totalDeductions;
    const netSEIncomeMoney = new Money(Math.max(0, netSEIncome), this.currency);
    
    // Self-employment tax
    const seTax = this.calculateSelfEmploymentTax(netSEIncome);
    const seTaxDeduction = seTax / 2; // Half is deductible
    
    // Adjusted Gross Income
    const agi = netSEIncome + otherIncome - seTaxDeduction;
    
    // QBI Deduction (20% of qualified business income for pass-through entities)
    const qbiDeduction = this.calculateQBIDeduction(netSEIncome, agi, filingStatus);
    
    // Standard deduction for 2025
    const stdDeduction = this.getStandardDeduction(filingStatus);
    const itemizedOrStandard = standardDeduction ? stdDeduction : 0;
    
    // Taxable income
    const taxableIncome = Math.max(0, agi - itemizedOrStandard - qbiDeduction.deductionAmount.toNumber());
    
    // Federal income tax
    const federalTax = this.calculateFederalIncomeTax(taxableIncome, filingStatus);
    const marginalRate = this.getMarginalRate(taxableIncome, filingStatus);
    const effectiveFederalRate = taxableIncome > 0 ? federalTax / taxableIncome : 0;
    
    // State tax (Tennessee)
    const stateTax = 0; // Tennessee has no income tax
    
    // Total tax liability
    const totalTax = seTax + federalTax + stateTax;
    const effectiveTotalRate = grossIncome > 0 ? totalTax / grossIncome : 0;
    
    // Quarterly payments
    const quarterlyPayment = totalTax / 4;
    
    // Take-home
    const takeHome = grossIncome - totalDeductions - totalTax;
    const takeHomePercentage = grossIncome > 0 ? takeHome / grossIncome : 0;

    return {
      grossIncome: grossMoney,
      deductions: deductionsMoney,
      netSelfEmploymentIncome: netSEIncomeMoney,
      
      selfEmploymentTax: new Money(seTax, this.currency),
      selfEmploymentTaxDeduction: new Money(seTaxDeduction, this.currency),
      
      adjustedGrossIncome: new Money(agi, this.currency),
      taxableIncome: new Money(taxableIncome, this.currency),
      federalIncomeTax: new Money(federalTax, this.currency),
      effectiveFederalRate: effectiveFederalRate * 100,
      marginalFederalRate: marginalRate * 100,
      
      stateTax: new Money(stateTax, this.currency),
      stateNotes: 'Tennessee has no state income tax on wages/self-employment income.',
      
      totalTaxLiability: new Money(totalTax, this.currency),
      effectiveTotalRate: effectiveTotalRate * 100,
      
      quarterlyPayment: new Money(quarterlyPayment, this.currency),
      quarterlyDueDates: this.getQuarterlyDueDates(),
      
      estimatedTakeHome: new Money(takeHome, this.currency),
      takeHomePercentage: takeHomePercentage * 100,
    };
  }

  /**
   * Calculate self-employment tax
   */
  calculateSelfEmploymentTax(netSEIncome: number): number {
    if (netSEIncome <= 0) return 0;

    // 92.35% of net SE income is subject to SE tax
    const taxableBase = netSEIncome * 0.9235;

    // Social Security (12.4% up to wage base)
    const ssWages = Math.min(taxableBase, SELF_EMPLOYMENT_TAX.socialSecurityWageBase2025);
    const ssTax = ssWages * SELF_EMPLOYMENT_TAX.socialSecurityRate;

    // Medicare (2.9% on all income)
    const medicareTax = taxableBase * SELF_EMPLOYMENT_TAX.medicareRate;

    // Additional Medicare (0.9% over threshold)
    const additionalMedicare = taxableBase > SELF_EMPLOYMENT_TAX.additionalMedicareThreshold
      ? (taxableBase - SELF_EMPLOYMENT_TAX.additionalMedicareThreshold) * SELF_EMPLOYMENT_TAX.additionalMedicareRate
      : 0;

    return ssTax + medicareTax + additionalMedicare;
  }

  /**
   * Calculate federal income tax using progressive brackets
   */
  calculateFederalIncomeTax(taxableIncome: number, filingStatus: FilingStatus): number {
    if (taxableIncome <= 0) return 0;

    const brackets = this.getTaxBrackets(filingStatus);
    let tax = 0;

    for (const bracket of brackets) {
      if (taxableIncome > bracket.min) {
        const taxableInBracket = Math.min(taxableIncome, bracket.max) - bracket.min;
        tax += taxableInBracket * bracket.rate;
      }
    }

    return tax;
  }

  /**
   * Calculate QBI (Qualified Business Income) deduction
   */
  calculateQBIDeduction(netBusinessIncome: number, agi: number, filingStatus: FilingStatus): QBIDeduction {
    // QBI deduction is 20% of qualified business income
    const qbiAmount = netBusinessIncome * 0.20;

    // Income thresholds for 2025
    const threshold = filingStatus === FilingStatus.MARRIED_FILING_JOINTLY ? 394600 : 197300;
    const phaseOutEnd = filingStatus === FilingStatus.MARRIED_FILING_JOINTLY ? 494600 : 247300;

    if (agi <= threshold) {
      // Full 20% deduction
      return {
        qualifies: true,
        deductionAmount: new Money(qbiAmount, this.currency),
        limitationType: 'standard',
        notes: 'Full 20% QBI deduction available.',
      };
    } else if (agi >= phaseOutEnd) {
      // No deduction (or wage-based limit for specified service businesses)
      return {
        qualifies: false,
        deductionAmount: Money.zero(this.currency),
        limitationType: 'phased-out',
        notes: 'QBI deduction phased out due to income level.',
      };
    } else {
      // Partial phase-out
      const phaseOutRatio = (agi - threshold) / (phaseOutEnd - threshold);
      const reducedDeduction = qbiAmount * (1 - phaseOutRatio);
      return {
        qualifies: true,
        deductionAmount: new Money(reducedDeduction, this.currency),
        limitationType: 'phased-out',
        notes: `QBI deduction partially phased out (${((1 - phaseOutRatio) * 100).toFixed(1)}% available).`,
      };
    }
  }

  /**
   * Get standard deduction for filing status
   */
  getStandardDeduction(filingStatus: FilingStatus): number {
    // 2025 standard deductions
    switch (filingStatus) {
      case FilingStatus.SINGLE:
        return 15000;
      case FilingStatus.MARRIED_FILING_JOINTLY:
        return 30000;
      case FilingStatus.MARRIED_FILING_SEPARATELY:
        return 15000;
      case FilingStatus.HEAD_OF_HOUSEHOLD:
        return 22500;
      default:
        return 15000;
    }
  }

  /**
   * Get marginal tax rate
   */
  getMarginalRate(taxableIncome: number, filingStatus: FilingStatus): number {
    const brackets = this.getTaxBrackets(filingStatus);
    
    for (let i = brackets.length - 1; i >= 0; i--) {
      if (taxableIncome > brackets[i].min) {
        return brackets[i].rate;
      }
    }
    
    return brackets[0].rate;
  }

  /**
   * Get tax brackets for filing status
   */
  private getTaxBrackets(filingStatus: FilingStatus) {
    // For simplicity, using single brackets adjusted for status
    if (filingStatus === FilingStatus.MARRIED_FILING_JOINTLY) {
      return FEDERAL_TAX_BRACKETS_2025_SINGLE.map(b => ({
        min: b.min * 2,
        max: b.max === Infinity ? Infinity : b.max * 2,
        rate: b.rate,
      }));
    }
    return FEDERAL_TAX_BRACKETS_2025_SINGLE;
  }

  /**
   * Calculate total deductions from Schedule C categories
   */
  calculateTotalDeductions(deductions: BusinessDeductions): number {
    return (
      deductions.advertising +
      deductions.carAndTruck +
      deductions.commissions +
      deductions.contractLabor +
      deductions.depreciation +
      deductions.insurance +
      deductions.interest +
      deductions.legalAndProfessional +
      deductions.officeExpense +
      deductions.pensionAndProfitSharing +
      deductions.rent +
      deductions.repairsAndMaintenance +
      deductions.supplies +
      deductions.taxes +
      deductions.travel +
      (deductions.meals * 0.5) + // Meals are 50% deductible
      deductions.utilities +
      deductions.wages +
      deductions.otherExpenses +
      deductions.homeOffice
    );
  }

  /**
   * Get quarterly estimated tax due dates
   */
  getQuarterlyDueDates(): string[] {
    return [
      `April 15, ${this.year}`,      // Q1 (Jan-Mar)
      `June 15, ${this.year}`,       // Q2 (Apr-May)
      `September 15, ${this.year}`,  // Q3 (Jun-Aug)
      `January 15, ${this.year + 1}`, // Q4 (Sep-Dec)
    ];
  }

  /**
   * Format tax estimate as text report
   */
  formatTaxEstimate(estimate: TaxEstimate): string {
    const lines: string[] = [];
    const width = 60;

    lines.push('═'.repeat(width));
    lines.push('TAX ESTIMATE REPORT'.padStart((width + 19) / 2));
    lines.push(`Tax Year: ${this.year}`.padStart((width + 14) / 2));
    lines.push('═'.repeat(width));
    lines.push('');

    lines.push('INCOME & DEDUCTIONS');
    lines.push('─'.repeat(width));
    lines.push('Gross Business Income'.padEnd(40) + estimate.grossIncome.format().padStart(20));
    lines.push('Business Deductions'.padEnd(40) + `(${estimate.deductions.format()})`.padStart(20));
    lines.push('Net Self-Employment Income'.padEnd(40) + estimate.netSelfEmploymentIncome.format().padStart(20));
    lines.push('');

    lines.push('SELF-EMPLOYMENT TAX');
    lines.push('─'.repeat(width));
    lines.push('Self-Employment Tax (15.3%)'.padEnd(40) + estimate.selfEmploymentTax.format().padStart(20));
    lines.push('SE Tax Deduction (50%)'.padEnd(40) + `(${estimate.selfEmploymentTaxDeduction.format()})`.padStart(20));
    lines.push('');

    lines.push('FEDERAL INCOME TAX');
    lines.push('─'.repeat(width));
    lines.push('Adjusted Gross Income'.padEnd(40) + estimate.adjustedGrossIncome.format().padStart(20));
    lines.push('Taxable Income'.padEnd(40) + estimate.taxableIncome.format().padStart(20));
    lines.push('Federal Income Tax'.padEnd(40) + estimate.federalIncomeTax.format().padStart(20));
    lines.push(`Effective Rate: ${estimate.effectiveFederalRate.toFixed(1)}%  |  Marginal Rate: ${estimate.marginalFederalRate.toFixed(0)}%`);
    lines.push('');

    lines.push('STATE TAX');
    lines.push('─'.repeat(width));
    lines.push('State Income Tax'.padEnd(40) + estimate.stateTax.format().padStart(20));
    lines.push(`Note: ${estimate.stateNotes}`);
    lines.push('');

    lines.push('═'.repeat(width));
    lines.push('TOTAL TAX LIABILITY'.padEnd(40) + estimate.totalTaxLiability.format().padStart(20));
    lines.push(`Effective Total Tax Rate: ${estimate.effectiveTotalRate.toFixed(1)}%`);
    lines.push('═'.repeat(width));
    lines.push('');

    lines.push('QUARTERLY ESTIMATED PAYMENTS');
    lines.push('─'.repeat(width));
    lines.push(`Payment Amount: ${estimate.quarterlyPayment.format()}`);
    lines.push('Due Dates:');
    estimate.quarterlyDueDates.forEach((date, i) => {
      lines.push(`  Q${i + 1}: ${date}`);
    });
    lines.push('');

    lines.push('TAKE-HOME SUMMARY');
    lines.push('─'.repeat(width));
    lines.push('Estimated Annual Take-Home'.padEnd(40) + estimate.estimatedTakeHome.format().padStart(20));
    lines.push(`Take-Home Percentage: ${estimate.takeHomePercentage.toFixed(1)}%`);
    lines.push('═'.repeat(width));

    return lines.join('\n');
  }

  /**
   * Create empty deductions template
   */
  static createEmptyDeductions(): BusinessDeductions {
    return {
      advertising: 0,
      carAndTruck: 0,
      commissions: 0,
      contractLabor: 0,
      depreciation: 0,
      insurance: 0,
      interest: 0,
      legalAndProfessional: 0,
      officeExpense: 0,
      pensionAndProfitSharing: 0,
      rent: 0,
      repairsAndMaintenance: 0,
      supplies: 0,
      taxes: 0,
      travel: 0,
      meals: 0,
      utilities: 0,
      wages: 0,
      otherExpenses: 0,
      homeOffice: 0,
    };
  }
}
