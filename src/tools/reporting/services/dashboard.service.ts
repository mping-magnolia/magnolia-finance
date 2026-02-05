import { getDatabase } from '../../../shared/utils/database.service';
import { bankAccountService } from '../../banking/services/bank-account.service';
import { transactionImportService } from '../../banking/services/transaction-import.service';
import { invoiceService } from '../../invoicing/services/invoice.service';
import { expenseReportService } from '../../expenses/services/expense-report.service';
import {
    DashboardSummary,
    KPIValue,
    ActivityItem,
    AlertItem,
    ChartData
} from '../interfaces';

export class DashboardService {
    private db = getDatabase();

    getDashboardSummary(organizationId: string): DashboardSummary {
        const accounts = bankAccountService.getBankAccountsByOrganization(organizationId);
        const activeAccounts = accounts.filter(a => a.status === 'active');

        const totalCash = activeAccounts.reduce((sum, a) => sum + a.currentBalance, 0);

        const kpis = this.calculateKPIs(organizationId, totalCash);
        const recentActivity = this.getRecentActivity(organizationId);
        const alerts = this.getActiveAlerts(organizationId);
        const charts = this.generateChartData(organizationId);

        return {
            organizationId,
            asOfDate: new Date(),
            kpis,
            recentActivity,
            alerts,
            charts
        };
    }

    private calculateKPIs(organizationId: string, totalCash: number): KPIValue[] {
        const accounts = bankAccountService.getBankAccountsByOrganization(organizationId);
        const cashPosition = accounts.reduce((sum, a) => sum + a.currentBalance, 0);

        const invoiceSummary = invoiceService.getInvoiceSummary();
        const expenseSummary = expenseReportService.getExpenseReportSummary('default');

        const previousCash = cashPosition * 0.95;
        const cashChange = cashPosition - previousCash;
        const cashChangePercent = previousCash > 0 ? (cashChange / previousCash) * 100 : 0;

        const previousRevenue = invoiceSummary.totalAmount * 0.9;
        const revenueChange = invoiceSummary.totalAmount - previousRevenue;
        const revenueChangePercent = previousRevenue > 0 ? (revenueChange / previousRevenue) * 100 : 0;

        const previousExpenses = expenseSummary.totalAmount * 0.95;
        const expenseChange = expenseSummary.totalAmount - previousExpenses;
        const expenseChangePercent = previousExpenses > 0 ? (expenseChange / previousExpenses) * 100 : 0;

        return [
            {
                id: 'cash',
                name: 'Total Cash',
                value: cashPosition,
                previousValue: previousCash,
                change: cashChange,
                changePercent: cashChangePercent,
                trend: cashChange >= 0 ? 'up' : 'down',
                format: 'currency',
                target: cashPosition * 1.1
            },
            {
                id: 'revenue',
                name: 'Revenue',
                value: invoiceSummary.totalAmount,
                previousValue: previousRevenue,
                change: revenueChange,
                changePercent: revenueChangePercent,
                trend: revenueChange >= 0 ? 'up' : 'down',
                format: 'currency'
            },
            {
                id: 'expenses',
                name: 'Expenses',
                value: expenseSummary.totalAmount,
                previousValue: previousExpenses,
                change: expenseChange,
                changePercent: expenseChangePercent,
                trend: expenseChange >= 0 ? 'up' : 'down',
                format: 'currency'
            },
            {
                id: 'pending_invoices',
                name: 'Pending Invoices',
                value: invoiceSummary.byStatus.sent + invoiceSummary.byStatus.pending_approval,
                previousValue: 0,
                change: 0,
                changePercent: 0,
                trend: 'stable',
                format: 'number'
            },
            {
                id: 'pending_approvals',
                name: 'Pending Approvals',
                value: expenseSummary.pendingApproval,
                previousValue: 0,
                change: 0,
                changePercent: 0,
                trend: 'stable',
                format: 'number'
            }
        ];
    }

    private getRecentActivity(organizationId: string): ActivityItem[] {
        const stmt = this.db.prepare(`
            SELECT * FROM audit_logs
            WHERE organization_id = ?
            ORDER BY created_at DESC
            LIMIT 10
        `);

        const rows = stmt.all(organizationId) as Record<string, unknown>[];

        return rows.map(row => ({
            id: row.id as string,
            type: row.action as string,
            description: row.description as string || '',
            entityType: row.entity_type as string || '',
            entityId: row.entity_id as string || '',
            userId: row.user_id as string || '',
            userName: row.user_id as string || '',
            timestamp: new Date(row.created_at as string)
        }));
    }

    private getActiveAlerts(organizationId: string): AlertItem[] {
        const stmt = this.db.prepare(`
            SELECT * FROM variance_alerts
            WHERE is_acknowledged = 0
            ORDER BY severity DESC, created_at DESC
            LIMIT 5
        `);

        const rows = stmt.all() as Record<string, unknown>[];

        return rows.map(row => ({
            id: row.id as string,
            severity: row.severity as 'info' | 'warning' | 'critical',
            title: 'Budget Variance Alert',
            message: row.message as string,
            entityType: 'budget',
            entityId: row.budget_id as string,
            isRead: (row.is_acknowledged as number) === 1,
            createdAt: new Date(row.created_at as string)
        }));
    }

    private generateChartData(organizationId: string): ChartData[] {
        const accounts = bankAccountService.getBankAccountsByOrganization(organizationId);
        
        const balanceByAccount = accounts.map(a => ({
            label: a.accountName,
            data: [a.currentBalance]
        }));

        const cashFlowChart: ChartData = {
            id: 'cash_flow',
            title: 'Cash Flow Overview',
            chartType: 'bar_chart',
            data: {
                labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4'],
                datasets: [
                    { label: 'Inflows', data: [10000, 15000, 12000, 18000] },
                    { label: 'Outflows', data: [8000, 12000, 15000, 10000] }
                ]
            }
        };

        const expenseByCategory: ChartData = {
            id: 'expense_categories',
            title: 'Expenses by Category',
            chartType: 'pie_chart',
            data: {
                labels: ['Travel', 'Meals', 'Office', 'Software', 'Other'],
                datasets: [
                    { label: 'Expenses', data: [2500, 1200, 800, 3500, 1000] }
                ]
            }
        };

        const revenueVsExpenses: ChartData = {
            id: 'revenue_expenses',
            title: 'Revenue vs Expenses',
            chartType: 'line_chart',
            data: {
                labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
                datasets: [
                    { label: 'Revenue', data: [50000, 55000, 48000, 62000, 58000, 65000] },
                    { label: 'Expenses', data: [35000, 38000, 42000, 40000, 45000, 43000] }
                ]
            }
        };

        return [cashFlowChart, expenseByCategory, revenueVsExpenses];
    }
}

export const dashboardService = new DashboardService();
