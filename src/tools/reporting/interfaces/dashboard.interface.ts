export interface DashboardWidget {
  id: string;
  widgetType: WidgetType;
  title: string;
  position: { x: number; y: number; w: number; h: number };
  config: Record<string, unknown>;
  isVisible: boolean;
  refreshInterval: number;
}

export type WidgetType = 'kpi_card' | 'line_chart' | 'bar_chart' | 'pie_chart' | 'table' | 'gauge' | 'treemap' | 'funnel';

export interface KPIValue {
  id: string;
  name: string;
  value: number;
  previousValue: number;
  change: number;
  changePercent: number;
  trend: 'up' | 'down' | 'stable';
  format: 'currency' | 'percentage' | 'number';
  target?: number;
}

export interface DashboardSummary {
  organizationId: string;
  asOfDate: Date;
  kpis: KPIValue[];
  recentActivity: ActivityItem[];
  alerts: AlertItem[];
  charts: ChartData[];
}

export interface ActivityItem {
  id: string;
  type: string;
  description: string;
  entityType: string;
  entityId: string;
  userId: string;
  userName: string;
  timestamp: Date;
}

export interface AlertItem {
  id: string;
  severity: 'info' | 'warning' | 'critical';
  title: string;
  message: string;
  entityType: string;
  entityId: string;
  isRead: boolean;
  createdAt: Date;
}

export interface ChartData {
  id: string;
  title: string;
  chartType: WidgetType;
  data: { labels: string[]; datasets: { label: string; data: number[] }[] };
  config?: Record<string, unknown>;
}

export interface UpdateDashboardRequest {
  widgets?: DashboardWidget[];
  layout?: { x: number; y: number; w: number; h: number }[];
}
