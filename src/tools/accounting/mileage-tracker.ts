/**
 * Mileage Tracker Module
 * Track business mileage for tax deductions
 */
import { Money } from '../shared/money.js';

/**
 * Trip purpose categories
 */
export enum TripPurpose {
  CLIENT_MEETING = 'CLIENT_MEETING',
  SALES_CALL = 'SALES_CALL',
  SUPPLY_PICKUP = 'SUPPLY_PICKUP',
  BANK_ERRAND = 'BANK_ERRAND',
  POST_OFFICE = 'POST_OFFICE',
  CONFERENCE = 'CONFERENCE',
  TRAINING = 'TRAINING',
  SITE_VISIT = 'SITE_VISIT',
  OTHER_BUSINESS = 'OTHER_BUSINESS',
}

/**
 * IRS Standard Mileage Rates (cents per mile)
 */
const IRS_MILEAGE_RATES: Record<number, number> = {
  2024: 0.67,
  2025: 0.70, // Estimated - update when IRS announces
  2026: 0.70, // Placeholder
};

/**
 * Individual mileage entry
 */
export interface MileageEntry {
  id: string;
  date: Date;
  startLocation: string;
  endLocation: string;
  miles: number;
  purpose: TripPurpose;
  description: string;
  clientOrProject?: string;
  roundTrip: boolean;
  odometerStart?: number;
  odometerEnd?: number;
  createdAt: Date;
}

/**
 * Mileage summary for a period
 */
export interface MileageSummary {
  periodStart: Date;
  periodEnd: Date;
  totalMiles: number;
  totalTrips: number;
  deductionAmount: Money;
  ratePerMile: number;
  byPurpose: Map<TripPurpose, { trips: number; miles: number }>;
  byMonth: Map<string, { trips: number; miles: number; deduction: Money }>;
}

/**
 * Annual mileage report for tax filing
 */
export interface AnnualMileageReport {
  year: number;
  totalBusinessMiles: number;
  totalTrips: number;
  irsRate: number;
  standardDeduction: Money;
  entries: MileageEntry[];
  monthlyBreakdown: Array<{
    month: string;
    miles: number;
    trips: number;
    deduction: Money;
  }>;
  purposeBreakdown: Array<{
    purpose: string;
    miles: number;
    trips: number;
    percentage: number;
  }>;
  generatedAt: Date;
}

/**
 * Mileage Tracker for business vehicle use
 */
export class MileageTracker {
  private entries: Map<string, MileageEntry> = new Map();
  private currency: string;
  private defaultYear: number;

  constructor(currency: string = 'USD', year: number = new Date().getFullYear()) {
    this.currency = currency;
    this.defaultYear = year;
  }

  /**
   * Log a new mileage entry
   */
  logTrip(
    date: Date,
    startLocation: string,
    endLocation: string,
    miles: number,
    purpose: TripPurpose,
    description: string,
    options: {
      clientOrProject?: string;
      roundTrip?: boolean;
      odometerStart?: number;
      odometerEnd?: number;
    } = {}
  ): MileageEntry {
    const actualMiles = options.roundTrip ? miles * 2 : miles;

    const entry: MileageEntry = {
      id: `mile-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      date,
      startLocation,
      endLocation,
      miles: actualMiles,
      purpose,
      description,
      clientOrProject: options.clientOrProject,
      roundTrip: options.roundTrip ?? false,
      odometerStart: options.odometerStart,
      odometerEnd: options.odometerEnd,
      createdAt: new Date(),
    };

    this.entries.set(entry.id, entry);
    return entry;
  }

  /**
   * Quick log for common trips
   */
  logQuickTrip(
    startLocation: string,
    endLocation: string,
    miles: number,
    purpose: TripPurpose,
    roundTrip: boolean = true
  ): MileageEntry {
    return this.logTrip(
      new Date(),
      startLocation,
      endLocation,
      miles,
      purpose,
      `${TripPurpose[purpose]} - ${endLocation}`,
      { roundTrip }
    );
  }

  /**
   * Get entry by ID
   */
  getEntry(id: string): MileageEntry | undefined {
    return this.entries.get(id);
  }

  /**
   * Get all entries
   */
  getAllEntries(): MileageEntry[] {
    return Array.from(this.entries.values()).sort((a, b) => b.date.getTime() - a.date.getTime());
  }

  /**
   * Get entries for a date range
   */
  getEntriesForPeriod(startDate: Date, endDate: Date): MileageEntry[] {
    return this.getAllEntries().filter(
      e => e.date >= startDate && e.date <= endDate
    );
  }

  /**
   * Get entries for a specific year
   */
  getEntriesForYear(year: number): MileageEntry[] {
    const startDate = new Date(year, 0, 1);
    const endDate = new Date(year, 11, 31, 23, 59, 59);
    return this.getEntriesForPeriod(startDate, endDate);
  }

  /**
   * Delete an entry
   */
  deleteEntry(id: string): boolean {
    return this.entries.delete(id);
  }

  /**
   * Get IRS mileage rate for a year
   */
  getMileageRate(year: number): number {
    return IRS_MILEAGE_RATES[year] || IRS_MILEAGE_RATES[2025];
  }

  /**
   * Calculate deduction for miles
   */
  calculateDeduction(miles: number, year?: number): Money {
    const rate = this.getMileageRate(year || this.defaultYear);
    return new Money(miles * rate, this.currency);
  }

  /**
   * Get summary for a period
   */
  getSummary(startDate: Date, endDate: Date): MileageSummary {
    const entries = this.getEntriesForPeriod(startDate, endDate);
    const year = startDate.getFullYear();
    const rate = this.getMileageRate(year);

    let totalMiles = 0;
    const byPurpose = new Map<TripPurpose, { trips: number; miles: number }>();
    const byMonth = new Map<string, { trips: number; miles: number; deduction: Money }>();

    for (const entry of entries) {
      totalMiles += entry.miles;

      // By purpose
      const purposeData = byPurpose.get(entry.purpose) || { trips: 0, miles: 0 };
      purposeData.trips++;
      purposeData.miles += entry.miles;
      byPurpose.set(entry.purpose, purposeData);

      // By month
      const monthKey = `${entry.date.getFullYear()}-${String(entry.date.getMonth() + 1).padStart(2, '0')}`;
      const monthData = byMonth.get(monthKey) || { trips: 0, miles: 0, deduction: Money.zero(this.currency) };
      monthData.trips++;
      monthData.miles += entry.miles;
      monthData.deduction = new Money(monthData.miles * rate, this.currency);
      byMonth.set(monthKey, monthData);
    }

    return {
      periodStart: startDate,
      periodEnd: endDate,
      totalMiles,
      totalTrips: entries.length,
      deductionAmount: new Money(totalMiles * rate, this.currency),
      ratePerMile: rate,
      byPurpose,
      byMonth,
    };
  }

  /**
   * Generate annual report for tax filing
   */
  generateAnnualReport(year: number): AnnualMileageReport {
    const entries = this.getEntriesForYear(year);
    const rate = this.getMileageRate(year);

    let totalMiles = 0;
    const purposeMap = new Map<TripPurpose, { miles: number; trips: number }>();
    const monthMap = new Map<number, { miles: number; trips: number }>();

    for (const entry of entries) {
      totalMiles += entry.miles;

      // Purpose breakdown
      const purposeData = purposeMap.get(entry.purpose) || { miles: 0, trips: 0 };
      purposeData.miles += entry.miles;
      purposeData.trips++;
      purposeMap.set(entry.purpose, purposeData);

      // Month breakdown
      const month = entry.date.getMonth();
      const monthData = monthMap.get(month) || { miles: 0, trips: 0 };
      monthData.miles += entry.miles;
      monthData.trips++;
      monthMap.set(month, monthData);
    }

    const monthNames = ['January', 'February', 'March', 'April', 'May', 'June',
                        'July', 'August', 'September', 'October', 'November', 'December'];

    const monthlyBreakdown = Array.from({ length: 12 }, (_, i) => {
      const data = monthMap.get(i) || { miles: 0, trips: 0 };
      return {
        month: monthNames[i],
        miles: data.miles,
        trips: data.trips,
        deduction: new Money(data.miles * rate, this.currency),
      };
    });

    const purposeBreakdown = Array.from(purposeMap.entries()).map(([purpose, data]) => ({
      purpose: this.formatPurpose(purpose),
      miles: data.miles,
      trips: data.trips,
      percentage: totalMiles > 0 ? (data.miles / totalMiles) * 100 : 0,
    })).sort((a, b) => b.miles - a.miles);

    return {
      year,
      totalBusinessMiles: totalMiles,
      totalTrips: entries.length,
      irsRate: rate,
      standardDeduction: new Money(totalMiles * rate, this.currency),
      entries,
      monthlyBreakdown,
      purposeBreakdown,
      generatedAt: new Date(),
    };
  }

  /**
   * Format report as text
   */
  formatAnnualReport(report: AnnualMileageReport): string {
    const lines: string[] = [];
    const width = 70;

    lines.push('═'.repeat(width));
    lines.push(`ANNUAL MILEAGE REPORT - ${report.year}`.padStart((width + 26) / 2));
    lines.push('═'.repeat(width));
    lines.push('');

    lines.push('SUMMARY');
    lines.push('─'.repeat(width));
    lines.push(`Total Business Miles: ${report.totalBusinessMiles.toLocaleString()}`);
    lines.push(`Total Trips: ${report.totalTrips}`);
    lines.push(`IRS Standard Rate: $${report.irsRate.toFixed(2)}/mile`);
    lines.push(`Standard Mileage Deduction: ${report.standardDeduction.format()}`);
    lines.push('');

    lines.push('MONTHLY BREAKDOWN');
    lines.push('─'.repeat(width));
    lines.push('MONTH'.padEnd(15) + 'TRIPS'.padStart(10) + 'MILES'.padStart(12) + 'DEDUCTION'.padStart(15));
    lines.push('─'.repeat(width));
    
    for (const month of report.monthlyBreakdown) {
      if (month.miles > 0) {
        lines.push(
          month.month.padEnd(15) +
          month.trips.toString().padStart(10) +
          month.miles.toLocaleString().padStart(12) +
          month.deduction.format().padStart(15)
        );
      }
    }
    lines.push('─'.repeat(width));

    lines.push('');
    lines.push('BY PURPOSE');
    lines.push('─'.repeat(width));
    lines.push('PURPOSE'.padEnd(25) + 'TRIPS'.padStart(10) + 'MILES'.padStart(12) + '%'.padStart(10));
    lines.push('─'.repeat(width));
    
    for (const purpose of report.purposeBreakdown) {
      lines.push(
        purpose.purpose.substring(0, 23).padEnd(25) +
        purpose.trips.toString().padStart(10) +
        purpose.miles.toLocaleString().padStart(12) +
        `${purpose.percentage.toFixed(1)}%`.padStart(10)
      );
    }
    lines.push('═'.repeat(width));

    lines.push('');
    lines.push('Note: Keep this report with your tax records. Maintain a contemporaneous log');
    lines.push('of all business trips as required by IRS regulations.');

    return lines.join('\n');
  }

  /**
   * Export entries as CSV
   */
  exportToCSV(year?: number): string {
    const entries = year ? this.getEntriesForYear(year) : this.getAllEntries();
    const rate = this.getMileageRate(year || this.defaultYear);

    const headers = ['Date', 'Start Location', 'End Location', 'Miles', 'Purpose', 'Description', 'Client/Project', 'Deduction'];
    const rows = entries.map(e => [
      e.date.toISOString().split('T')[0],
      `"${e.startLocation}"`,
      `"${e.endLocation}"`,
      e.miles.toString(),
      this.formatPurpose(e.purpose),
      `"${e.description}"`,
      e.clientOrProject ? `"${e.clientOrProject}"` : '',
      (e.miles * rate).toFixed(2),
    ]);

    return [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
  }

  /**
   * Format purpose enum to readable string
   */
  private formatPurpose(purpose: TripPurpose): string {
    return purpose.replace(/_/g, ' ').toLowerCase()
      .replace(/\b\w/g, c => c.toUpperCase());
  }
}
