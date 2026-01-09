/**
 * Money Class - Precision Financial Calculations
 * 
 * Wraps Decimal.js to provide accurate money handling without
 * floating-point precision errors.
 * 
 * @module tools/shared/money
 */

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const DecimalJS = require('decimal.js') as any;
const Decimal = DecimalJS.default ?? DecimalJS;

// Configure Decimal.js for financial calculations
Decimal.set({
  precision: 20,
  rounding: Decimal.ROUND_HALF_UP,
});

export type Currency = 'USD' | 'EUR' | 'GBP' | 'CAD' | 'JPY' | string;

export interface MoneyJSON {
  amount: string;
  currency: Currency;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type DecimalInstance = any;

/**
 * Immutable Money class for precise financial calculations.
 * All arithmetic operations return new Money instances.
 */
export class Money {
  private readonly _amount: DecimalInstance;
  private readonly _currency: Currency;

  constructor(amount: number | string | DecimalInstance, currency: Currency = 'USD') {
    this._amount = new Decimal(amount);
    this._currency = currency;
  }

  // Getters
  get amount(): DecimalInstance {
    return this._amount;
  }

  get currency(): Currency {
    return this._currency;
  }

  get cents(): number {
    return this._amount.times(100).toNumber();
  }

  // Static factory methods
  static fromCents(cents: number, currency: Currency = 'USD'): Money {
    return new Money(new Decimal(cents).dividedBy(100), currency);
  }

  static zero(currency: Currency = 'USD'): Money {
    return new Money(0, currency);
  }

  static fromJSON(json: MoneyJSON): Money {
    return new Money(json.amount, json.currency);
  }

  // Arithmetic operations (return new Money instances)
  add(other: Money): Money {
    this.assertSameCurrency(other);
    return new Money(this._amount.plus(other._amount), this._currency);
  }

  subtract(other: Money): Money {
    this.assertSameCurrency(other);
    return new Money(this._amount.minus(other._amount), this._currency);
  }

  multiply(factor: number | DecimalInstance): Money {
    return new Money(this._amount.times(factor), this._currency);
  }

  divide(divisor: number | DecimalInstance): Money {
    if (new Decimal(divisor).isZero()) {
      throw new Error('Cannot divide by zero');
    }
    return new Money(this._amount.dividedBy(divisor), this._currency);
  }

  percentage(percent: number): Money {
    return this.multiply(new Decimal(percent).dividedBy(100).toNumber());
  }

  negate(): Money {
    return new Money(this._amount.negated(), this._currency);
  }

  abs(): Money {
    return new Money(this._amount.abs(), this._currency);
  }

  // Comparison operations
  equals(other: Money): boolean {
    return this._currency === other._currency && this._amount.equals(other._amount);
  }

  greaterThan(other: Money): boolean {
    this.assertSameCurrency(other);
    return this._amount.greaterThan(other._amount);
  }

  lessThan(other: Money): boolean {
    this.assertSameCurrency(other);
    return this._amount.lessThan(other._amount);
  }

  greaterThanOrEqual(other: Money): boolean {
    this.assertSameCurrency(other);
    return this._amount.greaterThanOrEqualTo(other._amount);
  }

  lessThanOrEqual(other: Money): boolean {
    this.assertSameCurrency(other);
    return this._amount.lessThanOrEqualTo(other._amount);
  }

  isZero(): boolean {
    return this._amount.isZero();
  }

  isPositive(): boolean {
    return this._amount.isPositive() && !this._amount.isZero();
  }

  isNegative(): boolean {
    return this._amount.isNegative();
  }

  // Formatting
  format(options?: Intl.NumberFormatOptions): string {
    const currencyToLocale: Record<Currency, string> = {
      USD: 'en-US',
      EUR: 'de-DE',
      GBP: 'en-GB',
      CAD: 'en-CA',
      JPY: 'ja-JP',
    };

    const locale = currencyToLocale[this._currency] || 'en-US';
    
    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency: this._currency,
      ...options,
    }).format(this._amount.toNumber());
  }

  toFixed(decimalPlaces: number = 2): string {
    return this._amount.toFixed(decimalPlaces);
  }

  toNumber(): number {
    return this._amount.toNumber();
  }

  toString(): string {
    return `${this._currency} ${this.toFixed(2)}`;
  }

  toJSON(): MoneyJSON {
    return {
      amount: this._amount.toString(),
      currency: this._currency,
    };
  }

  // Allocation (splits money across multiple parts)
  allocate(ratios: number[]): Money[] {
    const total = ratios.reduce((sum, r) => sum + r, 0);
    if (total === 0) {
      throw new Error('Ratios must sum to a non-zero value');
    }

    const results: Money[] = [];
    let remainder = this._amount;

    for (let i = 0; i < ratios.length; i++) {
      const share = this._amount.times(ratios[i]).dividedBy(total).floor();
      results.push(new Money(share, this._currency));
      remainder = remainder.minus(share);
    }

    // Distribute remainder cents to first allocations
    let remainderCents = remainder.times(100).toNumber();
    for (let i = 0; remainderCents > 0 && i < results.length; i++) {
      results[i] = results[i].add(Money.fromCents(1, this._currency));
      remainderCents--;
    }

    return results;
  }

  // Private helpers
  private assertSameCurrency(other: Money): void {
    if (this._currency !== other._currency) {
      throw new Error(
        `Currency mismatch: cannot operate on ${this._currency} and ${other._currency}`
      );
    }
  }
}

/**
 * Sum an array of Money values
 */
export function sumMoney(amounts: Money[], currency: Currency = 'USD'): Money {
  if (amounts.length === 0) {
    return Money.zero(currency);
  }
  return amounts.reduce((sum, m) => sum.add(m), Money.zero(amounts[0].currency));
}

/**
 * Calculate average of Money values
 */
export function averageMoney(amounts: Money[]): Money {
  if (amounts.length === 0) {
    throw new Error('Cannot calculate average of empty array');
  }
  return sumMoney(amounts).divide(amounts.length);
}

/**
 * Find min/max Money values
 */
export function minMoney(amounts: Money[]): Money {
  if (amounts.length === 0) {
    throw new Error('Cannot find min of empty array');
  }
  return amounts.reduce((min, m) => (m.lessThan(min) ? m : min));
}

export function maxMoney(amounts: Money[]): Money {
  if (amounts.length === 0) {
    throw new Error('Cannot find max of empty array');
  }
  return amounts.reduce((max, m) => (m.greaterThan(max) ? m : max));
}

export default Money;
