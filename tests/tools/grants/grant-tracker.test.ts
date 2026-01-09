import { describe, it, expect, beforeEach } from 'vitest';
import { GrantTracker, createMagnoliaGrantTracker, type FundingApplication, type Deadline } from '../../../src/tools/grants/grant-tracker';

describe('GrantTracker', () => {
  let tracker: GrantTracker;

  beforeEach(() => {
    tracker = new GrantTracker();
  });

  describe('Application Management', () => {
    it('should add and retrieve applications', () => {
      const app: FundingApplication = {
        id: 'test-app',
        name: 'Test Application',
        organization: 'Test Org',
        type: 'grant',
        status: 'researching',
        deadlines: [],
        requirements: [],
        documentsNeeded: [],
        documentsSubmitted: [],
        contacts: [],
        notes: []
      };

      tracker.addApplication(app);
      expect(tracker.getApplication('test-app')).toEqual(app);
    });

    it('should update applications', () => {
      const app: FundingApplication = {
        id: 'test-app',
        name: 'Test Application',
        organization: 'Test Org',
        type: 'grant',
        status: 'researching',
        deadlines: [],
        requirements: [],
        documentsNeeded: [],
        documentsSubmitted: [],
        contacts: [],
        notes: []
      };

      tracker.addApplication(app);
      const updated = tracker.updateApplication('test-app', { status: 'submitted' });
      
      expect(updated?.status).toBe('submitted');
      expect(tracker.getApplication('test-app')?.status).toBe('submitted');
    });

    it('should get applications by status', () => {
      tracker.addApplication({
        id: 'app1',
        name: 'App 1',
        organization: 'Org',
        type: 'grant',
        status: 'researching',
        deadlines: [],
        requirements: [],
        documentsNeeded: [],
        documentsSubmitted: [],
        contacts: [],
        notes: []
      });

      tracker.addApplication({
        id: 'app2',
        name: 'App 2',
        organization: 'Org',
        type: 'loan',
        status: 'submitted',
        deadlines: [],
        requirements: [],
        documentsNeeded: [],
        documentsSubmitted: [],
        contacts: [],
        notes: []
      });

      const researching = tracker.getApplicationsByStatus('researching');
      expect(researching).toHaveLength(1);
      expect(researching[0].id).toBe('app1');
    });

    it('should get applications by type', () => {
      tracker.addApplication({
        id: 'app1',
        name: 'Grant App',
        organization: 'Org',
        type: 'grant',
        status: 'researching',
        deadlines: [],
        requirements: [],
        documentsNeeded: [],
        documentsSubmitted: [],
        contacts: [],
        notes: []
      });

      tracker.addApplication({
        id: 'app2',
        name: 'Loan App',
        organization: 'Org',
        type: 'loan',
        status: 'researching',
        deadlines: [],
        requirements: [],
        documentsNeeded: [],
        documentsSubmitted: [],
        contacts: [],
        notes: []
      });

      const grants = tracker.getApplicationsByType('grant');
      expect(grants).toHaveLength(1);
      expect(grants[0].id).toBe('app1');
    });
  });

  describe('Deadline Management', () => {
    it('should get upcoming deadlines', () => {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);

      const nextMonth = new Date();
      nextMonth.setDate(nextMonth.getDate() + 45);

      tracker.addDeadline({
        id: 'd1',
        name: 'Tomorrow Deadline',
        type: 'application',
        dueDate: tomorrow,
        priority: 'high',
        status: 'pending'
      });

      tracker.addDeadline({
        id: 'd2',
        name: 'Next Month Deadline',
        type: 'application',
        dueDate: nextMonth,
        priority: 'medium',
        status: 'pending'
      });

      const upcoming = tracker.getUpcomingDeadlines(30);
      expect(upcoming).toHaveLength(1);
      expect(upcoming[0].id).toBe('d1');
    });

    it('should get overdue deadlines', () => {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);

      tracker.addDeadline({
        id: 'd1',
        name: 'Overdue Deadline',
        type: 'application',
        dueDate: yesterday,
        priority: 'high',
        status: 'pending'
      });

      const overdue = tracker.getOverdueDeadlines();
      expect(overdue).toHaveLength(1);
      expect(overdue[0].id).toBe('d1');
    });

    it('should get critical deadlines within 7 days', () => {
      const inThreeDays = new Date();
      inThreeDays.setDate(inThreeDays.getDate() + 3);

      const inTenDays = new Date();
      inTenDays.setDate(inTenDays.getDate() + 10);

      tracker.addDeadline({
        id: 'd1',
        name: 'Critical Soon',
        type: 'application',
        dueDate: inThreeDays,
        priority: 'critical',
        status: 'pending'
      });

      tracker.addDeadline({
        id: 'd2',
        name: 'Critical Later',
        type: 'application',
        dueDate: inTenDays,
        priority: 'critical',
        status: 'pending'
      });

      const critical = tracker.getCriticalDeadlines();
      expect(critical).toHaveLength(1);
      expect(critical[0].id).toBe('d1');
    });
  });

  describe('Reports', () => {
    it('should generate summary', () => {
      tracker.addApplication({
        id: 'app1',
        name: 'App 1',
        organization: 'Org',
        type: 'grant',
        status: 'researching',
        deadlines: [],
        requirements: [],
        documentsNeeded: [],
        documentsSubmitted: [],
        contacts: [],
        notes: []
      });

      tracker.addApplication({
        id: 'app2',
        name: 'App 2',
        organization: 'Org',
        type: 'loan',
        status: 'submitted',
        deadlines: [],
        requirements: [],
        documentsNeeded: [],
        documentsSubmitted: [],
        contacts: [],
        notes: []
      });

      const summary = tracker.getSummary();
      expect(summary.total).toBe(2);
      expect(summary.byStatus['researching']).toBe(1);
      expect(summary.byStatus['submitted']).toBe(1);
      expect(summary.byType['grant']).toBe(1);
      expect(summary.byType['loan']).toBe(1);
    });

    it('should calculate pipeline value', () => {
      tracker.addApplication({
        id: 'app1',
        name: 'Potential Grant',
        organization: 'Org',
        type: 'grant',
        amount: { max: 50000 },
        status: 'researching',
        deadlines: [],
        requirements: [],
        documentsNeeded: [],
        documentsSubmitted: [],
        contacts: [],
        notes: []
      });

      tracker.addApplication({
        id: 'app2',
        name: 'Submitted Loan',
        organization: 'Org',
        type: 'loan',
        amount: { max: 100000 },
        status: 'submitted',
        deadlines: [],
        requirements: [],
        documentsNeeded: [],
        documentsSubmitted: [],
        contacts: [],
        notes: []
      });

      tracker.addApplication({
        id: 'app3',
        name: 'Approved Grant',
        organization: 'Org',
        type: 'grant',
        amount: { max: 25000 },
        status: 'approved',
        deadlines: [],
        requirements: [],
        documentsNeeded: [],
        documentsSubmitted: [],
        contacts: [],
        notes: []
      });

      const pipeline = tracker.getPipelineValue();
      expect(pipeline.potential).toBe(50000);
      expect(pipeline.submitted).toBe(100000);
      expect(pipeline.approved).toBe(25000);
    });
  });

  describe('Serialization', () => {
    it('should serialize and deserialize correctly', () => {
      const app: FundingApplication = {
        id: 'test-app',
        name: 'Test Application',
        organization: 'Test Org',
        type: 'grant',
        status: 'submitted',
        applicationDate: new Date('2026-01-08'),
        deadlines: [{
          id: 'd1',
          name: 'Deadline',
          type: 'application',
          dueDate: new Date('2026-01-15'),
          priority: 'high',
          status: 'pending'
        }],
        requirements: ['Req 1'],
        documentsNeeded: ['Doc 1'],
        documentsSubmitted: ['Doc 2'],
        contacts: [{ name: 'John', email: 'john@test.com' }],
        notes: ['Note 1']
      };

      tracker.addApplication(app);
      const json = tracker.toJSON();
      const restored = GrantTracker.fromJSON(json);

      const restoredApp = restored.getApplication('test-app');
      expect(restoredApp?.name).toBe('Test Application');
      expect(restoredApp?.applicationDate).toBeInstanceOf(Date);
      expect(restoredApp?.deadlines[0].dueDate).toBeInstanceOf(Date);
    });
  });

  describe('Magnolia Pre-populated Tracker', () => {
    it('should create tracker with Magnolia applications', () => {
      const magnoliaTracker = createMagnoliaGrantTracker();
      const apps = magnoliaTracker.getAllApplications();
      
      expect(apps.length).toBeGreaterThan(0);
      expect(magnoliaTracker.getApplication('nec-accelerator-2026')).toBeDefined();
      expect(magnoliaTracker.getApplication('sam-gov-2026')).toBeDefined();
    });

    it('should have NEC accelerator as submitted', () => {
      const magnoliaTracker = createMagnoliaGrantTracker();
      const nec = magnoliaTracker.getApplication('nec-accelerator-2026');
      
      expect(nec?.status).toBe('submitted');
      expect(nec?.organization).toBe('Nashville Entrepreneur Center');
    });
  });
});
