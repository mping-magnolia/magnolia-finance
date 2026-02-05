import fs from 'fs';
import path from 'path';
import { getDatabase } from '../shared/utils/database.service';

export function initializeDatabase(): void {
    const db = getDatabase();
    const schemaPath = path.join(__dirname, 'schema.sql');
    
    if (!fs.existsSync(schemaPath)) {
        console.error('Schema file not found:', schemaPath);
        return;
    }
    
    const schema = fs.readFileSync(schemaPath, 'utf-8');
    
    try {
        db.exec(schema);
        console.log('Database schema initialized successfully');
    } catch (error) {
        console.error('Error initializing database schema:', error);
        throw error;
    }
}

export function runMigrations(): void {
    console.log('Running database migrations...');
    initializeDatabase();
}

if (require.main === module) {
    runMigrations();
}
