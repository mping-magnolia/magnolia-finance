import { Router, Request, Response } from 'express';
import { accountService } from '../../tools/accounts/services/account.service';
import { journalEntryService } from '../../tools/accounts/services/journal-entry.service';

const router = Router();

router.get('/accounts', async (req: Request, res: Response) => {
    try {
        const { type, status } = req.query;
        const accounts = await accountService.listAccounts({
            type: type as any,
            status: status as any
        });
        res.json({ success: true, data: accounts });
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

router.post('/accounts', async (req: Request, res: Response) => {
    try {
        const userId = 'system';
        const result = await accountService.createAccount(req.body, userId);
        if (result.success) {
            res.status(201).json(result);
        } else {
            res.status(400).json(result);
        }
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

router.get('/accounts/:id', async (req: Request, res: Response) => {
    try {
        const account = accountService.getAccountById(req.params.id);
        if (account) {
            res.json({ success: true, data: account });
        } else {
            res.status(404).json({ success: false, error: 'Account not found' });
        }
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

router.put('/accounts/:id', async (req: Request, res: Response) => {
    try {
        const userId = 'system';
        const result = await accountService.updateAccount(req.params.id, req.body, userId);
        if (result.success) {
            res.json(result);
        } else {
            res.status(400).json(result);
        }
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

router.delete('/accounts/:id', async (req: Request, res: Response) => {
    try {
        const result = await accountService.deleteAccount(req.params.id);
        if (result.success) {
            res.json(result);
        } else {
            res.status(400).json(result);
        }
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

router.get('/trial-balance', async (req: Request, res: Response) => {
    try {
        const { asOfDate } = req.query;
        const trialBalance = await accountService.getTrialBalance(asOfDate ? new Date(asOfDate as string) : undefined);
        res.json({ success: true, data: trialBalance });
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

router.post('/journal-entries', async (req: Request, res: Response) => {
    try {
        const userId = 'system';
        const result = await journalEntryService.createJournalEntry(req.body, userId);
        if (result.success) {
            res.status(201).json(result);
        } else {
            res.status(400).json(result);
        }
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

router.get('/journal-entries', async (req: Request, res: Response) => {
    try {
        const { startDate, endDate, status } = req.query;
        const entries = journalEntryService.listJournalEntries({
            startDate: startDate ? new Date(startDate as string) : undefined,
            endDate: endDate ? new Date(endDate as string) : undefined,
            status: status as any
        });
        res.json({ success: true, data: entries });
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

router.get('/journal-entries/:id', async (req: Request, res: Response) => {
    try {
        const entry = journalEntryService.getJournalEntryById(req.params.id);
        if (entry) {
            res.json({ success: true, data: entry });
        } else {
            res.status(404).json({ success: false, error: 'Journal entry not found' });
        }
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

router.post('/journal-entries/:id/approve', async (req: Request, res: Response) => {
    try {
        const approverId = 'system';
        const result = await journalEntryService.approveJournalEntry(req.params.id, approverId);
        if (result.success) {
            res.json(result);
        } else {
            res.status(400).json(result);
        }
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

router.post('/journal-entries/:id/post', async (req: Request, res: Response) => {
    try {
        const result = await journalEntryService.postJournalEntry(req.params.id);
        if (result.success) {
            res.json(result);
        } else {
            res.status(400).json(result);
        }
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

router.get('/journal-entries/summary', async (req: Request, res: Response) => {
    try {
        const { startDate, endDate, status } = req.query;
        const summary = journalEntryService.getJournalEntrySummary({
            startDate: startDate ? new Date(startDate as string) : undefined,
            endDate: endDate ? new Date(endDate as string) : undefined,
            status: status as any
        });
        res.json({ success: true, data: summary });
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

export default router;
