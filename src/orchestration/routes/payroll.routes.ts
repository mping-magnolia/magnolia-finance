import { Router, Request, Response } from 'express';
import { employeeService } from '../../tools/payroll/services/employee.service';
import { payrollService } from '../../tools/payroll/services/payroll.service';
import { deductionService } from '../../tools/payroll/services/deduction.service';

const router = Router();

router.get('/employees', async (req: Request, res: Response) => {
    try {
        const { status, departmentId } = req.query;
        const employees = employeeService.getEmployees({
            status: status as any,
            departmentId: departmentId as string | undefined
        });
        res.json({ success: true, data: employees });
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

router.post('/employees', async (req: Request, res: Response) => {
    try {
        const result = await employeeService.createEmployee(req.body);
        if (result.success) {
            res.status(201).json(result);
        } else {
            res.status(400).json(result);
        }
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

router.get('/employees/:id', async (req: Request, res: Response) => {
    try {
        const employee = employeeService.getEmployeeById(req.params.id);
        if (employee) {
            res.json({ success: true, data: employee });
        } else {
            res.status(404).json({ success: false, error: 'Employee not found' });
        }
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

router.put('/employees/:id', async (req: Request, res: Response) => {
    try {
        const result = await employeeService.updateEmployee(req.params.id, req.body);
        if (result.success) {
            res.json(result);
        } else {
            res.status(400).json(result);
        }
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

router.delete('/employees/:id', async (req: Request, res: Response) => {
    try {
        const { terminationDate } = req.body;
        if (!terminationDate) {
            res.status(400).json({ success: false, error: 'Termination date is required' });
            return;
        }
        const result = await employeeService.terminateEmployee(req.params.id, new Date(terminationDate));
        if (result.success) {
            res.json(result);
        } else {
            res.status(400).json(result);
        }
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

router.get('/payroll-runs', async (req: Request, res: Response) => {
    try {
        const { status, startDate, endDate } = req.query;
        const runs = payrollService.getPayrollRuns({
            status: status as any,
            startDate: startDate ? new Date(startDate as string) : undefined,
            endDate: endDate ? new Date(endDate as string) : undefined
        });
        res.json({ success: true, data: runs });
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

router.post('/payroll-runs', async (req: Request, res: Response) => {
    try {
        const result = await payrollService.createPayrollRun(req.body);
        if (result.success) {
            res.status(201).json(result);
        } else {
            res.status(400).json(result);
        }
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

router.get('/payroll-runs/:id', async (req: Request, res: Response) => {
    try {
        const run = payrollService.getPayrollRunById(req.params.id);
        if (run) {
            res.json({ success: true, data: run });
        } else {
            res.status(404).json({ success: false, error: 'Payroll run not found' });
        }
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

router.post('/payroll-runs/:id/calculate', async (req: Request, res: Response) => {
    try {
        const result = await payrollService.calculatePayroll(req.params.id);
        if (result.success) {
            res.json(result);
        } else {
            res.status(400).json(result);
        }
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

router.post('/payroll-runs/:id/approve', async (req: Request, res: Response) => {
    try {
        const { approverId } = req.body;
        const result = await payrollService.approvePayroll(req.params.id, approverId || 'system');
        if (result.success) {
            res.json(result);
        } else {
            res.status(400).json(result);
        }
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

router.post('/payroll-runs/:id/process', async (req: Request, res: Response) => {
    try {
        const { processorId } = req.body;
        const result = await payrollService.processPayroll(req.params.id, processorId || 'system');
        if (result.success) {
            res.json(result);
        } else {
            res.status(400).json(result);
        }
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

router.get('/payroll-runs/:id/entries', async (req: Request, res: Response) => {
    try {
        const entries = payrollService.getPayrollEntries(req.params.id);
        res.json({ success: true, data: entries });
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

router.get('/payroll-runs/:id/summary', async (req: Request, res: Response) => {
    try {
        const summary = payrollService.getPayrollSummary(req.params.id);
        res.json({ success: true, data: summary });
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

router.get('/deductions', async (req: Request, res: Response) => {
    try {
        const { employeeId, includeInactive } = req.query;
        if (!employeeId) {
            res.status(400).json({ success: false, error: 'Employee ID is required' });
            return;
        }
        const deductions = deductionService.getDeductionsByEmployee(
            employeeId as string,
            includeInactive === 'true'
        );
        res.json({ success: true, data: deductions });
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

router.post('/deductions', async (req: Request, res: Response) => {
    try {
        const result = await deductionService.createDeduction(req.body);
        if (result.success) {
            res.status(201).json(result);
        } else {
            res.status(400).json(result);
        }
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

router.get('/deductions/:id', async (req: Request, res: Response) => {
    try {
        const deduction = deductionService.getDeductionById(req.params.id);
        if (deduction) {
            res.json({ success: true, data: deduction });
        } else {
            res.status(404).json({ success: false, error: 'Deduction not found' });
        }
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

router.put('/deductions/:id', async (req: Request, res: Response) => {
    try {
        const result = await deductionService.updateDeduction(req.params.id, req.body);
        if (result.success) {
            res.json(result);
        } else {
            res.status(400).json(result);
        }
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

router.delete('/deductions/:id', async (req: Request, res: Response) => {
    try {
        const result = await deductionService.deleteDeduction(req.params.id);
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
