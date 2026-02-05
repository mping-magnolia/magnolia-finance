import { Router, Request, Response } from 'express';
import { invoiceService } from '../../tools/invoicing/services/invoice.service';
import { paymentService } from '../../tools/invoicing/services/payment.service';
import { creditMemoService } from '../../tools/invoicing/services/credit-memo.service';
import { recurringInvoiceService } from '../../tools/invoicing/services/recurring-invoice.service';

const router = Router();

router.get('/invoices', async (req: Request, res: Response) => {
    try {
        const { customerId, status, startDate, endDate } = req.query;
        if (!customerId) {
            res.status(400).json({ success: false, error: 'Customer ID is required' });
            return;
        }
        const invoices = invoiceService.getInvoicesByCustomer(customerId as string, {
            status: status as any,
            startDate: startDate ? new Date(startDate as string) : undefined,
            endDate: endDate ? new Date(endDate as string) : undefined
        });
        res.json({ success: true, data: invoices });
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

router.post('/invoices', async (req: Request, res: Response) => {
    try {
        const result = await invoiceService.createInvoice(req.body);
        if (result.success) {
            res.status(201).json(result);
        } else {
            res.status(400).json(result);
        }
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

router.get('/invoices/:id', async (req: Request, res: Response) => {
    try {
        const invoice = invoiceService.getInvoiceById(req.params.id);
        if (invoice) {
            res.json({ success: true, data: invoice });
        } else {
            res.status(404).json({ success: false, error: 'Invoice not found' });
        }
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

router.put('/invoices/:id', async (req: Request, res: Response) => {
    try {
        const result = await invoiceService.updateInvoice(req.params.id, req.body);
        if (result.success) {
            res.json(result);
        } else {
            res.status(400).json(result);
        }
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

router.post('/invoices/:id/send', async (req: Request, res: Response) => {
    try {
        const result = await invoiceService.sendInvoice(req.params.id);
        if (result.success) {
            res.json(result);
        } else {
            res.status(400).json(result);
        }
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

router.post('/invoices/:id/paid', async (req: Request, res: Response) => {
    try {
        const { amount } = req.body;
        if (!amount) {
            res.status(400).json({ success: false, error: 'Amount is required' });
            return;
        }
        const result = await invoiceService.markAsPaid(req.params.id, amount);
        if (result.success) {
            res.json(result);
        } else {
            res.status(400).json(result);
        }
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

router.post('/invoices/:id/cancel', async (req: Request, res: Response) => {
    try {
        const result = await invoiceService.cancelInvoice(req.params.id);
        if (result.success) {
            res.json(result);
        } else {
            res.status(400).json(result);
        }
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

router.get('/invoices/summary', async (req: Request, res: Response) => {
    try {
        const { customerId } = req.query;
        const summary = invoiceService.getInvoiceSummary(customerId as string | undefined);
        res.json({ success: true, data: summary });
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

router.get('/payments', async (req: Request, res: Response) => {
    try {
        const { customerId } = req.query;
        if (!customerId) {
            res.status(400).json({ success: false, error: 'Customer ID is required' });
            return;
        }
        const payments = paymentService.getPaymentsByCustomer(customerId as string);
        res.json({ success: true, data: payments });
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

router.post('/payments', async (req: Request, res: Response) => {
    try {
        const result = await paymentService.createPayment(req.body);
        if (result.success) {
            res.status(201).json(result);
        } else {
            res.status(400).json(result);
        }
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

router.get('/payments/:id', async (req: Request, res: Response) => {
    try {
        const payment = paymentService.getPaymentById(req.params.id);
        if (payment) {
            res.json({ success: true, data: payment });
        } else {
            res.status(404).json({ success: false, error: 'Payment not found' });
        }
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

router.post('/payments/:id/apply', async (req: Request, res: Response) => {
    try {
        const result = await paymentService.applyPayment({
            paymentId: req.params.id,
            applications: req.body.applications
        });
        if (result.success) {
            res.json(result);
        } else {
            res.status(400).json(result);
        }
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

router.post('/payments/:id/refund', async (req: Request, res: Response) => {
    try {
        const result = await paymentService.refundPayment(req.params.id);
        if (result.success) {
            res.json(result);
        } else {
            res.status(400).json(result);
        }
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

router.get('/credit-memos', async (req: Request, res: Response) => {
    try {
        const { customerId } = req.query;
        if (!customerId) {
            res.status(400).json({ success: false, error: 'Customer ID is required' });
            return;
        }
        const creditMemos = creditMemoService.getCreditMemosByCustomer(customerId as string);
        res.json({ success: true, data: creditMemos });
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

router.post('/credit-memos', async (req: Request, res: Response) => {
    try {
        const result = await creditMemoService.createCreditMemo(req.body);
        if (result.success) {
            res.status(201).json(result);
        } else {
            res.status(400).json(result);
        }
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

router.get('/credit-memos/:id', async (req: Request, res: Response) => {
    try {
        const creditMemo = creditMemoService.getCreditMemoById(req.params.id);
        if (creditMemo) {
            res.json({ success: true, data: creditMemo });
        } else {
            res.status(404).json({ success: false, error: 'Credit memo not found' });
        }
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

router.post('/credit-memos/:id/approve', async (req: Request, res: Response) => {
    try {
        const { approverId } = req.body;
        const result = await creditMemoService.approveCreditMemo(req.params.id, approverId || 'system');
        if (result.success) {
            res.json(result);
        } else {
            res.status(400).json(result);
        }
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

router.post('/credit-memos/:id/apply', async (req: Request, res: Response) => {
    try {
        const { invoiceId, amount } = req.body;
        const result = await creditMemoService.applyCreditMemo(req.params.id, invoiceId, amount);
        if (result.success) {
            res.json(result);
        } else {
            res.status(400).json(result);
        }
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

router.post('/credit-memos/:id/void', async (req: Request, res: Response) => {
    try {
        const result = await creditMemoService.voidCreditMemo(req.params.id);
        if (result.success) {
            res.json(result);
        } else {
            res.status(400).json(result);
        }
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

router.get('/recurring-invoices', async (req: Request, res: Response) => {
    try {
        const { customerId, includeInactive } = req.query;
        if (!customerId) {
            res.status(400).json({ success: false, error: 'Customer ID is required' });
            return;
        }
        const recurringInvoices = recurringInvoiceService.getRecurringInvoicesByCustomer(
            customerId as string,
            includeInactive === 'true'
        );
        res.json({ success: true, data: recurringInvoices });
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

router.post('/recurring-invoices', async (req: Request, res: Response) => {
    try {
        const result = await recurringInvoiceService.createRecurringInvoice(req.body);
        if (result.success) {
            res.status(201).json(result);
        } else {
            res.status(400).json(result);
        }
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

router.get('/recurring-invoices/:id', async (req: Request, res: Response) => {
    try {
        const recurringInvoice = recurringInvoiceService.getRecurringInvoiceById(req.params.id);
        if (recurringInvoice) {
            res.json({ success: true, data: recurringInvoice });
        } else {
            res.status(404).json({ success: false, error: 'Recurring invoice not found' });
        }
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

router.put('/recurring-invoices/:id', async (req: Request, res: Response) => {
    try {
        const result = await recurringInvoiceService.updateRecurringInvoice(req.params.id, req.body);
        if (result.success) {
            res.json(result);
        } else {
            res.status(400).json(result);
        }
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

router.delete('/recurring-invoices/:id', async (req: Request, res: Response) => {
    try {
        const result = await recurringInvoiceService.deleteRecurringInvoice(req.params.id);
        if (result.success) {
            res.json(result);
        } else {
            res.status(400).json(result);
        }
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

router.post('/recurring-invoices/:id/generate', async (req: Request, res: Response) => {
    try {
        const result = await recurringInvoiceService.generateInvoice(req.params.id);
        if (result.success) {
            res.json(result);
        } else {
            res.status(400).json(result);
        }
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

router.post('/recurring-invoices/process-due', async (req: Request, res: Response) => {
    try {
        const result = await recurringInvoiceService.processDueRecurringInvoices();
        res.json({ success: true, data: result });
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

export default router;
