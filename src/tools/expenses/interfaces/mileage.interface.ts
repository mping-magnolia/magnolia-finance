export type VehicleType = 'personal' | 'company' | 'rental' | 'public_transit';

export interface MileageRecord {
  id: string;
  employeeId: string;
  tripDate: Date;
  startLocation: string | null;
  endLocation: string | null;
  distanceMiles: number;
  distanceKm: number;
  tripPurpose: string | null;
  vehicleType: VehicleType;
  mileageRate: number;
  reimbursementAmount: number;
  createdAt: Date;
}

export interface CreateMileageRecordRequest {
  employeeId: string;
  tripDate: Date;
  startLocation?: string;
  endLocation?: string;
  distanceMiles: number;
  tripPurpose?: string;
  vehicleType?: VehicleType;
  mileageRate?: number;
}

export interface UpdateMileageRecordRequest {
  startLocation?: string;
  endLocation?: string;
  distanceMiles?: number;
  tripPurpose?: string;
}

export interface MileageSummary {
  employeeId: string;
  periodStart: Date;
  periodEnd: Date;
  totalMiles: number;
  totalReimbursement: number;
  tripCount: number;
  byVehicleType: Record<VehicleType, { miles: number; reimbursement: number }>;
}

export const DEFAULT_MILEAGE_RATE = 0.67;
