import { Router, Request, Response } from 'express';
import { bankAccountService } from '../../tools/banking/services/bank-account.service';
import { transactionImportService } from '../../tools/banking/services/transaction-import.service';
import { reconciliationService } from '../../tools/banking/services/reconciliation.service';
import { cashPositionService } from '../../tools/banking/services/cash-position.service';

const router = Router();

router.get('/bank-accounts', async (req: Request, res: Response) => {
    try {
        const { organizationId } = req.query;
        if (!organizationId) {
            res.status(400).json({ success: false, error: 'Organization ID is required' });
            return;
        }
        const accounts = bankAccountService.getBankAccountsByOrganization(organizationId as string);
        res.json({ success: true, data: accounts });
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

router.post('/bank-accounts', async (req: Request, res: Response) => {
    try {
        const result = await bankAccountService.createBankAccount(req.body);
        if (result.success) {
            res.status(201).json(result);
        } else {
            res.status(400).json(result);
        }
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

router.get('/bank-accounts/:id', async (req: Request, res: Response) => {
    try {
        const account = bankAccountService.getBankAccountById(req.params.id);
        if (account) {
            res.json({ success: true, data: account });
        } else {
            res.status(404).json({ success: false, error: 'Bank account not found' });
        }
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

router.put('/bank-accounts/:id', async (req: Request, res: Response) => {
    try {
        const result = await bankAccountService.updateBankAccount(req.params.id, req.body);
        if (result.success) {
            res.json(result);
        } else {
            res.status(400).json(result);
        }
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

router.delete('/bank-accounts/:id', async (req: Request, res: Response) => {
    try {
        const result = await bankAccountService.deleteBankAccount(req.params.id);
        if (result.success) {
            res.json(result);
        } else {
            res.status(400).json(result);
        }
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

router.post('/bank-accounts/:id/sync', async (req: Request, res: Response) => {
    try {
        const result = await bankAccountService.syncAccountBalance(req.params.id);
        if (result.success) {
            res.json(result);
        } else {
            res.status(400).json(result);
        }
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

router.post('/bank-accounts/:id/disconnect', async (req: Request, res: Response) => {
    try {
        const result = await bankAccountService.disconnectBankAccount(req.params.id);
        if (result.success) {
            res.json(result);
        } else {
            res.status(400).json(result);
        }
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

router.get('/transactions', async (req: Request, res: Response) => {
    try {
        const { bankAccountId, startDate, endDate, transactionType, category, minAmount, maxAmount, isReconciled } = req.query;
        if (!bankAccountId) {
            res.status(400).json({ success: false, error: 'Bank account ID is required' });
            return;
        }
        const transactions = transactionImportService.getTransactions({
            bankAccountId: bankAccountId as string,
            startDate: startDate ? new Date(startDate as string) : undefined,
            endDate: endDate ? new Date(endDate as string) : undefined,
            transactionType: transactionType as any,
            category: category as string | undefined,
            minAmount: minAmount ? parseFloat(minAmount as string) : undefined,
            maxAmount: maxAmount ? parseFloat(maxAmount as string) : undefined,
            isReconciled: isReconciled === 'true' ? true : (isReconciled === 'false' ? false : undefined)
        });
        res.json({ success: true, data: transactions });
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

router.post('/transactions/import/csv', async (req: Request, res: Response) => {
    try {
        const { content, bankAccountId, columnMapping } = req.body;
        if (!content || !bankAccountId) {
            res.status(400).json({ success: false, error: 'Content and bank account ID are required' });
            return;
        }
        const result = await transactionImportService.importCSV(content, bankAccountId, columnMapping);
        res.json({ success: result.success, data: result });
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

router.post('/transactions/import/ofx', async (req: Request, res: Response) => {
    try {
        const { content, bankAccountId } = req.body;
        if (!content || !bankAccountId) {
            res.status(400).json({ success: false, error: 'Content and bank account ID are required' });
            return;
        }
        const result = await transactionImportService.importOFX(content, bankAccountId);
        res.json({ success: result.success, data: result });
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

router.post('/transactions/duplicates', async (req: Request, res: Response) => {
    try {
        const { bankAccountId, startDate, endDate } = req.body;
        if (!bankAccountId || !startDate || !endDate) {
            res.status(400).json({ success: false, error: 'Bank account ID, start date, and end date are required' });
            return;
        }
        const duplicates = await transactionImportService.detectDuplicates(
            bankAccountId,
            new Date(startDate),
            new Date(endDate)
        );
        res.json({ success: true, data: duplicates });
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

router.post('/transactions/merge', async (req: Request, res: Response) => {
    try {
        const { transactionIds } = req.body;
        const result = await transactionImportService.mergeDuplicates(transactionIds);
        if (result.success) {
            res.json(result);
        } else {
            res.status(400).json(result);
        }
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

router.get('/reconciliations', async (req: Request, res: Response) => {
    try {
        const { bankAccountId } = req.query;
        if (!bankAccountId) {
            res.status(400).json({ success: false, error: 'Bank account ID is required' });
            return;
        }
        const reconciliations = reconciliationService.getReconciliationsByAccount(bankAccountId as string);
        res.json({ success: true, data: reconciliations });
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

router.post('/reconciliations', async (req: Request, res: Response) => {
    try {
        const { userId } = req.body;
        const result = await reconciliationService.startReconciliation(req.body, userId || 'system');
        if (result.success) {
            res.status(201).json(result);
        } else {
            res.status(400).json(result);
        }
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

router.get('/reconciliations/:id', async (req: Request, res: Response) => {
    try {
        const reconciliation = reconciliationService.getReconciliationById(req.params.id);
        if (reconciliation) {
            res.json({ success: true, data: reconciliation });
        } else {
            res.status(404).json({ success: false, error: 'Reconciliation not found' });
        }
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

router.post('/reconciliations/:id/match', async (req: Request, res: Response) => {
    try {
        const result = await reconciliationService.matchTransactions(req.params.id);
        if (result.success) {
            res.json(result);
        } else {
            res.status(400).json(result);
        }
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

router.post('/reconciliations/:id/manual-match', async (req: Request, res: Response) => {
    try {
        const { transactionId, journalEntryId, userId } = req.body;
        const result = await reconciliationService.manualMatch(
            req.params.id,
            transactionId,
            journalEntryId,
            userId || 'system'
        );
        if (result.success) {
            res.json(result);
        } else {
            res.status(400).json(result);
        }
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

router.post('/reconciliations/items/:itemId/unmatch', async (req: Request, res: Response) => {
    try {
        const result = await reconciliationService.unmatchTransaction(req.params.itemId);
        if (result.success) {
            res.json(result);
        } else {
            res.status(400).json(result);
        }
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

router.post('/reconciliations/:id/complete', async (req: Request, res: Response) => {
    try {
        const { userId } = req.body;
        const result = await reconciliationService.completeReconciliation(req.params.id, userId || 'system');
        if (result.success) {
            res.json(result);
        } else {
            res.status(400).json(result);
        }
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

router.get('/reconciliations/:id/items', async (req: Request, res: Response) => {
    try {
        const items = reconciliationService.getReconciliationItems(req.params.id);
        res.json({ success: true, data: items });
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

router.get('/reconciliations/:id/report', async (req: Request, res: Response) => {
    try {
        const report = await reconciliationService.generateReconciliationReport(req.params.id);
        if (report) {
            res.json({ success: true, data: report });
        } else {
            res.status(404).json({ success: false, error: 'Reconciliation not found' });
        }
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

router.get('/reconciliations/unreconciled/:bankAccountId', async (req: Request, res: Response) => {
    try {
        const items = reconciliationService.getUnreconciledItems(req.params.bankAccountId);
        res.json({ success: true, data: items });
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

router.get('/cash-position', async (req: Request, res: Response) => {
    try {
        const { organizationId } = req.query;
        if (!organizationId) {
            res.status(400).json({ success: false, error: 'Organization ID is required' });
            return;
        }
        const position = cashPositionService.getCashPosition(organizationId as string);
        res.json({ success: true, data: position });
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

router.get('/cash-flow-forecast', async (req: Request, res: Response) => {
    try {
        const { organizationId, days } = req.query;
        if (!organizationId) {
            res.status(400).json({ success: false, error: 'Organization ID is required' });
            return;
        }
        const forecast = cashPositionService.getCashFlowForecast(
            organizationId as string,
            days ? parseInt(days as string) : 30
        );
        res.json({ success: true, data: forecast });
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

router.get('/cash-position/history', async (req: Request, res: Response) => {
    try {
        const { organizationId, startDate, endDate } = req.query;
        if (!organizationId || !startDate || !endDate) {
            res.status(400).json({ success: false, error: 'Organization ID, start date, and end date are required' });
            return;
        }
        const history = cashPositionService.getHistoricalCashPosition(
            organizationId as string,
            new Date(startDate as string),
            new Date(endDate as string)
        );
        res.json({ success: true, data: history });
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

export default router;
