/**
 * Grant & Deadline Tracker
 * Tracks funding applications, deadlines, and status
 */

export interface Deadline {
  id: string;
  name: string;
  type: 'application' | 'registration' | 'follow-up' | 'document' | 'meeting';
  dueDate: Date;
  priority: 'critical' | 'high' | 'medium' | 'low';
  status: 'pending' | 'in-progress' | 'submitted' | 'completed' | 'missed';
  notes?: string;
  linkedApplicationId?: string;
}

export interface FundingApplication {
  id: string;
  name: string;
  organization: string;
  type: 'grant' | 'loan' | 'accelerator' | 'certification' | 'contract';
  amount?: { min?: number; max?: number };
  status: 'researching' | 'preparing' | 'submitted' | 'under-review' | 'approved' | 'rejected' | 'withdrawn';
  applicationDate?: Date;
  deadlines: Deadline[];
  requirements: string[];
  documentsNeeded: string[];
  documentsSubmitted: string[];
  contacts: { name: string; email?: string; phone?: string; role?: string }[];
  notes: string[];
  url?: string;
  portal?: string;
}

export class GrantTracker {
  private applications: Map<string, FundingApplication> = new Map();
  private deadlines: Map<string, Deadline> = new Map();

  constructor(initialData?: { applications?: FundingApplication[]; deadlines?: Deadline[] }) {
    if (initialData?.applications) {
      initialData.applications.forEach(app => this.applications.set(app.id, app));
    }
    if (initialData?.deadlines) {
      initialData.deadlines.forEach(d => this.deadlines.set(d.id, d));
    }
  }

  // Application Management
  addApplication(app: FundingApplication): void {
    this.applications.set(app.id, app);
    app.deadlines.forEach(d => this.deadlines.set(d.id, d));
  }

  updateApplication(id: string, updates: Partial<FundingApplication>): FundingApplication | null {
    const app = this.applications.get(id);
    if (!app) return null;
    const updated = { ...app, ...updates };
    this.applications.set(id, updated);
    return updated;
  }

  getApplication(id: string): FundingApplication | undefined {
    return this.applications.get(id);
  }

  getAllApplications(): FundingApplication[] {
    return Array.from(this.applications.values());
  }

  getApplicationsByStatus(status: FundingApplication['status']): FundingApplication[] {
    return this.getAllApplications().filter(a => a.status === status);
  }

  getApplicationsByType(type: FundingApplication['type']): FundingApplication[] {
    return this.getAllApplications().filter(a => a.type === type);
  }

  // Deadline Management
  addDeadline(deadline: Deadline): void {
    this.deadlines.set(deadline.id, deadline);
  }

  updateDeadline(id: string, updates: Partial<Deadline>): Deadline | null {
    const deadline = this.deadlines.get(id);
    if (!deadline) return null;
    const updated = { ...deadline, ...updates };
    this.deadlines.set(id, updated);
    return updated;
  }

  getAllDeadlines(): Deadline[] {
    return Array.from(this.deadlines.values());
  }

  getUpcomingDeadlines(days: number = 30): Deadline[] {
    const now = new Date();
    const future = new Date(now.getTime() + days * 24 * 60 * 60 * 1000);
    return this.getAllDeadlines()
      .filter(d => d.status === 'pending' || d.status === 'in-progress')
      .filter(d => d.dueDate >= now && d.dueDate <= future)
      .sort((a, b) => a.dueDate.getTime() - b.dueDate.getTime());
  }

  getOverdueDeadlines(): Deadline[] {
    const now = new Date();
    return this.getAllDeadlines()
      .filter(d => d.status === 'pending' || d.status === 'in-progress')
      .filter(d => d.dueDate < now)
      .sort((a, b) => a.dueDate.getTime() - b.dueDate.getTime());
  }

  getCriticalDeadlines(): Deadline[] {
    return this.getUpcomingDeadlines(7).filter(d => d.priority === 'critical' || d.priority === 'high');
  }

  // Reports
  getSummary(): {
    total: number;
    byStatus: Record<string, number>;
    byType: Record<string, number>;
    upcomingDeadlines: number;
    overdueDeadlines: number;
  } {
    const apps = this.getAllApplications();
    const byStatus: Record<string, number> = {};
    const byType: Record<string, number> = {};

    apps.forEach(app => {
      byStatus[app.status] = (byStatus[app.status] || 0) + 1;
      byType[app.type] = (byType[app.type] || 0) + 1;
    });

    return {
      total: apps.length,
      byStatus,
      byType,
      upcomingDeadlines: this.getUpcomingDeadlines(30).length,
      overdueDeadlines: this.getOverdueDeadlines().length
    };
  }

  getPipelineValue(): { potential: number; submitted: number; approved: number } {
    const apps = this.getAllApplications();
    let potential = 0, submitted = 0, approved = 0;

    apps.forEach(app => {
      const max = app.amount?.max || app.amount?.min || 0;
      if (app.status === 'researching' || app.status === 'preparing') {
        potential += max;
      } else if (app.status === 'submitted' || app.status === 'under-review') {
        submitted += max;
      } else if (app.status === 'approved') {
        approved += max;
      }
    });

    return { potential, submitted, approved };
  }

  // Serialization
  toJSON(): { applications: FundingApplication[]; deadlines: Deadline[] } {
    return {
      applications: this.getAllApplications(),
      deadlines: this.getAllDeadlines()
    };
  }

  static fromJSON(data: { applications: FundingApplication[]; deadlines: Deadline[] }): GrantTracker {
    // Convert date strings back to Date objects
    const apps = data.applications.map(app => ({
      ...app,
      applicationDate: app.applicationDate ? new Date(app.applicationDate) : undefined,
      deadlines: app.deadlines.map(d => ({ ...d, dueDate: new Date(d.dueDate) }))
    }));
    const deadlines = data.deadlines.map(d => ({ ...d, dueDate: new Date(d.dueDate) }));
    return new GrantTracker({ applications: apps, deadlines });
  }
}

// Pre-populated with current Magnolia Cloud applications
export function createMagnoliaGrantTracker(): GrantTracker {
  const tracker = new GrantTracker();

  // NEC Accelerator (Submitted)
  tracker.addApplication({
    id: 'nec-accelerator-2026',
    name: 'Nashville EC Accelerator Program',
    organization: 'Nashville Entrepreneur Center',
    type: 'accelerator',
    amount: { min: 0, max: 0 },
    status: 'submitted',
    applicationDate: new Date('2026-01-08'),
    deadlines: [
      {
        id: 'nec-app-deadline',
        name: 'NEC Application Deadline',
        type: 'application',
        dueDate: new Date('2026-01-09'),
        priority: 'critical',
        status: 'completed',
        linkedApplicationId: 'nec-accelerator-2026'
      }
    ],
    requirements: ['Online application', 'Business description', 'Founder background'],
    documentsNeeded: [],
    documentsSubmitted: ['Online application form'],
    contacts: [],
    notes: ['Submitted 2026-01-08', 'Confirmation email received'],
    url: 'https://www.ec.co/accelerator',
    portal: 'Nashville EC'
  });

  // SAM.gov Registration (Submitted)
  tracker.addApplication({
    id: 'sam-gov-2026',
    name: 'SAM.gov Entity Registration',
    organization: 'U.S. General Services Administration',
    type: 'certification',
    status: 'submitted',
    applicationDate: new Date('2026-01-08'),
    deadlines: [
      {
        id: 'sam-activation',
        name: 'SAM.gov Activation Expected',
        type: 'follow-up',
        dueDate: new Date('2026-01-18'),
        priority: 'high',
        status: 'pending',
        notes: '7-10 business days from submission',
        linkedApplicationId: 'sam-gov-2026'
      }
    ],
    requirements: ['EIN', 'UEI', 'Bank account', 'NAICS codes'],
    documentsNeeded: [],
    documentsSubmitted: ['Entity registration form', 'Banking information'],
    contacts: [],
    notes: ['UEI: QP29PKEBT8F4', 'Waiting for IRS validation'],
    url: 'https://sam.gov',
    portal: 'SAM.gov'
  });

  // VetCert (Blocked)
  tracker.addApplication({
    id: 'vetcert-sdvosb-2026',
    name: 'SBA VetCert SDVOSB Certification',
    organization: 'Small Business Administration',
    type: 'certification',
    status: 'preparing',
    deadlines: [
      {
        id: 'vetcert-after-sam',
        name: 'VetCert Application (after SAM.gov)',
        type: 'application',
        dueDate: new Date('2026-01-20'),
        priority: 'high',
        status: 'pending',
        notes: 'Blocked until SAM.gov activated',
        linkedApplicationId: 'vetcert-sdvosb-2026'
      }
    ],
    requirements: ['SAM.gov active registration', 'DD-214', 'Proof of ownership', 'VA disability documentation'],
    documentsNeeded: ['DD-214', 'Operating Agreement', 'VA disability letter'],
    documentsSubmitted: [],
    contacts: [],
    notes: ['Blocked by SAM.gov activation'],
    url: 'https://veterans.certify.sba.gov',
    portal: 'MySBA Certifications'
  });

  // LendTN
  tracker.addApplication({
    id: 'lendtn-2026',
    name: 'LendTN Loan Program',
    organization: 'Tennessee Department of Economic and Community Development',
    type: 'loan',
    amount: { max: 350000 },
    status: 'researching',
    deadlines: [],
    requirements: ['Business plan', 'Financial statements', 'Use of funds'],
    documentsNeeded: ['Business plan', 'Financial projections', 'Personal financial statement'],
    documentsSubmitted: [],
    contacts: [],
    notes: ['User indicated will complete later'],
    url: 'https://www.tn.gov/ecd/small-business/lendtn.html',
    portal: 'LendTN'
  });

  return tracker;
}
