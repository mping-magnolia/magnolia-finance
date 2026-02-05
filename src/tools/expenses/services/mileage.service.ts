import { v4 as uuidv4 } from 'uuid';
import { getDatabase } from '../../../shared/utils/database.service';
import {
  MileageRecord,
  CreateMileageRecordRequest,
  UpdateMileageRecordRequest,
  MileageSummary,
  DEFAULT_MILEAGE_RATE,
  VehicleType
} from '../interfaces';
import { ServiceResult } from '../../../shared/interfaces';

export class MileageService {
  private db = getDatabase();

  async createMileageRecord(request: CreateMileageRecordRequest): Promise<ServiceResult<MileageRecord>> {
    try {
      const id = uuidv4();
      const now = new Date().toISOString();

      const distanceKm = request.distanceMiles * 1.60934;
      const mileageRate = request.mileageRate || DEFAULT_MILEAGE_RATE;
      const reimbursementAmount = request.distanceMiles * mileageRate;

      const stmt = this.db.prepare(`
        INSERT INTO mileage_records (id, employee_id, trip_date, start_location, end_location, distance_miles, distance_km, trip_purpose, vehicle_type, mileage_rate, reimbursement_amount, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `);

      stmt.run(
        id,
        request.employeeId,
        request.tripDate.toISOString(),
        request.startLocation || null,
        request.endLocation || null,
        request.distanceMiles,
        distanceKm,
        request.tripPurpose || null,
        request.vehicleType || 'personal',
        mileageRate,
        reimbursementAmount,
        now
      );

      const record = this.getMileageRecordById(id);
      return { success: true, data: record! };
    } catch (error) {
      return { success: false, error: (error as Error).message, code: 'MILEAGE_RECORD_CREATE_ERROR' };
    }
  }

  getMileageRecordById(id: string): MileageRecord | null {
    const stmt = this.db.prepare('SELECT * FROM mileage_records WHERE id = ?');
    const row = stmt.get(id) as Record<string, unknown> | undefined;

    if (!row) return null;

    return this.mapRowToMileageRecord(row);
  }

  getMileageRecordsByEmployee(employeeId: string, startDate?: Date, endDate?: Date): MileageRecord[] {
    let query = 'SELECT * FROM mileage_records WHERE employee_id = ?';
    const params: unknown[] = [employeeId];

    if (startDate) {
      query += ' AND trip_date >= ?';
      params.push(startDate.toISOString());
    }
    if (endDate) {
      query += ' AND trip_date <= ?';
      params.push(endDate.toISOString());
    }

    query += ' ORDER BY trip_date DESC, created_at DESC';

    const stmt = this.db.prepare(query);
    const rows = stmt.all(...params) as Record<string, unknown>[];

    return rows.map(row => this.mapRowToMileageRecord(row));
  }

  async updateMileageRecord(id: string, request: UpdateMileageRecordRequest): Promise<ServiceResult<MileageRecord>> {
    try {
      const existing = this.getMileageRecordById(id);
      if (!existing) {
        return { success: false, error: 'Mileage record not found', code: 'MILEAGE_RECORD_NOT_FOUND' };
      }

      const updates: string[] = [];
      const values: unknown[] = [];

      if (request.startLocation !== undefined) {
        updates.push('start_location = ?');
        values.push(request.startLocation);
      }
      if (request.endLocation !== undefined) {
        updates.push('end_location = ?');
        values.push(request.endLocation);
      }
      if (request.distanceMiles !== undefined) {
        const distanceKm = request.distanceMiles * 1.60934;
        const reimbursementAmount = request.distanceMiles * existing.mileageRate;

        updates.push('distance_miles = ?');
        values.push(request.distanceMiles);
        updates.push('distance_km = ?');
        values.push(distanceKm);
        updates.push('reimbursement_amount = ?');
        values.push(reimbursementAmount);
      }
      if (request.tripPurpose !== undefined) {
        updates.push('trip_purpose = ?');
        values.push(request.tripPurpose);
      }

      if (updates.length === 0) {
        return { success: true, data: existing };
      }

      const stmt = this.db.prepare(`
        UPDATE mileage_records SET ${updates.join(', ')} WHERE id = ?
      `);

      stmt.run(...values, id);

      const record = this.getMileageRecordById(id);
      return { success: true, data: record! };
    } catch (error) {
      return { success: false, error: (error as Error).message, code: 'MILEAGE_RECORD_UPDATE_ERROR' };
    }
  }

  async deleteMileageRecord(id: string): Promise<ServiceResult<void>> {
    try {
      const stmt = this.db.prepare('DELETE FROM mileage_records WHERE id = ?');
      stmt.run(id);

      return { success: true };
    } catch (error) {
      return { success: false, error: (error as Error).message, code: 'MILEAGE_RECORD_DELETE_ERROR' };
    }
  }

  getMileageSummary(employeeId: string, startDate: Date, endDate: Date): MileageSummary {
    const records = this.getMileageRecordsByEmployee(employeeId, startDate, endDate);

    const byVehicleType: Record<string, { miles: number; reimbursement: number }> = {
      personal: { miles: 0, reimbursement: 0 },
      company: { miles: 0, reimbursement: 0 },
      rental: { miles: 0, reimbursement: 0 },
      public_transit: { miles: 0, reimbursement: 0 }
    };

    let totalMiles = 0;
    let totalReimbursement = 0;

    for (const record of records) {
      totalMiles += record.distanceMiles;
      totalReimbursement += record.reimbursementAmount;

      if (!byVehicleType[record.vehicleType]) {
        byVehicleType[record.vehicleType] = { miles: 0, reimbursement: 0 };
      }
      byVehicleType[record.vehicleType].miles += record.distanceMiles;
      byVehicleType[record.vehicleType].reimbursement += record.reimbursementAmount;
    }

    return {
      employeeId,
      periodStart: startDate,
      periodEnd: endDate,
      totalMiles,
      totalReimbursement,
      tripCount: records.length,
      byVehicleType: byVehicleType as Record<VehicleType, { miles: number; reimbursement: number }>
    };
  }

  async bulkCreateMileageRecords(requests: CreateMileageRecordRequest[]): Promise<ServiceResult<MileageRecord[]>> {
    try {
      const records: MileageRecord[] = [];
      const now = new Date().toISOString();

      for (const request of requests) {
        const id = uuidv4();
        const distanceKm = request.distanceMiles * 1.60934;
        const mileageRate = request.mileageRate || DEFAULT_MILEAGE_RATE;
        const reimbursementAmount = request.distanceMiles * mileageRate;

        const stmt = this.db.prepare(`
          INSERT INTO mileage_records (id, employee_id, trip_date, start_location, end_location, distance_miles, distance_km, trip_purpose, vehicle_type, mileage_rate, reimbursement_amount, created_at)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `);

        stmt.run(
          id,
          request.employeeId,
          request.tripDate.toISOString(),
          request.startLocation || null,
          request.endLocation || null,
          request.distanceMiles,
          distanceKm,
          request.tripPurpose || null,
          request.vehicleType || 'personal',
          mileageRate,
          reimbursementAmount,
          now
        );

        const record = this.getMileageRecordById(id);
        if (record) records.push(record);
      }

      return { success: true, data: records };
    } catch (error) {
      return { success: false, error: (error as Error).message, code: 'MILEAGE_BULK_CREATE_ERROR' };
    }
  }

  private mapRowToMileageRecord(row: Record<string, unknown>): MileageRecord {
    return {
      id: row.id as string,
      employeeId: row.employee_id as string,
      tripDate: new Date(row.trip_date as string),
      startLocation: row.start_location as string | null,
      endLocation: row.end_location as string | null,
      distanceMiles: row.distance_miles as number,
      distanceKm: row.distance_km as number,
      tripPurpose: row.trip_purpose as string | null,
      vehicleType: row.vehicle_type as 'personal' | 'company' | 'rental' | 'public_transit',
      mileageRate: row.mileage_rate as number,
      reimbursementAmount: row.reimbursement_amount as number,
      createdAt: new Date(row.created_at as string)
    };
  }
}

export const mileageService = new MileageService();
