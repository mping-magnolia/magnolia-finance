/**
 * Expense Module Unit Tests
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { Money } from '../../../../src/tools/shared/money.js';
import {
  ExpenseTracker,
  ExpenseCategory,
  TaxDeductibility,
  PaymentMethod,
  getExpenseCategoryConfig,
  EXPENSE_CATEGORY_CONFIGS,
} from '../../../../src/tools/accounting/expense.js';

describe('ExpenseCategory configs', () => {
  it('should have config for all categories', () => {
    const categories = Object.values(ExpenseCategory);
    for (const cat of categories) {
      const config = getExpenseCategoryConfig(cat);
      expect(config).toBeDefined();
      expect(config?.category).toBe(cat);
    }
  });

  it('should have Schedule C lines for common expenses', () => {
    const advertising = getExpenseCategoryConfig(ExpenseCategory.ADVERTISING);
    expect(advertising?.scheduleC_Line).toBe('8');

    const rent = getExpenseCategoryConfig(ExpenseCategory.RENT);
    expect(rent?.scheduleC_Line).toBe('20');
  });

  it('should have correct deductibility for meals', () => {
    const meals = getExpenseCategoryConfig(ExpenseCategory.MEALS_ENTERTAINMENT);
    expect(meals?.defaultTaxDeductibility).toBe(TaxDeductibility.PARTIALLY_DEDUCTIBLE);
    expect(meals?.defaultDeductiblePercentage).toBe(50);
  });

  it('should mark equipment as depreciable', () => {
    const equipment = getExpenseCategoryConfig(ExpenseCategory.EQUIPMENT);
    expect(equipment?.defaultTaxDeductibility).toBe(TaxDeductibility.DEPRECIABLE);
  });
});

describe('ExpenseTracker', () => {
  let tracker: ExpenseTracker;

  beforeEach(() => {
    tracker = new ExpenseTracker('USD');
  });

  describe('addExpense', () => {
    it('should add expense with default values', () => {
      const expense = tracker.addExpense(
        new Date('2026-01-15'),
        100,
        ExpenseCategory.OFFICE_SUPPLIES,
        'Printer paper',
        'Staples'
      );

      expect(expense.id).toBeDefined();
      expect(expense.amount.toNumber()).toBe(100);
      expect(expense.category).toBe(ExpenseCategory.OFFICE_SUPPLIES);
      expect(expense.taxDeductibility).toBe(TaxDeductibility.FULLY_DEDUCTIBLE);
      expect(expense.deductiblePercentage).toBe(100);
    });

    it('should accept Money object', () => {
      const expense = tracker.addExpense(
        new Date(),
        new Money(50.75, 'USD'),
        ExpenseCategory.SOFTWARE_SUBSCRIPTIONS,
        'GitHub subscription',
        'GitHub'
      );

      expect(expense.amount.toNumber()).toBe(50.75);
    });

    it('should apply category defaults', () => {
      const expense = tracker.addExpense(
        new Date(),
        75,
        ExpenseCategory.MEALS_ENTERTAINMENT,
        'Client lunch',
        'Restaurant'
      );

      expect(expense.taxDeductibility).toBe(TaxDeductibility.PARTIALLY_DEDUCTIBLE);
      expect(expense.deductiblePercentage).toBe(50);
    });

    it('should allow custom options', () => {
      const expense = tracker.addExpense(
        new Date(),
        500,
        ExpenseCategory.TRAVEL,
        'Flight to conference',
        'Delta Airlines',
        {
          paymentMethod: PaymentMethod.CREDIT_CARD,
          tags: ['conference', 'tech'],
          isReimbursable: true,
          notes: 'Annual tech conference',
        }
      );

      expect(expense.paymentMethod).toBe(PaymentMethod.CREDIT_CARD);
      expect(expense.tags).toContain('conference');
      expect(expense.isReimbursable).toBe(true);
    });
  });

  describe('getExpense', () => {
    it('should retrieve expense by ID', () => {
      const created = tracker.addExpense(
        new Date(),
        100,
        ExpenseCategory.OFFICE_SUPPLIES,
        'Test',
        'Vendor'
      );

      const retrieved = tracker.getExpense(created.id);
      expect(retrieved).toBeDefined();
      expect(retrieved?.id).toBe(created.id);
    });

    it('should return undefined for non-existent ID', () => {
      const result = tracker.getExpense('non-existent');
      expect(result).toBeUndefined();
    });
  });

  describe('updateExpense', () => {
    it('should update expense fields', () => {
      const expense = tracker.addExpense(
        new Date(),
        100,
        ExpenseCategory.OFFICE_SUPPLIES,
        'Original',
        'Vendor'
      );

      const updated = tracker.updateExpense(expense.id, {
        description: 'Updated description',
        amount: new Money(150, 'USD'),
      });

      expect(updated.description).toBe('Updated description');
      expect(updated.amount.toNumber()).toBe(150);
      expect(updated.updatedAt.getTime()).toBeGreaterThanOrEqual(expense.createdAt.getTime());
    });

    it('should throw for non-existent expense', () => {
      expect(() => tracker.updateExpense('non-existent', {})).toThrow('Expense non-existent not found');
    });
  });

  describe('deleteExpense', () => {
    it('should delete expense', () => {
      const expense = tracker.addExpense(new Date(), 100, ExpenseCategory.OTHER, 'Test', 'V');
      expect(tracker.deleteExpense(expense.id)).toBe(true);
      expect(tracker.getExpense(expense.id)).toBeUndefined();
    });

    it('should return false for non-existent expense', () => {
      expect(tracker.deleteExpense('non-existent')).toBe(false);
    });
  });

  describe('getExpenses with filters', () => {
    beforeEach(() => {
      tracker.addExpense(new Date('2026-01-05'), 100, ExpenseCategory.OFFICE_SUPPLIES, 'E1', 'Amazon');
      tracker.addExpense(new Date('2026-01-15'), 200, ExpenseCategory.SOFTWARE_SUBSCRIPTIONS, 'E2', 'Microsoft');
      tracker.addExpense(new Date('2026-02-01'), 300, ExpenseCategory.OFFICE_SUPPLIES, 'E3', 'Staples');
    });

    it('should filter by category', () => {
      const supplies = tracker.getExpenses({ category: ExpenseCategory.OFFICE_SUPPLIES });
      expect(supplies.length).toBe(2);
    });

    it('should filter by date range', () => {
      const january = tracker.getExpenses({
        fromDate: new Date('2026-01-01'),
        toDate: new Date('2026-01-31'),
      });
      expect(january.length).toBe(2);
    });

    it('should filter by vendor', () => {
      const amazon = tracker.getExpenses({ vendor: 'amazon' });
      expect(amazon.length).toBe(1);
    });

    it('should filter by amount range', () => {
      const large = tracker.getExpenses({ minAmount: 200 });
      expect(large.length).toBe(2);
    });
  });

  describe('getSummaryByCategory', () => {
    beforeEach(() => {
      tracker.addExpense(new Date('2026-01-10'), 100, ExpenseCategory.OFFICE_SUPPLIES, 'E1', 'V1');
      tracker.addExpense(new Date('2026-01-15'), 50, ExpenseCategory.OFFICE_SUPPLIES, 'E2', 'V2');
      tracker.addExpense(new Date('2026-01-20'), 200, ExpenseCategory.SOFTWARE_SUBSCRIPTIONS, 'E3', 'V3');
      tracker.addExpense(new Date('2026-01-25'), 100, ExpenseCategory.MEALS_ENTERTAINMENT, 'E4', 'V4');
    });

    it('should group by category', () => {
      const summary = tracker.getSummaryByCategory(
        new Date('2026-01-01'),
        new Date('2026-01-31')
      );

      expect(summary.length).toBe(3);
    });

    it('should calculate totals correctly', () => {
      const summary = tracker.getSummaryByCategory(
        new Date('2026-01-01'),
        new Date('2026-01-31')
      );

      const supplies = summary.find(s => s.category === ExpenseCategory.OFFICE_SUPPLIES);
      expect(supplies?.totalAmount.toNumber()).toBe(150);
      expect(supplies?.count).toBe(2);
    });

    it('should calculate deductible amounts', () => {
      const summary = tracker.getSummaryByCategory(
        new Date('2026-01-01'),
        new Date('2026-01-31')
      );

      const meals = summary.find(s => s.category === ExpenseCategory.MEALS_ENTERTAINMENT);
      expect(meals?.totalAmount.toNumber()).toBe(100);
      expect(meals?.deductibleAmount.toNumber()).toBe(50); // 50% deductible
    });
  });

  describe('getTotal', () => {
    it('should calculate total expenses', () => {
      tracker.addExpense(new Date('2026-01-10'), 100, ExpenseCategory.OTHER, 'E1', 'V');
      tracker.addExpense(new Date('2026-01-15'), 200, ExpenseCategory.OTHER, 'E2', 'V');
      tracker.addExpense(new Date('2026-01-20'), 300, ExpenseCategory.OTHER, 'E3', 'V');

      const total = tracker.getTotal();
      expect(total.toNumber()).toBe(600);
    });

    it('should respect date filters', () => {
      tracker.addExpense(new Date('2026-01-10'), 100, ExpenseCategory.OTHER, 'E1', 'V');
      tracker.addExpense(new Date('2026-02-10'), 200, ExpenseCategory.OTHER, 'E2', 'V');

      const januaryTotal = tracker.getTotal(new Date('2026-01-01'), new Date('2026-01-31'));
      expect(januaryTotal.toNumber()).toBe(100);
    });
  });

  describe('getTotalDeductible', () => {
    it('should calculate total deductible amount', () => {
      tracker.addExpense(new Date('2026-01-10'), 100, ExpenseCategory.OFFICE_SUPPLIES, 'E1', 'V'); // 100% deductible
      tracker.addExpense(new Date('2026-01-15'), 100, ExpenseCategory.MEALS_ENTERTAINMENT, 'E2', 'V'); // 50% deductible

      const deductible = tracker.getTotalDeductible();
      expect(deductible.toNumber()).toBe(150); // 100 + 50
    });
  });

  describe('getExpensesMissingReceipts', () => {
    it('should find expenses without receipts', () => {
      tracker.addExpense(new Date(), 100, ExpenseCategory.OFFICE_SUPPLIES, 'No receipt', 'V');
      tracker.addExpense(new Date(), 200, ExpenseCategory.TRAVEL, 'Has receipt', 'V', {
        receiptPath: '/receipts/travel.pdf',
      });

      const missing = tracker.getExpensesMissingReceipts();
      expect(missing.length).toBe(1);
      expect(missing[0].description).toBe('No receipt');
    });
  });

  describe('exportForTaxReporting', () => {
    beforeEach(() => {
      tracker.addExpense(new Date('2026-01-10'), 500, ExpenseCategory.ADVERTISING, 'Ads', 'Google');
      tracker.addExpense(new Date('2026-03-15'), 200, ExpenseCategory.RENT, 'Office rent', 'Landlord');
      tracker.addExpense(new Date('2026-06-20'), 100, ExpenseCategory.MEALS_ENTERTAINMENT, 'Lunch', 'Restaurant');
    });

    it('should group by Schedule C line', () => {
      const report = tracker.exportForTaxReporting(2026);

      expect(report.byScheduleCLine.has('8')).toBe(true); // Advertising
      expect(report.byScheduleCLine.has('20')).toBe(true); // Rent
    });

    it('should include all expenses for year', () => {
      const report = tracker.exportForTaxReporting(2026);
      expect(report.expenses.length).toBe(3);
    });

    it('should calculate total deductible', () => {
      const report = tracker.exportForTaxReporting(2026);
      // 500 + 200 + 50 (50% of 100) = 750
      expect(report.totalDeductible.toNumber()).toBe(750);
    });
  });
});
