import { v4 as uuidv4 } from 'uuid';
import { getDatabase } from '../../../shared/utils/database.service';
import {
  Employee,
  EmploymentStatus,
  CreateEmployeeRequest,
  UpdateEmployeeRequest
} from '../interfaces';
import { ServiceResult } from '../../../shared/interfaces';

export class EmployeeService {
  private db = getDatabase();

  async createEmployee(request: CreateEmployeeRequest): Promise<ServiceResult<Employee>> {
    try {
      const id = uuidv4();
      const now = new Date().toISOString();

      const stmt = this.db.prepare(`
        INSERT INTO employees (id, employee_number, first_name, last_name, email, phone, date_of_birth, hire_date, status, employment_type, department_id, job_title, manager_id, pay_frequency, pay_type, regular_pay_rate, hourly_pay_rate, overtime_eligible, overtime_rate_multiplier, filing_status, allowances, additional_withholding, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'active', ?, ?, ?, ?, ?, ?, ?, ?, 0, 1.5, 'single', 0, 0, ?, ?)
      `);

      stmt.run(
        id,
        request.employeeNumber,
        request.firstName,
        request.lastName,
        request.email,
        request.phone || null,
        request.dateOfBirth?.toISOString() || null,
        request.hireDate.toISOString(),
        request.employmentType,
        request.departmentId || null,
        request.jobTitle || null,
        request.managerId || null,
        request.payFrequency,
        request.payType,
        request.regularPayRate || null,
        request.hourlyPayRate || null,
        now,
        now
      );

      const employee = this.getEmployeeById(id);
      return { success: true, data: employee! };
    } catch (error) {
      return { success: false, error: (error as Error).message, code: 'EMPLOYEE_CREATE_ERROR' };
    }
  }

  getEmployeeById(id: string): Employee | null {
    const stmt = this.db.prepare('SELECT * FROM employees WHERE id = ?');
    const row = stmt.get(id) as Record<string, unknown> | undefined;

    if (!row) return null;

    return this.mapRowToEmployee(row);
  }

  getEmployeeByNumber(employeeNumber: string): Employee | null {
    const stmt = this.db.prepare('SELECT * FROM employees WHERE employee_number = ?');
    const row = stmt.get(employeeNumber) as Record<string, unknown> | undefined;

    if (!row) return null;

    return this.mapRowToEmployee(row);
  }

  getEmployees(filters?: { status?: EmploymentStatus; departmentId?: string }): Employee[] {
    let query = 'SELECT * FROM employees WHERE 1=1';
    const params: unknown[] = [];

    if (filters?.status) {
      query += ' AND status = ?';
      params.push(filters.status);
    }
    if (filters?.departmentId) {
      query += ' AND department_id = ?';
      params.push(filters.departmentId);
    }

    query += ' ORDER BY last_name, first_name';

    const stmt = this.db.prepare(query);
    const rows = stmt.all(...params) as Record<string, unknown>[];

    return rows.map(row => this.mapRowToEmployee(row));
  }

  async updateEmployee(id: string, request: UpdateEmployeeRequest): Promise<ServiceResult<Employee>> {
    try {
      const existing = this.getEmployeeById(id);
      if (!existing) {
        return { success: false, error: 'Employee not found', code: 'EMPLOYEE_NOT_FOUND' };
      }

      const updates: string[] = [];
      const values: unknown[] = [];

      if (request.firstName !== undefined) { updates.push('first_name = ?'); values.push(request.firstName); }
      if (request.lastName !== undefined) { updates.push('last_name = ?'); values.push(request.lastName); }
      if (request.email !== undefined) { updates.push('email = ?'); values.push(request.email); }
      if (request.phone !== undefined) { updates.push('phone = ?'); values.push(request.phone); }
      if (request.status !== undefined) { updates.push('status = ?'); values.push(request.status); }
      if (request.employmentType !== undefined) { updates.push('employment_type = ?'); values.push(request.employmentType); }
      if (request.departmentId !== undefined) { updates.push('department_id = ?'); values.push(request.departmentId); }
      if (request.jobTitle !== undefined) { updates.push('job_title = ?'); values.push(request.jobTitle); }
      if (request.managerId !== undefined) { updates.push('manager_id = ?'); values.push(request.managerId); }
      if (request.payFrequency !== undefined) { updates.push('pay_frequency = ?'); values.push(request.payFrequency); }
      if (request.payType !== undefined) { updates.push('pay_type = ?'); values.push(request.payType); }
      if (request.regularPayRate !== undefined) { updates.push('regular_pay_rate = ?'); values.push(request.regularPayRate); }
      if (request.hourlyPayRate !== undefined) { updates.push('hourly_pay_rate = ?'); values.push(request.hourlyPayRate); }
      if (request.filingStatus !== undefined) { updates.push('filing_status = ?'); values.push(request.filingStatus); }
      if (request.additionalWithholding !== undefined) { updates.push('additional_withholding = ?'); values.push(request.additionalWithholding); }

      if (updates.length === 0) {
        return { success: true, data: existing };
      }

      updates.push('updated_at = ?');
      values.push(new Date().toISOString());
      values.push(id);

      const stmt = this.db.prepare(`UPDATE employees SET ${updates.join(', ')} WHERE id = ?`);
      stmt.run(...values);

      const employee = this.getEmployeeById(id);
      return { success: true, data: employee! };
    } catch (error) {
      return { success: false, error: (error as Error).message, code: 'EMPLOYEE_UPDATE_ERROR' };
    }
  }

  async terminateEmployee(id: string, terminationDate: Date): Promise<ServiceResult<Employee>> {
    try {
      const employee = this.getEmployeeById(id);
      if (!employee) {
        return { success: false, error: 'Employee not found', code: 'EMPLOYEE_NOT_FOUND' };
      }

      const stmt = this.db.prepare(`
        UPDATE employees SET status = ?, termination_date = ?, updated_at = ? WHERE id = ?
      `);

      stmt.run('terminated', terminationDate.toISOString(), new Date().toISOString(), id);

      const updated = this.getEmployeeById(id);
      return { success: true, data: updated! };
    } catch (error) {
      return { success: false, error: (error as Error).message, code: 'EMPLOYEE_TERMINATE_ERROR' };
    }
  }

  private mapRowToEmployee(row: Record<string, unknown>): Employee {
    return {
      id: row.id as string,
      employeeNumber: row.employee_number as string,
      firstName: row.first_name as string,
      lastName: row.last_name as string,
      email: row.email as string,
      phone: row.phone as string | null,
      dateOfBirth: row.date_of_birth ? new Date(row.date_of_birth as string) : null,
      hireDate: new Date(row.hire_date as string),
      terminationDate: row.termination_date ? new Date(row.termination_date as string) : null,
      status: row.status as EmploymentStatus,
      employmentType: row.employment_type as 'full_time' | 'part_time' | 'contractor' | 'intern',
      departmentId: row.department_id as string | null,
      jobTitle: row.job_title as string | null,
      managerId: row.manager_id as string | null,
      payFrequency: row.pay_frequency as 'weekly' | 'biweekly' | 'semimonthly' | 'monthly',
      payType: row.pay_type as 'salary' | 'hourly' | 'commission' | 'mixed',
      regularPayRate: row.regular_pay_rate as number | null,
      hourlyPayRate: row.hourly_pay_rate as number | null,
      overtimeEligible: (row.overtime_eligible as number) === 1,
      overtimeRateMultiplier: row.overtime_rate_multiplier as number,
      filingStatus: row.filing_status as 'single' | 'married_filing_jointly' | 'married_filing_separately' | 'head_of_household',
      allowances: row.allowances as number,
      additionalWithholding: row.additional_withholding as number,
      directDepositInfo: row.direct_deposit_info as string | null,
      createdAt: new Date(row.created_at as string),
      updatedAt: new Date(row.updated_at as string)
    };
  }
}

export const employeeService = new EmployeeService();
