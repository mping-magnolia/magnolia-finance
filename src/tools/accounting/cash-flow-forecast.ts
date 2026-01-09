/**
 * Cash Flow Forecasting Module
 * Projects future cash positions based on expected income and expenses
 */
import { Money } from '../shared/money.js';

/**
 * Cash flow entry types
 */
export enum CashFlowType {
  INFLOW = 'INFLOW',
  OUTFLOW = 'OUTFLOW',
}

/**
 * Recurrence patterns
 */
export enum RecurrencePattern {
  ONCE = 'ONCE',
  WEEKLY = 'WEEKLY',
  BIWEEKLY = 'BIWEEKLY',
  MONTHLY = 'MONTHLY',
  QUARTERLY = 'QUARTERLY',
  ANNUAL = 'ANNUAL',
}

/**
 * Scheduled cash flow item
 */
export interface ScheduledCashFlow {
  id: string;
  name: string;
  type: CashFlowType;
  amount: Money;
  startDate: Date;
  endDate?: Date;
  recurrence: RecurrencePattern;
  category: string;
  probability: number; // 0-100 for uncertain items
  notes?: string;
}

/**
 * Daily cash position
 */
export interface DailyCashPosition {
  date: Date;
  beginningBalance: Money;
  inflows: Money;
  outflows: Money;
  netChange: Money;
  endingBalance: Money;
  inflowDetails: Array<{ name: string; amount: Money }>;
  outflowDetails: Array<{ name: string; amount: Money }>;
}

/**
 * Cash flow forecast summary
 */
export interface CashFlowForecast {
  startDate: Date;
  endDate: Date;
  startingBalance: Money;
  dailyPositions: DailyCashPosition[];
  summary: {
    totalInflows: Money;
    totalOutflows: Money;
    netCashFlow: Money;
    endingBalance: Money;
    lowestBalance: Money;
    lowestBalanceDate: Date;
    highestBalance: Money;
    highestBalanceDate: Date;
    averageDailyBalance: Money;
    daysWithNegativeBalance: number;
  };
  weeklyTotals: Array<{
    weekStart: Date;
    inflows: Money;
    outflows: Money;
    netChange: Money;
    endingBalance: Money;
  }>;
  monthlyTotals: Array<{
    month: string;
    inflows: Money;
    outflows: Money;
    netChange: Money;
    endingBalance: Money;
  }>;
  generatedAt: Date;
}

/**
 * Cash runway analysis
 */
export interface RunwayAnalysis {
  currentBalance: Money;
  monthlyBurnRate: Money;
  monthlyRevenue: Money;
  netMonthlyBurn: Money;
  runwayMonths: number;
  runwayDate: Date | null;
  status: 'healthy' | 'caution' | 'critical';
  recommendations: string[];
}

/**
 * Cash Flow Forecaster
 */
export class CashFlowForecaster {
  private scheduledItems: Map<string, ScheduledCashFlow> = new Map();
  private currency: string;

  constructor(currency: string = 'USD') {
    this.currency = currency;
  }

  /**
   * Add a scheduled cash flow item
   */
  addScheduledItem(
    name: string,
    type: CashFlowType,
    amount: number | Money,
    startDate: Date,
    recurrence: RecurrencePattern,
    options: {
      endDate?: Date;
      category?: string;
      probability?: number;
      notes?: string;
    } = {}
  ): ScheduledCashFlow {
    const item: ScheduledCashFlow = {
      id: `cf-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      name,
      type,
      amount: amount instanceof Money ? amount : new Money(amount, this.currency),
      startDate,
      endDate: options.endDate,
      recurrence,
      category: options.category || 'General',
      probability: options.probability ?? 100,
      notes: options.notes,
    };

    this.scheduledItems.set(item.id, item);
    return item;
  }

  /**
   * Add common recurring expenses
   */
  addCommonRecurringExpenses(expenses: {
    rent?: number;
    utilities?: number;
    insurance?: number;
    subscriptions?: number;
    payroll?: number;
    loanPayments?: number;
  }): void {
    const today = new Date();

    if (expenses.rent) {
      this.addScheduledItem('Rent', CashFlowType.OUTFLOW, expenses.rent, today, RecurrencePattern.MONTHLY, { category: 'Rent' });
    }
    if (expenses.utilities) {
      this.addScheduledItem('Utilities', CashFlowType.OUTFLOW, expenses.utilities, today, RecurrencePattern.MONTHLY, { category: 'Utilities' });
    }
    if (expenses.insurance) {
      this.addScheduledItem('Insurance', CashFlowType.OUTFLOW, expenses.insurance, today, RecurrencePattern.MONTHLY, { category: 'Insurance' });
    }
    if (expenses.subscriptions) {
      this.addScheduledItem('Software Subscriptions', CashFlowType.OUTFLOW, expenses.subscriptions, today, RecurrencePattern.MONTHLY, { category: 'Software' });
    }
    if (expenses.payroll) {
      this.addScheduledItem('Payroll', CashFlowType.OUTFLOW, expenses.payroll, today, RecurrencePattern.BIWEEKLY, { category: 'Payroll' });
    }
    if (expenses.loanPayments) {
      this.addScheduledItem('Loan Payment', CashFlowType.OUTFLOW, expenses.loanPayments, today, RecurrencePattern.MONTHLY, { category: 'Debt' });
    }
  }

  /**
   * Generate cash flow forecast
   */
  generateForecast(
    startingBalance: number | Money,
    startDate: Date,
    endDate: Date
  ): CashFlowForecast {
    const startBalance = startingBalance instanceof Money 
      ? startingBalance 
      : new Money(startingBalance, this.currency);

    const dailyPositions: DailyCashPosition[] = [];
    let currentBalance = startBalance;

    // Generate daily positions
    const currentDate = new Date(startDate);
    while (currentDate <= endDate) {
      const dayItems = this.getItemsForDate(currentDate);
      
      const inflowDetails: Array<{ name: string; amount: Money }> = [];
      const outflowDetails: Array<{ name: string; amount: Money }> = [];
      let totalInflows = Money.zero(this.currency);
      let totalOutflows = Money.zero(this.currency);

      for (const item of dayItems) {
        // Apply probability
        const effectiveAmount = item.amount.percentage(item.probability);
        
        if (item.type === CashFlowType.INFLOW) {
          inflowDetails.push({ name: item.name, amount: effectiveAmount });
          totalInflows = totalInflows.add(effectiveAmount);
        } else {
          outflowDetails.push({ name: item.name, amount: effectiveAmount });
          totalOutflows = totalOutflows.add(effectiveAmount);
        }
      }

      const netChange = totalInflows.subtract(totalOutflows);
      const endingBalance = currentBalance.add(netChange);

      dailyPositions.push({
        date: new Date(currentDate),
        beginningBalance: currentBalance,
        inflows: totalInflows,
        outflows: totalOutflows,
        netChange,
        endingBalance,
        inflowDetails,
        outflowDetails,
      });

      currentBalance = endingBalance;
      currentDate.setDate(currentDate.getDate() + 1);
    }

    // Calculate summary
    const summary = this.calculateSummary(dailyPositions, startBalance);
    
    // Calculate weekly totals
    const weeklyTotals = this.calculateWeeklyTotals(dailyPositions);
    
    // Calculate monthly totals
    const monthlyTotals = this.calculateMonthlyTotals(dailyPositions);

    return {
      startDate,
      endDate,
      startingBalance: startBalance,
      dailyPositions,
      summary,
      weeklyTotals,
      monthlyTotals,
      generatedAt: new Date(),
    };
  }

  /**
   * Analyze cash runway
   */
  analyzeRunway(currentBalance: number | Money, monthsToAnalyze: number = 12): RunwayAnalysis {
    const balance = currentBalance instanceof Money 
      ? currentBalance 
      : new Money(currentBalance, this.currency);

    // Project forward to calculate average monthly burn
    const startDate = new Date();
    const endDate = new Date();
    endDate.setMonth(endDate.getMonth() + monthsToAnalyze);

    const forecast = this.generateForecast(balance, startDate, endDate);
    
    const monthlyBurnRate = forecast.monthlyTotals.length > 0
      ? forecast.monthlyTotals.reduce((sum, m) => sum.add(m.outflows), Money.zero(this.currency))
          .divide(forecast.monthlyTotals.length)
      : Money.zero(this.currency);

    const monthlyRevenue = forecast.monthlyTotals.length > 0
      ? forecast.monthlyTotals.reduce((sum, m) => sum.add(m.inflows), Money.zero(this.currency))
          .divide(forecast.monthlyTotals.length)
      : Money.zero(this.currency);

    const netMonthlyBurn = monthlyBurnRate.subtract(monthlyRevenue);

    // Calculate runway
    let runwayMonths = 0;
    let runwayDate: Date | null = null;

    if (netMonthlyBurn.toNumber() > 0) {
      runwayMonths = balance.toNumber() / netMonthlyBurn.toNumber();
      runwayDate = new Date();
      runwayDate.setMonth(runwayDate.getMonth() + Math.floor(runwayMonths));
    } else {
      runwayMonths = Infinity;
    }

    // Determine status
    let status: 'healthy' | 'caution' | 'critical';
    const recommendations: string[] = [];

    if (runwayMonths === Infinity || runwayMonths > 12) {
      status = 'healthy';
      recommendations.push('Cash position is healthy. Consider growth investments.');
    } else if (runwayMonths > 6) {
      status = 'caution';
      recommendations.push('Monitor cash flow closely.');
      recommendations.push('Consider reducing non-essential expenses.');
      recommendations.push('Accelerate revenue generation efforts.');
    } else {
      status = 'critical';
      recommendations.push('URGENT: Immediate action required.');
      recommendations.push('Cut all non-essential expenses immediately.');
      recommendations.push('Seek additional funding or revenue.');
      recommendations.push('Consider emergency cost reduction measures.');
    }

    return {
      currentBalance: balance,
      monthlyBurnRate,
      monthlyRevenue,
      netMonthlyBurn,
      runwayMonths: runwayMonths === Infinity ? 999 : Math.round(runwayMonths * 10) / 10,
      runwayDate,
      status,
      recommendations,
    };
  }

  /**
   * Get all scheduled items
   */
  getScheduledItems(): ScheduledCashFlow[] {
    return Array.from(this.scheduledItems.values());
  }

  /**
   * Remove a scheduled item
   */
  removeScheduledItem(id: string): boolean {
    return this.scheduledItems.delete(id);
  }

  /**
   * Get items scheduled for a specific date
   */
  private getItemsForDate(date: Date): ScheduledCashFlow[] {
    const items: ScheduledCashFlow[] = [];

    for (const item of this.scheduledItems.values()) {
      if (this.isItemScheduledForDate(item, date)) {
        items.push(item);
      }
    }

    return items;
  }

  /**
   * Check if item is scheduled for a specific date
   */
  private isItemScheduledForDate(item: ScheduledCashFlow, date: Date): boolean {
    // Check if date is within item's active range
    if (date < item.startDate) return false;
    if (item.endDate && date > item.endDate) return false;

    const startDate = item.startDate;
    const daysDiff = Math.floor((date.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24));

    switch (item.recurrence) {
      case RecurrencePattern.ONCE:
        return this.isSameDay(date, startDate);
      case RecurrencePattern.WEEKLY:
        return daysDiff % 7 === 0;
      case RecurrencePattern.BIWEEKLY:
        return daysDiff % 14 === 0;
      case RecurrencePattern.MONTHLY:
        return date.getDate() === startDate.getDate();
      case RecurrencePattern.QUARTERLY:
        return date.getDate() === startDate.getDate() && 
               (date.getMonth() - startDate.getMonth()) % 3 === 0;
      case RecurrencePattern.ANNUAL:
        return date.getDate() === startDate.getDate() && 
               date.getMonth() === startDate.getMonth();
      default:
        return false;
    }
  }

  /**
   * Check if two dates are the same day
   */
  private isSameDay(date1: Date, date2: Date): boolean {
    return date1.getFullYear() === date2.getFullYear() &&
           date1.getMonth() === date2.getMonth() &&
           date1.getDate() === date2.getDate();
  }

  /**
   * Calculate summary statistics
   */
  private calculateSummary(positions: DailyCashPosition[], startBalance: Money) {
    if (positions.length === 0) {
      return {
        totalInflows: Money.zero(this.currency),
        totalOutflows: Money.zero(this.currency),
        netCashFlow: Money.zero(this.currency),
        endingBalance: startBalance,
        lowestBalance: startBalance,
        lowestBalanceDate: new Date(),
        highestBalance: startBalance,
        highestBalanceDate: new Date(),
        averageDailyBalance: startBalance,
        daysWithNegativeBalance: 0,
      };
    }

    let totalInflows = Money.zero(this.currency);
    let totalOutflows = Money.zero(this.currency);
    let lowestBalance = positions[0].endingBalance;
    let lowestBalanceDate = positions[0].date;
    let highestBalance = positions[0].endingBalance;
    let highestBalanceDate = positions[0].date;
    let totalBalance = Money.zero(this.currency);
    let daysWithNegativeBalance = 0;

    for (const pos of positions) {
      totalInflows = totalInflows.add(pos.inflows);
      totalOutflows = totalOutflows.add(pos.outflows);
      totalBalance = totalBalance.add(pos.endingBalance);

      if (pos.endingBalance.toNumber() < lowestBalance.toNumber()) {
        lowestBalance = pos.endingBalance;
        lowestBalanceDate = pos.date;
      }
      if (pos.endingBalance.toNumber() > highestBalance.toNumber()) {
        highestBalance = pos.endingBalance;
        highestBalanceDate = pos.date;
      }
      if (pos.endingBalance.toNumber() < 0) {
        daysWithNegativeBalance++;
      }
    }

    return {
      totalInflows,
      totalOutflows,
      netCashFlow: totalInflows.subtract(totalOutflows),
      endingBalance: positions[positions.length - 1].endingBalance,
      lowestBalance,
      lowestBalanceDate,
      highestBalance,
      highestBalanceDate,
      averageDailyBalance: totalBalance.divide(positions.length),
      daysWithNegativeBalance,
    };
  }

  /**
   * Calculate weekly totals
   */
  private calculateWeeklyTotals(positions: DailyCashPosition[]) {
    const weeks: Array<{
      weekStart: Date;
      inflows: Money;
      outflows: Money;
      netChange: Money;
      endingBalance: Money;
    }> = [];

    let weekStart: Date | null = null;
    let weekInflows = Money.zero(this.currency);
    let weekOutflows = Money.zero(this.currency);
    let lastPosition: DailyCashPosition | null = null;

    for (const pos of positions) {
      const dayOfWeek = pos.date.getDay();

      // Start of new week (Sunday or first day)
      if (dayOfWeek === 0 || weekStart === null) {
        if (weekStart !== null && lastPosition) {
          weeks.push({
            weekStart,
            inflows: weekInflows,
            outflows: weekOutflows,
            netChange: weekInflows.subtract(weekOutflows),
            endingBalance: lastPosition.endingBalance,
          });
        }
        weekStart = new Date(pos.date);
        weekInflows = Money.zero(this.currency);
        weekOutflows = Money.zero(this.currency);
      }

      weekInflows = weekInflows.add(pos.inflows);
      weekOutflows = weekOutflows.add(pos.outflows);
      lastPosition = pos;
    }

    // Add final week
    if (weekStart && lastPosition) {
      weeks.push({
        weekStart,
        inflows: weekInflows,
        outflows: weekOutflows,
        netChange: weekInflows.subtract(weekOutflows),
        endingBalance: lastPosition.endingBalance,
      });
    }

    return weeks;
  }

  /**
   * Calculate monthly totals
   */
  private calculateMonthlyTotals(positions: DailyCashPosition[]) {
    const monthMap = new Map<string, {
      month: string;
      inflows: Money;
      outflows: Money;
      endingBalance: Money;
    }>();

    for (const pos of positions) {
      const monthKey = `${pos.date.getFullYear()}-${String(pos.date.getMonth() + 1).padStart(2, '0')}`;
      const monthName = pos.date.toLocaleString('default', { month: 'long', year: 'numeric' });

      let monthData = monthMap.get(monthKey);
      if (!monthData) {
        monthData = {
          month: monthName,
          inflows: Money.zero(this.currency),
          outflows: Money.zero(this.currency),
          endingBalance: pos.endingBalance,
        };
        monthMap.set(monthKey, monthData);
      }

      monthData.inflows = monthData.inflows.add(pos.inflows);
      monthData.outflows = monthData.outflows.add(pos.outflows);
      monthData.endingBalance = pos.endingBalance;
    }

    return Array.from(monthMap.values()).map(m => ({
      ...m,
      netChange: m.inflows.subtract(m.outflows),
    }));
  }

  /**
   * Format forecast as text report
   */
  formatForecastSummary(forecast: CashFlowForecast): string {
    const lines: string[] = [];
    const width = 70;

    lines.push('═'.repeat(width));
    lines.push('CASH FLOW FORECAST SUMMARY'.padStart((width + 26) / 2));
    lines.push(`${this.formatDate(forecast.startDate)} to ${this.formatDate(forecast.endDate)}`.padStart((width + 25) / 2));
    lines.push('═'.repeat(width));
    lines.push('');

    lines.push('SUMMARY');
    lines.push('─'.repeat(width));
    lines.push('Starting Balance'.padEnd(40) + forecast.startingBalance.format().padStart(30));
    lines.push('Total Inflows'.padEnd(40) + forecast.summary.totalInflows.format().padStart(30));
    lines.push('Total Outflows'.padEnd(40) + `(${forecast.summary.totalOutflows.format()})`.padStart(30));
    lines.push('Net Cash Flow'.padEnd(40) + forecast.summary.netCashFlow.format().padStart(30));
    lines.push('─'.repeat(width));
    lines.push('Ending Balance'.padEnd(40) + forecast.summary.endingBalance.format().padStart(30));
    lines.push('');

    lines.push('KEY METRICS');
    lines.push('─'.repeat(width));
    lines.push(`Lowest Balance: ${forecast.summary.lowestBalance.format()} on ${this.formatDate(forecast.summary.lowestBalanceDate)}`);
    lines.push(`Highest Balance: ${forecast.summary.highestBalance.format()} on ${this.formatDate(forecast.summary.highestBalanceDate)}`);
    lines.push(`Average Daily Balance: ${forecast.summary.averageDailyBalance.format()}`);
    if (forecast.summary.daysWithNegativeBalance > 0) {
      lines.push(`⚠️  Days with Negative Balance: ${forecast.summary.daysWithNegativeBalance}`);
    }
    lines.push('');

    lines.push('MONTHLY BREAKDOWN');
    lines.push('─'.repeat(width));
    lines.push('MONTH'.padEnd(20) + 'INFLOWS'.padStart(15) + 'OUTFLOWS'.padStart(15) + 'ENDING BAL'.padStart(18));
    lines.push('─'.repeat(width));
    for (const month of forecast.monthlyTotals) {
      lines.push(
        month.month.substring(0, 18).padEnd(20) +
        month.inflows.format().padStart(15) +
        month.outflows.format().padStart(15) +
        month.endingBalance.format().padStart(18)
      );
    }
    lines.push('═'.repeat(width));

    return lines.join('\n');
  }

  private formatDate(date: Date): string {
    return date.toISOString().split('T')[0];
  }
}
