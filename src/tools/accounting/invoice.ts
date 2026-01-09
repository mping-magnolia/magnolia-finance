/**
 * Invoice generation utilities
 * Creates professional invoices in various formats
 */
import { Money } from '../shared/money.js';

/**
 * Invoice line item
 */
export interface InvoiceLineItem {
  description: string;
  quantity: number;
  unitPrice: Money;
  taxRate?: number;  // Percentage, e.g., 9.25 for 9.25%
}

/**
 * Invoice recipient details
 */
export interface InvoiceRecipient {
  name: string;
  company?: string;
  address: {
    street1: string;
    street2?: string;
    city: string;
    state: string;
    zip: string;
    country: string;
  };
  email?: string;
  phone?: string;
}

/**
 * Complete invoice
 */
export interface Invoice {
  id: string;
  number: string;  // e.g., "INV-2026-001"
  issueDate: Date;
  dueDate: Date;
  from: InvoiceRecipient;
  to: InvoiceRecipient;
  lineItems: InvoiceLineItem[];
  notes?: string;
  terms?: string;
  taxId?: string;
  status: 'draft' | 'sent' | 'paid' | 'overdue' | 'cancelled';
  currency: string;
}

/**
 * Invoice calculation results
 */
export interface InvoiceTotals {
  subtotal: Money;
  taxTotal: Money;
  total: Money;
  lineItemTotals: {
    item: InvoiceLineItem;
    amount: Money;
    tax: Money;
    total: Money;
  }[];
}

/**
 * Calculate line item totals and invoice totals
 */
export function calculateInvoiceTotals(invoice: Invoice): InvoiceTotals {
  const lineItemTotals = invoice.lineItems.map(item => {
    const amount = item.unitPrice.multiply(item.quantity);
    const tax = item.taxRate ? amount.percentage(item.taxRate) : Money.zero(invoice.currency);
    const total = amount.add(tax);
    return { item, amount, tax, total };
  });

  const subtotal = lineItemTotals.reduce(
    (sum, lit) => sum.add(lit.amount),
    Money.zero(invoice.currency)
  );

  const taxTotal = lineItemTotals.reduce(
    (sum, lit) => sum.add(lit.tax),
    Money.zero(invoice.currency)
  );

  const total = subtotal.add(taxTotal);

  return { subtotal, taxTotal, total, lineItemTotals };
}

/**
 * Generate invoice number based on date and sequence
 */
export function generateInvoiceNumber(prefix: string, year: number, sequence: number): string {
  const paddedSequence = String(sequence).padStart(4, '0');
  return `${prefix}-${year}-${paddedSequence}`;
}

/**
 * Calculate payment due date based on terms
 */
export function calculateDueDate(issueDate: Date, termsDays: number): Date {
  const dueDate = new Date(issueDate);
  dueDate.setDate(dueDate.getDate() + termsDays);
  return dueDate;
}

/**
 * Check if invoice is overdue
 */
export function isInvoiceOverdue(invoice: Invoice): boolean {
  if (invoice.status === 'paid' || invoice.status === 'cancelled') return false;
  return new Date() > invoice.dueDate;
}

/**
 * Format invoice as text (for email or simple display)
 */
export function formatInvoiceAsText(invoice: Invoice): string {
  const totals = calculateInvoiceTotals(invoice);
  const lines: string[] = [];

  lines.push('═'.repeat(60));
  lines.push(`INVOICE: ${invoice.number}`);
  lines.push('═'.repeat(60));
  lines.push('');
  lines.push(`From: ${invoice.from.name}`);
  if (invoice.from.company) lines.push(`      ${invoice.from.company}`);
  lines.push(`      ${invoice.from.address.street1}`);
  if (invoice.from.address.street2) lines.push(`      ${invoice.from.address.street2}`);
  lines.push(`      ${invoice.from.address.city}, ${invoice.from.address.state} ${invoice.from.address.zip}`);
  lines.push('');
  lines.push(`To: ${invoice.to.name}`);
  if (invoice.to.company) lines.push(`    ${invoice.to.company}`);
  lines.push(`    ${invoice.to.address.street1}`);
  if (invoice.to.address.street2) lines.push(`    ${invoice.to.address.street2}`);
  lines.push(`    ${invoice.to.address.city}, ${invoice.to.address.state} ${invoice.to.address.zip}`);
  lines.push('');
  lines.push(`Issue Date: ${invoice.issueDate.toLocaleDateString()}`);
  lines.push(`Due Date:   ${invoice.dueDate.toLocaleDateString()}`);
  lines.push('');
  lines.push('─'.repeat(60));
  lines.push('DESCRIPTION                      QTY    PRICE      AMOUNT');
  lines.push('─'.repeat(60));

  for (const lit of totals.lineItemTotals) {
    const desc = lit.item.description.substring(0, 30).padEnd(30);
    const qty = String(lit.item.quantity).padStart(5);
    const price = lit.item.unitPrice.format().padStart(10);
    const amount = lit.amount.format().padStart(12);
    lines.push(`${desc} ${qty} ${price} ${amount}`);
  }

  lines.push('─'.repeat(60));
  lines.push(`${'Subtotal:'.padStart(48)} ${totals.subtotal.format().padStart(12)}`);
  lines.push(`${'Tax:'.padStart(48)} ${totals.taxTotal.format().padStart(12)}`);
  lines.push('═'.repeat(60));
  lines.push(`${'TOTAL DUE:'.padStart(48)} ${totals.total.format().padStart(12)}`);
  lines.push('═'.repeat(60));

  if (invoice.notes) {
    lines.push('');
    lines.push('Notes:');
    lines.push(invoice.notes);
  }

  if (invoice.terms) {
    lines.push('');
    lines.push('Terms:');
    lines.push(invoice.terms);
  }

  return lines.join('\n');
}

/**
 * Format invoice as HTML
 */
export function formatInvoiceAsHtml(invoice: Invoice): string {
  const totals = calculateInvoiceTotals(invoice);

  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>Invoice ${invoice.number}</title>
  <style>
    body { font-family: Arial, sans-serif; margin: 40px; color: #333; }
    .header { display: flex; justify-content: space-between; margin-bottom: 40px; }
    .invoice-title { font-size: 32px; color: #1e3a8a; font-weight: bold; }
    .invoice-number { font-size: 14px; color: #666; }
    .addresses { display: flex; justify-content: space-between; margin-bottom: 30px; }
    .address-block { width: 45%; }
    .address-label { font-weight: bold; color: #1e3a8a; margin-bottom: 5px; }
    .dates { margin-bottom: 30px; }
    .dates table { border-collapse: collapse; }
    .dates td { padding: 5px 20px 5px 0; }
    .dates td:first-child { font-weight: bold; }
    table.items { width: 100%; border-collapse: collapse; margin-bottom: 20px; }
    table.items th { background: #1e3a8a; color: white; padding: 12px; text-align: left; }
    table.items td { padding: 12px; border-bottom: 1px solid #ddd; }
    table.items tr:nth-child(even) { background: #f9f9f9; }
    .totals { float: right; width: 300px; }
    .totals table { width: 100%; }
    .totals td { padding: 8px; }
    .totals tr:last-child { font-weight: bold; font-size: 18px; background: #1e3a8a; color: white; }
    .totals td:last-child { text-align: right; }
    .notes { clear: both; margin-top: 40px; padding-top: 20px; border-top: 1px solid #ddd; }
    .footer { margin-top: 40px; text-align: center; color: #666; font-size: 12px; }
  </style>
</head>
<body>
  <div class="header">
    <div>
      <div class="invoice-title">INVOICE</div>
      <div class="invoice-number">${invoice.number}</div>
    </div>
    <div style="text-align: right;">
      <strong>${invoice.from.name}</strong><br>
      ${invoice.from.company ? invoice.from.company + '<br>' : ''}
      ${invoice.from.address.street1}<br>
      ${invoice.from.address.street2 ? invoice.from.address.street2 + '<br>' : ''}
      ${invoice.from.address.city}, ${invoice.from.address.state} ${invoice.from.address.zip}
      ${invoice.from.email ? '<br>' + invoice.from.email : ''}
    </div>
  </div>

  <div class="addresses">
    <div class="address-block">
      <div class="address-label">Bill To:</div>
      <strong>${invoice.to.name}</strong><br>
      ${invoice.to.company ? invoice.to.company + '<br>' : ''}
      ${invoice.to.address.street1}<br>
      ${invoice.to.address.street2 ? invoice.to.address.street2 + '<br>' : ''}
      ${invoice.to.address.city}, ${invoice.to.address.state} ${invoice.to.address.zip}
    </div>
    <div class="address-block">
      <div class="dates">
        <table>
          <tr><td>Invoice Date:</td><td>${invoice.issueDate.toLocaleDateString()}</td></tr>
          <tr><td>Due Date:</td><td>${invoice.dueDate.toLocaleDateString()}</td></tr>
          ${invoice.taxId ? `<tr><td>Tax ID:</td><td>${invoice.taxId}</td></tr>` : ''}
        </table>
      </div>
    </div>
  </div>

  <table class="items">
    <thead>
      <tr>
        <th>Description</th>
        <th style="text-align: center;">Qty</th>
        <th style="text-align: right;">Unit Price</th>
        <th style="text-align: right;">Amount</th>
      </tr>
    </thead>
    <tbody>
      ${totals.lineItemTotals.map(lit => `
        <tr>
          <td>${lit.item.description}</td>
          <td style="text-align: center;">${lit.item.quantity}</td>
          <td style="text-align: right;">${lit.item.unitPrice.format()}</td>
          <td style="text-align: right;">${lit.amount.format()}</td>
        </tr>
      `).join('')}
    </tbody>
  </table>

  <div class="totals">
    <table>
      <tr><td>Subtotal:</td><td>${totals.subtotal.format()}</td></tr>
      <tr><td>Tax:</td><td>${totals.taxTotal.format()}</td></tr>
      <tr><td>Total Due:</td><td>${totals.total.format()}</td></tr>
    </table>
  </div>

  ${invoice.notes || invoice.terms ? `
    <div class="notes">
      ${invoice.notes ? `<p><strong>Notes:</strong> ${invoice.notes}</p>` : ''}
      ${invoice.terms ? `<p><strong>Terms:</strong> ${invoice.terms}</p>` : ''}
    </div>
  ` : ''}

  <div class="footer">
    Thank you for your business!
  </div>
</body>
</html>`;
}

/**
 * Invoice manager for tracking multiple invoices
 */
export class InvoiceManager {
  private invoices: Map<string, Invoice> = new Map();
  private sequenceByYear: Map<number, number> = new Map();
  private prefix: string;

  constructor(prefix: string = 'INV') {
    this.prefix = prefix;
  }

  /**
   * Create a new invoice
   */
  createInvoice(
    from: InvoiceRecipient,
    to: InvoiceRecipient,
    lineItems: InvoiceLineItem[],
    options: {
      issueDate?: Date;
      termsDays?: number;
      notes?: string;
      terms?: string;
      taxId?: string;
      currency?: string;
    } = {}
  ): Invoice {
    const issueDate = options.issueDate || new Date();
    const year = issueDate.getFullYear();
    const sequence = (this.sequenceByYear.get(year) || 0) + 1;
    this.sequenceByYear.set(year, sequence);

    const invoice: Invoice = {
      id: `inv-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      number: generateInvoiceNumber(this.prefix, year, sequence),
      issueDate,
      dueDate: calculateDueDate(issueDate, options.termsDays || 30),
      from,
      to,
      lineItems,
      notes: options.notes,
      terms: options.terms || 'Net 30',
      taxId: options.taxId,
      status: 'draft',
      currency: options.currency || 'USD',
    };

    this.invoices.set(invoice.id, invoice);
    return invoice;
  }

  /**
   * Get invoice by ID
   */
  getInvoice(id: string): Invoice | undefined {
    return this.invoices.get(id);
  }

  /**
   * Get all invoices with optional filters
   */
  getInvoices(filters?: {
    status?: Invoice['status'];
    fromDate?: Date;
    toDate?: Date;
  }): Invoice[] {
    let result = Array.from(this.invoices.values());

    if (filters?.status) {
      result = result.filter(i => i.status === filters.status);
    }
    if (filters?.fromDate) {
      result = result.filter(i => i.issueDate >= filters.fromDate!);
    }
    if (filters?.toDate) {
      result = result.filter(i => i.issueDate <= filters.toDate!);
    }

    return result.sort((a, b) => b.issueDate.getTime() - a.issueDate.getTime());
  }

  /**
   * Update invoice status
   */
  updateStatus(id: string, status: Invoice['status']): void {
    const invoice = this.invoices.get(id);
    if (!invoice) throw new Error(`Invoice ${id} not found`);
    invoice.status = status;
  }

  /**
   * Get overdue invoices
   */
  getOverdueInvoices(): Invoice[] {
    return this.getInvoices().filter(i => isInvoiceOverdue(i));
  }

  /**
   * Get total outstanding amount
   */
  getTotalOutstanding(currency: string = 'USD'): Money {
    return this.getInvoices({ status: 'sent' })
      .concat(this.getOverdueInvoices())
      .filter(i => i.currency === currency)
      .reduce((sum, inv) => {
        const totals = calculateInvoiceTotals(inv);
        return sum.add(totals.total);
      }, Money.zero(currency));
  }
}
