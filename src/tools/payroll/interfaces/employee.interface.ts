export type EmploymentStatus = 'active' | 'inactive' | 'terminated' | 'on_leave';

export type EmploymentType = 'full_time' | 'part_time' | 'contractor' | 'intern';

export type PayFrequency = 'weekly' | 'biweekly' | 'semimonthly' | 'monthly';

export type PayType = 'salary' | 'hourly' | 'commission' | 'mixed';

export type FilingStatus = 'single' | 'married_filing_jointly' | 'married_filing_separately' | 'head_of_household';

export interface Employee {
  id: string;
  employeeNumber: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string | null;
  dateOfBirth: Date | null;
  hireDate: Date;
  terminationDate: Date | null;
  status: EmploymentStatus;
  employmentType: EmploymentType;
  departmentId: string | null;
  jobTitle: string | null;
  managerId: string | null;
  payFrequency: PayFrequency;
  payType: PayType;
  regularPayRate: number | null;
  hourlyPayRate: number | null;
  overtimeEligible: boolean;
  overtimeRateMultiplier: number;
  filingStatus: FilingStatus;
  allowances: number;
  additionalWithholding: number;
  directDepositInfo: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateEmployeeRequest {
  employeeNumber: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  dateOfBirth?: Date;
  hireDate: Date;
  employmentType: EmploymentType;
  departmentId?: string;
  jobTitle?: string;
  managerId?: string;
  payFrequency: PayFrequency;
  payType: PayType;
  regularPayRate?: number;
  hourlyPayRate?: number;
  overtimeEligible?: boolean;
  filingStatus?: FilingStatus;
}

export interface UpdateEmployeeRequest {
  firstName?: string;
  lastName?: string;
  email?: string;
  phone?: string;
  status?: EmploymentStatus;
  employmentType?: EmploymentType;
  departmentId?: string;
  jobTitle?: string;
  managerId?: string;
  payFrequency?: PayFrequency;
  payType?: PayType;
  regularPayRate?: number;
  hourlyPayRate?: number;
  filingStatus?: FilingStatus;
  additionalWithholding?: number;
}
