import { Router, Request, Response } from 'express';
import { expenseReportService } from '../../tools/expenses/services/expense-report.service';
import { expenseItemService } from '../../tools/expenses/services/expense-item.service';
import { expensePolicyService } from '../../tools/expenses/services/expense-policy.service';
import { mileageService } from '../../tools/expenses/services/mileage.service';

const router = Router();

router.get('/expense-reports', async (req: Request, res: Response) => {
    try {
        const { employeeId, status, startDate, endDate } = req.query;
        if (!employeeId) {
            res.status(400).json({ success: false, error: 'Employee ID is required' });
            return;
        }
        const reports = expenseReportService.getExpenseReportsByEmployee(employeeId as string, {
            status: status as any,
            startDate: startDate ? new Date(startDate as string) : undefined,
            endDate: endDate ? new Date(endDate as string) : undefined
        });
        res.json({ success: true, data: reports });
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

router.post('/expense-reports', async (req: Request, res: Response) => {
    try {
        const result = await expenseReportService.createExpenseReport(req.body);
        if (result.success) {
            res.status(201).json(result);
        } else {
            res.status(400).json(result);
        }
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

router.get('/expense-reports/:id', async (req: Request, res: Response) => {
    try {
        const report = expenseReportService.getExpenseReportById(req.params.id);
        if (report) {
            res.json({ success: true, data: report });
        } else {
            res.status(404).json({ success: false, error: 'Expense report not found' });
        }
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

router.put('/expense-reports/:id', async (req: Request, res: Response) => {
    try {
        const result = await expenseReportService.updateExpenseReport(req.params.id, req.body);
        if (result.success) {
            res.json(result);
        } else {
            res.status(400).json(result);
        }
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

router.post('/expense-reports/:id/submit', async (req: Request, res: Response) => {
    try {
        const result = await expenseReportService.submitForApproval(req.params.id);
        if (result.success) {
            res.json(result);
        } else {
            res.status(400).json(result);
        }
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

router.post('/expense-reports/:id/approve', async (req: Request, res: Response) => {
    try {
        const { approverId } = req.body;
        const result = await expenseReportService.approveReport(req.params.id, approverId || 'system');
        if (result.success) {
            res.json(result);
        } else {
            res.status(400).json(result);
        }
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

router.post('/expense-reports/:id/reject', async (req: Request, res: Response) => {
    try {
        const { reason } = req.body;
        if (!reason) {
            res.status(400).json({ success: false, error: 'Rejection reason is required' });
            return;
        }
        const result = await expenseReportService.rejectReport(req.params.id, reason);
        if (result.success) {
            res.json(result);
        } else {
            res.status(400).json(result);
        }
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

router.post('/expense-reports/:id/reimburse', async (req: Request, res: Response) => {
    try {
        const result = await expenseReportService.markAsReimbursed(req.params.id);
        if (result.success) {
            res.json(result);
        } else {
            res.status(400).json(result);
        }
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

router.delete('/expense-reports/:id', async (req: Request, res: Response) => {
    try {
        const result = await expenseReportService.deleteExpenseReport(req.params.id);
        if (result.success) {
            res.json(result);
        } else {
            res.status(400).json(result);
        }
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

router.get('/expense-reports/:id/summary', async (req: Request, res: Response) => {
    try {
        const { startDate, endDate } = req.query;
        const report = expenseReportService.getExpenseReportById(req.params.id);
        if (!report) {
            res.status(404).json({ success: false, error: 'Expense report not found' });
            return;
        }
        const summary = expenseReportService.getExpenseReportSummary(
            report.employeeId,
            startDate ? new Date(startDate as string) : undefined,
            endDate ? new Date(endDate as string) : undefined
        );
        res.json({ success: true, data: summary });
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

router.get('/expense-reports/:id/items', async (req: Request, res: Response) => {
    try {
        const items = expenseItemService.getExpenseItemsByReport(req.params.id);
        res.json({ success: true, data: items });
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

router.post('/expense-items', async (req: Request, res: Response) => {
    try {
        const result = await expenseItemService.createExpenseItem(req.body);
        if (result.success) {
            res.status(201).json(result);
        } else {
            res.status(400).json(result);
        }
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

router.get('/expense-items/:id', async (req: Request, res: Response) => {
    try {
        const item = expenseItemService.getExpenseItemById(req.params.id);
        if (item) {
            res.json({ success: true, data: item });
        } else {
            res.status(404).json({ success: false, error: 'Expense item not found' });
        }
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

router.put('/expense-items/:id', async (req: Request, res: Response) => {
    try {
        const result = await expenseItemService.updateExpenseItem(req.params.id, req.body);
        if (result.success) {
            res.json(result);
        } else {
            res.status(400).json(result);
        }
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

router.delete('/expense-items/:id', async (req: Request, res: Response) => {
    try {
        const result = await expenseItemService.deleteExpenseItem(req.params.id);
        if (result.success) {
            res.json(result);
        } else {
            res.status(400).json(result);
        }
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

router.post('/expense-items/:id/validate', async (req: Request, res: Response) => {
    try {
        const result = await expensePolicyService.validateExpenseItem(req.params.id);
        res.json({ success: true, data: result });
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

router.post('/expense-reports/:id/validate', async (req: Request, res: Response) => {
    try {
        const result = await expensePolicyService.validateAllItemsInReport(req.params.id);
        res.json({ success: true, data: result });
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

router.get('/policies', async (req: Request, res: Response) => {
    try {
        const { organizationId } = req.query;
        if (!organizationId) {
            res.status(400).json({ success: false, error: 'Organization ID is required' });
            return;
        }
        const policies = expensePolicyService.getActivePolicies(organizationId as string);
        res.json({ success: true, data: policies });
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

router.post('/policies', async (req: Request, res: Response) => {
    try {
        const result = await expensePolicyService.createPolicy(req.body);
        if (result.success) {
            res.status(201).json(result);
        } else {
            res.status(400).json(result);
        }
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

router.get('/policies/:id', async (req: Request, res: Response) => {
    try {
        const policy = expensePolicyService.getPolicyById(req.params.id);
        if (policy) {
            res.json({ success: true, data: policy });
        } else {
            res.status(404).json({ success: false, error: 'Policy not found' });
        }
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

router.put('/policies/:id', async (req: Request, res: Response) => {
    try {
        const result = await expensePolicyService.updatePolicy(req.params.id, req.body);
        if (result.success) {
            res.json(result);
        } else {
            res.status(400).json(result);
        }
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

router.delete('/policies/:id', async (req: Request, res: Response) => {
    try {
        const result = await expensePolicyService.deletePolicy(req.params.id);
        if (result.success) {
            res.json(result);
        } else {
            res.status(400).json(result);
        }
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

router.get('/mileage', async (req: Request, res: Response) => {
    try {
        const { employeeId, startDate, endDate } = req.query;
        if (!employeeId) {
            res.status(400).json({ success: false, error: 'Employee ID is required' });
            return;
        }
        const records = mileageService.getMileageRecordsByEmployee(
            employeeId as string,
            startDate ? new Date(startDate as string) : undefined,
            endDate ? new Date(endDate as string) : undefined
        );
        res.json({ success: true, data: records });
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

router.post('/mileage', async (req: Request, res: Response) => {
    try {
        const result = await mileageService.createMileageRecord(req.body);
        if (result.success) {
            res.status(201).json(result);
        } else {
            res.status(400).json(result);
        }
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

router.get('/mileage/:id', async (req: Request, res: Response) => {
    try {
        const record = mileageService.getMileageRecordById(req.params.id);
        if (record) {
            res.json({ success: true, data: record });
        } else {
            res.status(404).json({ success: false, error: 'Mileage record not found' });
        }
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

router.put('/mileage/:id', async (req: Request, res: Response) => {
    try {
        const result = await mileageService.updateMileageRecord(req.params.id, req.body);
        if (result.success) {
            res.json(result);
        } else {
            res.status(400).json(result);
        }
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

router.delete('/mileage/:id', async (req: Request, res: Response) => {
    try {
        const result = await mileageService.deleteMileageRecord(req.params.id);
        if (result.success) {
            res.json(result);
        } else {
            res.status(400).json(result);
        }
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

router.get('/mileage/summary', async (req: Request, res: Response) => {
    try {
        const { employeeId, startDate, endDate } = req.query;
        if (!employeeId || !startDate || !endDate) {
            res.status(400).json({ success: false, error: 'Employee ID, start date, and end date are required' });
            return;
        }
        const summary = mileageService.getMileageSummary(
            employeeId as string,
            new Date(startDate as string),
            new Date(endDate as string)
        );
        res.json({ success: true, data: summary });
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

router.post('/mileage/bulk', async (req: Request, res: Response) => {
    try {
        const { records } = req.body;
        const result = await mileageService.bulkCreateMileageRecords(records);
        if (result.success) {
            res.status(201).json(result);
        } else {
            res.status(400).json(result);
        }
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

export default router;
