import { Router, Request, Response, NextFunction } from 'express';

const router = Router();

router.get('/dashboard', async (req: Request, res: Response) => {
    try {
        const { organizationId } = req.query;
        if (!organizationId) {
            res.status(400).json({ success: false, error: 'Organization ID is required' });
            return;
        }
        const { dashboardService } = await import('../../tools/reporting/services/dashboard.service');
        const summary = dashboardService.getDashboardSummary(organizationId as string);
        res.json({ success: true, data: summary });
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

router.get('/reports/custom', async (req: Request, res: Response) => {
    try {
        const { userId } = req.query;
        if (!userId) {
            res.status(400).json({ success: false, error: 'User ID is required' });
            return;
        }
        const { customReportService } = await import('../../tools/reporting/services/custom-report.service');
        const reports = customReportService.getReportsByUser(userId as string);
        res.json({ success: true, data: reports });
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

router.post('/reports/custom', async (req: Request, res: Response) => {
    try {
        const { userId } = req.body;
        const { customReportService } = await import('../../tools/reporting/services/custom-report.service');
        const result = await customReportService.createReport(req.body, userId || 'system');
        if (result.success) {
            res.status(201).json(result);
        } else {
            res.status(400).json(result);
        }
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

router.get('/reports/custom/:id', async (req: Request, res: Response) => {
    try {
        const { customReportService } = await import('../../tools/reporting/services/custom-report.service');
        const report = customReportService.getReportById(req.params.id);
        if (report) {
            res.json({ success: true, data: report });
        } else {
            res.status(404).json({ success: false, error: 'Report not found' });
        }
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

router.put('/reports/custom/:id', async (req: Request, res: Response) => {
    try {
        const { customReportService } = await import('../../tools/reporting/services/custom-report.service');
        const result = await customReportService.updateReport(req.params.id, req.body);
        if (result.success) {
            res.json(result);
        } else {
            res.status(400).json(result);
        }
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

router.delete('/reports/custom/:id', async (req: Request, res: Response) => {
    try {
        const { customReportService } = await import('../../tools/reporting/services/custom-report.service');
        const result = await customReportService.deleteReport(req.params.id);
        if (result.success) {
            res.json(result);
        } else {
            res.status(400).json(result);
        }
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

router.post('/reports/custom/:id/execute', async (req: Request, res: Response) => {
    try {
        const { customReportService } = await import('../../tools/reporting/services/custom-report.service');
        const result = await customReportService.executeReport(req.params.id);
        if (result.success) {
            res.json(result);
        } else {
            res.status(400).json(result);
        }
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

router.get('/categories', async (req: Request, res: Response) => {
    try {
        const { expenseCategoryService } = await import('../../tools/expenses/services/expense-category.service');
        const { includeSubCategories } = req.query;
        
        if (includeSubCategories === 'false') {
            const categories = expenseCategoryService.getRootCategories();
            res.json({ success: true, data: categories });
        } else {
            const categories = expenseCategoryService.getAllCategories();
            res.json({ success: true, data: categories });
        }
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

router.get('/categories/:id', async (req: Request, res: Response) => {
    try {
        const { expenseCategoryService } = await import('../../tools/expenses/services/expense-category.service');
        const category = expenseCategoryService.getCategoryById(req.params.id);
        if (category) {
            res.json({ success: true, data: category });
        } else {
            res.status(404).json({ success: false, error: 'Category not found' });
        }
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

router.get('/categories/:id/subcategories', async (req: Request, res: Response) => {
    try {
        const { expenseCategoryService } = await import('../../tools/expenses/services/expense-category.service');
        const categories = expenseCategoryService.getSubCategories(req.params.id);
        res.json({ success: true, data: categories });
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

router.post('/categories', async (req: Request, res: Response) => {
    try {
        const { expenseCategoryService } = await import('../../tools/expenses/services/expense-category.service');
        const result = await expenseCategoryService.createCategory(req.body);
        if (result.success) {
            res.status(201).json(result);
        } else {
            res.status(400).json(result);
        }
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

router.put('/categories/:id', async (req: Request, res: Response) => {
    try {
        const { expenseCategoryService } = await import('../../tools/expenses/services/expense-category.service');
        const result = await expenseCategoryService.updateCategory(req.params.id, req.body);
        if (result.success) {
            res.json(result);
        } else {
            res.status(400).json(result);
        }
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

router.delete('/categories/:id', async (req: Request, res: Response) => {
    try {
        const { expenseCategoryService } = await import('../../tools/expenses/services/expense-category.service');
        const result = await expenseCategoryService.deleteCategory(req.params.id);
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
