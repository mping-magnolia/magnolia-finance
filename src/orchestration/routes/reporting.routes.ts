import { Router, Request, Response } from 'express';
import { financialStatementService } from '../../tools/reporting/services/financial-statement.service';

const router = Router();

router.get('/balance-sheet', async (req: Request, res: Response) => {
    try {
        const { organizationId, endDate } = req.query;
        if (!organizationId) {
            res.status(400).json({ success: false, error: 'Organization ID is required' });
            return;
        }
        const end = endDate ? new Date(endDate as string) : new Date();
        const start = new Date(end.getFullYear(), 0, 1);
        
        const result = await financialStatementService.generateBalanceSheet({
            organizationId: organizationId as string,
            startDate: start,
            endDate: end
        });
        res.json({ success: true, data: result });
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

router.get('/income-statement', async (req: Request, res: Response) => {
    try {
        const { organizationId, startDate, endDate } = req.query;
        if (!organizationId) {
            res.status(400).json({ success: false, error: 'Organization ID is required' });
            return;
        }
        
        const result = await financialStatementService.generateIncomeStatement({
            organizationId: organizationId as string,
            startDate: startDate ? new Date(startDate as string) : new Date(new Date().getFullYear(), 0, 1),
            endDate: endDate ? new Date(endDate as string) : new Date()
        });
        res.json({ success: true, data: result });
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

router.get('/cash-flow-statement', async (req: Request, res: Response) => {
    try {
        const { organizationId, startDate, endDate } = req.query;
        if (!organizationId) {
            res.status(400).json({ success: false, error: 'Organization ID is required' });
            return;
        }
        
        const result = financialStatementService.generateCashFlowStatement({
            organizationId: organizationId as string,
            startDate: startDate ? new Date(startDate as string) : new Date(new Date().getFullYear(), 0, 1),
            endDate: endDate ? new Date(endDate as string) : new Date()
        });
        res.json({ success: true, data: result });
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

router.get('/trial-balance', async (req: Request, res: Response) => {
    try {
        const { asOfDate } = req.query;
        const asOf = asOfDate ? new Date(asOfDate as string) : new Date();
        
        const result = financialStatementService.generateTrialBalance(asOf);
        res.json({ success: true, data: result });
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

export default router;
