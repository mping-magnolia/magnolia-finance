import express, { Express, Request, Response, NextFunction } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { initDatabase, closeDatabase } from '../shared/utils/database.service';
import accountsRouter from './routes/accounts.routes';
import payrollRouter from './routes/payroll.routes';
import invoicingRouter from './routes/invoicing.routes';
import bankingRouter from './routes/banking.routes';
import budgetingRouter from './routes/budgeting.routes';
import expensesRouter from './routes/expenses.routes';
import reportingRouter from './routes/reporting.routes';
import reportsRouter from './routes/reports.routes';
import googleAdsRouter from './routes/google-ads.routes';

const app: Express = express();
const PORT = process.env.PORT || 3000;

app.use(helmet());
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

app.get('/health', (_req: Request, res: Response) => {
    res.json({ status: 'healthy', timestamp: new Date().toISOString() });
});

app.get('/api/v1', (_req: Request, res: Response) => {
    res.json({
        name: 'Magnolia Finance API',
        version: '1.0.0',
        endpoints: {
            accounts: '/api/v1/accounts',
            journal: '/api/v1/journal-entries',
            trialBalance: '/api/v1/trial-balance',
            employees: '/api/v1/employees',
            payroll: '/api/v1/payroll',
            invoices: '/api/v1/invoices',
            payments: '/api/v1/payments',
            bankAccounts: '/api/v1/bank-accounts',
            transactions: '/api/v1/transactions',
            budgets: '/api/v1/budgets',
            expenseReports: '/api/v1/expense-reports',
            mileage: '/api/v1/mileage',
            reports: '/api/v1/reports',
            balanceSheet: '/api/v1/reports/balance-sheet',
            incomeStatement: '/api/v1/reports/income-statement',
            cashFlowStatement: '/api/v1/reports/cash-flow-statement',
            dashboard: '/api/v1/reports/dashboard',
            customReports: '/api/v1/reports/reports/custom',
            categories: '/api/v1/reports/categories',
            googleAds: '/api/v1/google-ads',
            googleAdsCampaigns: '/api/v1/google-ads/campaigns',
            googleAdsInsights: '/api/v1/google-ads/insights',
            googleAdsRecommendations: '/api/v1/google-ads/recommendations'
        }
    });
});

app.use('/api/v1', accountsRouter);
app.use('/api/v1', payrollRouter);
app.use('/api/v1', invoicingRouter);
app.use('/api/v1', bankingRouter);
app.use('/api/v1', budgetingRouter);
app.use('/api/v1', expensesRouter);
app.use('/api/v1/reports', reportingRouter);
app.use('/api/v1/reports', reportsRouter);
app.use('/api/v1/google-ads', googleAdsRouter);

app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
    console.error(err.stack);
    res.status(500).json({ 
        success: false, 
        error: 'Internal server error',
        code: 'INTERNAL_ERROR'
    });
});

async function startServer() {
    try {
        initDatabase();
        console.log('Database initialized');

        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });

        process.on('SIGTERM', async () => {
            console.log('SIGTERM received, shutting down gracefully');
            closeDatabase();
            process.exit(0);
        });

        process.on('SIGINT', async () => {
            console.log('SIGINT received, shutting down gracefully');
            closeDatabase();
            process.exit(0);
        });
    } catch (error) {
        console.error('Failed to start server:', error);
        process.exit(1);
    }
}

startServer();

export { app };
