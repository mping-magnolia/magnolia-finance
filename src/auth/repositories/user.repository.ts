import { User } from '../interfaces/auth.interface.js';

export interface IUserRepository {
    findById(id: string): Promise<User | null>;
    findByEmail(email: string): Promise<User | null>;
    create(data: Partial<User>): Promise<User>;
    update(id: string, data: Partial<User>): Promise<User>;
    delete(id: string): Promise<void>;
    updateLastLogin(id: string, lastLoginAt: Date, lastLoginIp: string): Promise<void>;
    incrementSessionVersion(id: string): Promise<void>;
}
