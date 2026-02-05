export type ReportFormat = 'pdf' | 'excel' | 'csv' | 'json';

export interface CustomReport {
  id: string;
  name: string;
  description: string;
  queryDefinition: string;
  columns: ReportColumn[];
  filters: ReportFilter[];
  sortBy: string;
  sortOrder: 'asc' | 'desc';
  createdBy: string;
  isPublic: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface ReportColumn {
  field: string;
  label: string;
  dataType: 'string' | 'number' | 'currency' | 'date' | 'percentage';
  width: number;
  visible: boolean;
  aggregable: boolean;
  aggregationType?: 'sum' | 'avg' | 'count' | 'min' | 'max';
}

export interface ReportFilter {
  field: string;
  operator: 'eq' | 'ne' | 'gt' | 'gte' | 'lt' | 'lte' | 'contains' | 'in' | 'between';
  value: unknown;
}

export interface CreateCustomReportRequest {
  name: string;
  description?: string;
  columns: ReportColumn[];
  filters?: ReportFilter[];
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  isPublic?: boolean;
}

export interface ReportExecutionResult {
  reportId: string;
  executedAt: Date;
  totalRows: number;
  data: Record<string, unknown>[];
  summary?: Record<string, number>;
}

export interface ScheduledReport {
  id: string;
  reportId: string;
  name: string;
  schedule: string;
  recipients: string[];
  format: ReportFormat;
  lastRunAt: Date | null;
  nextRunAt: Date | null;
  isActive: boolean;
  createdBy: string;
  createdAt: Date;
}
