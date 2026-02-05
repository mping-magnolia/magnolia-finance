import { Router, Request, Response } from 'express';
import { budgetService } from '../../tools/budgeting/services/budget.service';
import { budgetLineService } from '../../tools/budgeting/services/budget-line.service';
import { budgetVersionService } from '../../tools/budgeting/services/budget-version.service';
import { varianceAnalysisService } from '../../tools/budgeting/services/variance-analysis.service';

const router = Router();

router.get('/budgets', async (req: Request, res: Response) => {
    try {
        const { organizationId, fiscalYear, status } = req.query;
        if (!organizationId) {
            res.status(400).json({ success: false, error: 'Organization ID is required' });
            return;
        }
        const budgets = budgetService.getBudgetsByOrganization(organizationId as string, {
            fiscalYear: fiscalYear ? parseInt(fiscalYear as string) : undefined,
            status: status as any
        });
        res.json({ success: true, data: budgets });
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

router.post('/budgets', async (req: Request, res: Response) => {
    try {
        const { userId } = req.body;
        const result = await budgetService.createBudget(req.body, userId || 'system');
        if (result.success) {
            res.status(201).json(result);
        } else {
            res.status(400).json(result);
        }
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

router.get('/budgets/:id', async (req: Request, res: Response) => {
    try {
        const budget = budgetService.getBudgetById(req.params.id);
        if (budget) {
            res.json({ success: true, data: budget });
        } else {
            res.status(404).json({ success: false, error: 'Budget not found' });
        }
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

router.put('/budgets/:id', async (req: Request, res: Response) => {
    try {
        const result = await budgetService.updateBudget(req.params.id, req.body);
        if (result.success) {
            res.json(result);
        } else {
            res.status(400).json(result);
        }
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

router.post('/budgets/:id/approve', async (req: Request, res: Response) => {
    try {
        const { approverId } = req.body;
        const result = await budgetService.approveBudget(req.params.id, approverId || 'system');
        if (result.success) {
            res.json(result);
        } else {
            res.status(400).json(result);
        }
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

router.post('/budgets/:id/activate', async (req: Request, res: Response) => {
    try {
        const result = await budgetService.activateBudget(req.params.id);
        if (result.success) {
            res.json(result);
        } else {
            res.status(400).json(result);
        }
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

router.post('/budgets/:id/close', async (req: Request, res: Response) => {
    try {
        const result = await budgetService.closeBudget(req.params.id);
        if (result.success) {
            res.json(result);
        } else {
            res.status(400).json(result);
        }
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

router.delete('/budgets/:id', async (req: Request, res: Response) => {
    try {
        const result = await budgetService.deleteBudget(req.params.id);
        if (result.success) {
            res.json(result);
        } else {
            res.status(400).json(result);
        }
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

router.get('/budgets/:id/summary', async (req: Request, res: Response) => {
    try {
        const summary = budgetService.getBudgetSummary(req.params.id);
        res.json({ success: true, data: summary });
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

router.get('/budgets/:id/lines', async (req: Request, res: Response) => {
    try {
        const { accountId, departmentId } = req.query;
        const lines = budgetLineService.getBudgetLinesByBudget(req.params.id, {
            accountId: accountId as string | undefined,
            departmentId: departmentId as string | undefined
        });
        res.json({ success: true, data: lines });
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

router.post('/budget-lines', async (req: Request, res: Response) => {
    try {
        const result = await budgetLineService.createBudgetLine(req.body);
        if (result.success) {
            res.status(201).json(result);
        } else {
            res.status(400).json(result);
        }
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

router.get('/budget-lines/:id', async (req: Request, res: Response) => {
    try {
        const line = budgetLineService.getBudgetLineById(req.params.id);
        if (line) {
            res.json({ success: true, data: line });
        } else {
            res.status(404).json({ success: false, error: 'Budget line not found' });
        }
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

router.put('/budget-lines/:id', async (req: Request, res: Response) => {
    try {
        const result = await budgetLineService.updateBudgetLine(req.params.id, req.body);
        if (result.success) {
            res.json(result);
        } else {
            res.status(400).json(result);
        }
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

router.delete('/budget-lines/:id', async (req: Request, res: Response) => {
    try {
        const result = await budgetLineService.deleteBudgetLine(req.params.id);
        if (result.success) {
            res.json(result);
        } else {
            res.status(400).json(result);
        }
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

router.get('/budget-lines/:id/monthly', async (req: Request, res: Response) => {
    try {
        const { fiscalYear } = req.query;
        if (!fiscalYear) {
            res.status(400).json({ success: false, error: 'Fiscal year is required' });
            return;
        }
        const amounts = budgetLineService.getMonthlyAmounts(req.params.id, parseInt(fiscalYear as string));
        res.json({ success: true, data: amounts });
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

router.get('/budgets/:id/versions', async (req: Request, res: Response) => {
    try {
        const versions = budgetVersionService.getVersionsByBudget(req.params.id);
        res.json({ success: true, data: versions });
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

router.post('/budgets/:id/versions', async (req: Request, res: Response) => {
    try {
        const { userId } = req.body;
        const result = await budgetVersionService.createVersion(
            { ...req.body, budgetId: req.params.id },
            userId || 'system'
        );
        if (result.success) {
            res.status(201).json(result);
        } else {
            res.status(400).json(result);
        }
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

router.get('/budgets/:id/versions/latest', async (req: Request, res: Response) => {
    try {
        const version = budgetVersionService.getLatestVersion(req.params.id);
        if (version) {
            res.json({ success: true, data: version });
        } else {
            res.status(404).json({ success: false, error: 'No versions found' });
        }
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

router.get('/budgets/:id/versions/compare', async (req: Request, res: Response) => {
    try {
        const { version1, version2 } = req.query;
        if (!version1 || !version2) {
            res.status(400).json({ success: false, error: 'Both version1 and version2 are required' });
            return;
        }
        const comparison = await budgetVersionService.compareVersions(
            req.params.id,
            parseInt(version1 as string),
            parseInt(version2 as string)
        );
        if (comparison) {
            res.json({ success: true, data: comparison });
        } else {
            res.status(404).json({ success: false, error: 'Version comparison not found' });
        }
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

router.post('/budgets/:id/variance/analyze', async (req: Request, res: Response) => {
    try {
        const result = await varianceAnalysisService.calculateVariance({
            budgetId: req.params.id,
            ...req.body
        });
        res.json({ success: true, data: result });
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

router.get('/budgets/:id/variance/report', async (req: Request, res: Response) => {
    try {
        const { fiscalYear } = req.query;
        if (!fiscalYear) {
            res.status(400).json({ success: false, error: 'Fiscal year is required' });
            return;
        }
        const report = await varianceAnalysisService.generateVarianceReport(
            req.params.id,
            parseInt(fiscalYear as string)
        );
        if (report) {
            res.json({ success: true, data: report });
        } else {
            res.status(404).json({ success: false, error: 'Budget not found' });
        }
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

router.post('/budgets/:id/variance/alerts/check', async (req: Request, res: Response) => {
    try {
        const { thresholds } = req.body;
        const alerts = await varianceAnalysisService.checkVarianceAlerts(req.params.id, {
            warning: thresholds?.warning || 10,
            critical: thresholds?.critical || 20
        });
        res.json({ success: true, data: alerts });
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

router.get('/budgets/:id/variance/alerts', async (req: Request, res: Response) => {
    try {
        const alerts = varianceAnalysisService.getActiveAlerts(req.params.id);
        res.json({ success: true, data: alerts });
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

router.post('/variance/alerts/:alertId/acknowledge', async (req: Request, res: Response) => {
    try {
        const { userId } = req.body;
        const result = await varianceAnalysisService.acknowledgeAlert(req.params.alertId, userId || 'system');
        if (result.success) {
            res.json(result);
        } else {
            res.status(400).json(result);
        }
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

export default router;
