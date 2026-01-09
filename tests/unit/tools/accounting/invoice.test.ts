/**
 * Invoice Module Unit Tests
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { Money } from '../../../../src/tools/shared/money.js';
import {
  InvoiceManager,
  calculateInvoiceTotals,
  generateInvoiceNumber,
  calculateDueDate,
  isInvoiceOverdue,
  formatInvoiceAsText,
  formatInvoiceAsHtml,
  type Invoice,
  type InvoiceLineItem,
  type InvoiceRecipient,
} from '../../../../src/tools/accounting/invoice.js';

describe('Invoice utilities', () => {
  const sampleFrom: InvoiceRecipient = {
    name: 'Magnolia Cloud LLC',
    company: 'Magnolia Cloud',
    address: {
      street1: '229 Wheeler Ave',
      city: 'Nashville',
      state: 'TN',
      zip: '37211',
      country: 'USA',
    },
    email: 'billing@magnoliacloud.net',
  };

  const sampleTo: InvoiceRecipient = {
    name: 'John Doe',
    company: 'Acme Corp',
    address: {
      street1: '123 Main St',
      city: 'Anytown',
      state: 'CA',
      zip: '90210',
      country: 'USA',
    },
  };

  const sampleLineItems: InvoiceLineItem[] = [
    { description: 'Software Development', quantity: 10, unitPrice: new Money(150, 'USD') },
    { description: 'Cloud Hosting', quantity: 1, unitPrice: new Money(500, 'USD'), taxRate: 9.25 },
  ];

  describe('generateInvoiceNumber', () => {
    it('should generate formatted invoice number', () => {
      const num = generateInvoiceNumber('INV', 2026, 1);
      expect(num).toBe('INV-2026-0001');
    });

    it('should pad sequence with zeros', () => {
      const num = generateInvoiceNumber('INV', 2026, 42);
      expect(num).toBe('INV-2026-0042');
    });

    it('should handle large sequence numbers', () => {
      const num = generateInvoiceNumber('INV', 2026, 9999);
      expect(num).toBe('INV-2026-9999');
    });
  });

  describe('calculateDueDate', () => {
    it('should add days to issue date', () => {
      const issueDate = new Date('2026-01-01');
      const dueDate = calculateDueDate(issueDate, 30);
      expect(dueDate.toISOString().split('T')[0]).toBe('2026-01-31');
    });

    it('should handle month rollover', () => {
      const issueDate = new Date('2026-01-15');
      const dueDate = calculateDueDate(issueDate, 30);
      expect(dueDate.toISOString().split('T')[0]).toBe('2026-02-14');
    });
  });

  describe('calculateInvoiceTotals', () => {
    it('should calculate subtotal correctly', () => {
      const invoice: Invoice = {
        id: 'test-1',
        number: 'INV-2026-0001',
        issueDate: new Date(),
        dueDate: new Date(),
        from: sampleFrom,
        to: sampleTo,
        lineItems: sampleLineItems,
        status: 'draft',
        currency: 'USD',
      };

      const totals = calculateInvoiceTotals(invoice);
      // 10 * 150 = 1500, 1 * 500 = 500, subtotal = 2000
      expect(totals.subtotal.toNumber()).toBe(2000);
    });

    it('should calculate tax correctly', () => {
      const invoice: Invoice = {
        id: 'test-1',
        number: 'INV-2026-0001',
        issueDate: new Date(),
        dueDate: new Date(),
        from: sampleFrom,
        to: sampleTo,
        lineItems: sampleLineItems,
        status: 'draft',
        currency: 'USD',
      };

      const totals = calculateInvoiceTotals(invoice);
      // Only second item has tax: 500 * 9.25% = 46.25
      expect(totals.taxTotal.toNumber()).toBe(46.25);
    });

    it('should calculate total correctly', () => {
      const invoice: Invoice = {
        id: 'test-1',
        number: 'INV-2026-0001',
        issueDate: new Date(),
        dueDate: new Date(),
        from: sampleFrom,
        to: sampleTo,
        lineItems: sampleLineItems,
        status: 'draft',
        currency: 'USD',
      };

      const totals = calculateInvoiceTotals(invoice);
      // 2000 + 46.25 = 2046.25
      expect(totals.total.toNumber()).toBe(2046.25);
    });
  });

  describe('isInvoiceOverdue', () => {
    it('should return false for paid invoices', () => {
      const invoice: Invoice = {
        id: 'test-1',
        number: 'INV-2026-0001',
        issueDate: new Date('2020-01-01'),
        dueDate: new Date('2020-01-31'),
        from: sampleFrom,
        to: sampleTo,
        lineItems: [],
        status: 'paid',
        currency: 'USD',
      };
      expect(isInvoiceOverdue(invoice)).toBe(false);
    });

    it('should return false for cancelled invoices', () => {
      const invoice: Invoice = {
        id: 'test-1',
        number: 'INV-2026-0001',
        issueDate: new Date('2020-01-01'),
        dueDate: new Date('2020-01-31'),
        from: sampleFrom,
        to: sampleTo,
        lineItems: [],
        status: 'cancelled',
        currency: 'USD',
      };
      expect(isInvoiceOverdue(invoice)).toBe(false);
    });

    it('should return true for overdue sent invoices', () => {
      const invoice: Invoice = {
        id: 'test-1',
        number: 'INV-2026-0001',
        issueDate: new Date('2020-01-01'),
        dueDate: new Date('2020-01-31'),
        from: sampleFrom,
        to: sampleTo,
        lineItems: [],
        status: 'sent',
        currency: 'USD',
      };
      expect(isInvoiceOverdue(invoice)).toBe(true);
    });
  });

  describe('formatInvoiceAsText', () => {
    it('should format invoice as text', () => {
      const invoice: Invoice = {
        id: 'test-1',
        number: 'INV-2026-0001',
        issueDate: new Date('2026-01-01'),
        dueDate: new Date('2026-01-31'),
        from: sampleFrom,
        to: sampleTo,
        lineItems: sampleLineItems,
        status: 'draft',
        currency: 'USD',
        notes: 'Thank you for your business!',
      };

      const text = formatInvoiceAsText(invoice);
      expect(text).toContain('INVOICE: INV-2026-0001');
      expect(text).toContain('Magnolia Cloud LLC');
      expect(text).toContain('John Doe');
      expect(text).toContain('Software Development');
    });
  });

  describe('formatInvoiceAsHtml', () => {
    it('should format invoice as HTML', () => {
      const invoice: Invoice = {
        id: 'test-1',
        number: 'INV-2026-0001',
        issueDate: new Date('2026-01-01'),
        dueDate: new Date('2026-01-31'),
        from: sampleFrom,
        to: sampleTo,
        lineItems: sampleLineItems,
        status: 'draft',
        currency: 'USD',
      };

      const html = formatInvoiceAsHtml(invoice);
      expect(html).toContain('<!DOCTYPE html>');
      expect(html).toContain('INV-2026-0001');
      expect(html).toContain('Magnolia Cloud LLC');
      expect(html).toContain('<table class="items">');
    });
  });
});

describe('InvoiceManager', () => {
  let manager: InvoiceManager;

  const sampleFrom: InvoiceRecipient = {
    name: 'Magnolia Cloud LLC',
    address: {
      street1: '229 Wheeler Ave',
      city: 'Nashville',
      state: 'TN',
      zip: '37211',
      country: 'USA',
    },
  };

  const sampleTo: InvoiceRecipient = {
    name: 'Client',
    address: {
      street1: '123 Main St',
      city: 'Anytown',
      state: 'CA',
      zip: '90210',
      country: 'USA',
    },
  };

  beforeEach(() => {
    manager = new InvoiceManager('INV');
  });

  it('should create invoice with auto-generated number', () => {
    const invoice = manager.createInvoice(
      sampleFrom,
      sampleTo,
      [{ description: 'Service', quantity: 1, unitPrice: new Money(100, 'USD') }],
      { issueDate: new Date('2026-01-15') }
    );

    expect(invoice.number).toBe('INV-2026-0001');
    expect(invoice.status).toBe('draft');
  });

  it('should increment sequence for same year', () => {
    const first = manager.createInvoice(sampleFrom, sampleTo, [], { issueDate: new Date('2026-01-01T12:00:00Z') });
    const second = manager.createInvoice(sampleFrom, sampleTo, [], { issueDate: new Date('2026-02-01T12:00:00Z') });

    // Both should be in same year with incrementing sequences
    expect(first.number).toMatch(/^INV-\d{4}-0001$/);
    expect(second.number).toMatch(/^INV-\d{4}-0002$/);
  });

  it('should get invoice by ID', () => {
    const created = manager.createInvoice(sampleFrom, sampleTo, []);
    const retrieved = manager.getInvoice(created.id);
    expect(retrieved).toBeDefined();
    expect(retrieved?.id).toBe(created.id);
  });

  it('should update invoice status', () => {
    const invoice = manager.createInvoice(sampleFrom, sampleTo, []);
    manager.updateStatus(invoice.id, 'sent');
    const updated = manager.getInvoice(invoice.id);
    expect(updated?.status).toBe('sent');
  });

  it('should filter invoices by status', () => {
    manager.createInvoice(sampleFrom, sampleTo, []);
    const sent = manager.createInvoice(sampleFrom, sampleTo, []);
    manager.updateStatus(sent.id, 'sent');

    const drafts = manager.getInvoices({ status: 'draft' });
    const sentInvoices = manager.getInvoices({ status: 'sent' });

    expect(drafts.length).toBe(1);
    expect(sentInvoices.length).toBe(1);
  });

  it('should get overdue invoices', () => {
    const old = manager.createInvoice(sampleFrom, sampleTo, [], {
      issueDate: new Date('2020-01-01'),
      termsDays: 30,
    });
    manager.updateStatus(old.id, 'sent');

    const overdue = manager.getOverdueInvoices();
    expect(overdue.length).toBe(1);
  });

  it('should calculate total outstanding', () => {
    const inv1 = manager.createInvoice(
      sampleFrom,
      sampleTo,
      [{ description: 'A', quantity: 1, unitPrice: new Money(100, 'USD') }]
    );
    const inv2 = manager.createInvoice(
      sampleFrom,
      sampleTo,
      [{ description: 'B', quantity: 1, unitPrice: new Money(200, 'USD') }]
    );
    manager.updateStatus(inv1.id, 'sent');
    manager.updateStatus(inv2.id, 'sent');

    const outstanding = manager.getTotalOutstanding('USD');
    expect(outstanding.toNumber()).toBe(300);
  });
});
