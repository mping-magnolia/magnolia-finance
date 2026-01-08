/**
 * Database Connection Manager
 * 
 * SQLite database connection with support for migrations and transactions.
 * 
 * @module tools/shared/database
 */

import BetterSqlite3 from 'better-sqlite3';
import * as path from 'path';
import * as fs from 'fs';

type DatabaseType = BetterSqlite3.Database;

export interface DatabaseConfig {
  filename: string;
  readonly?: boolean;
  verbose?: boolean;
  inMemory?: boolean;
}

export interface MigrationInfo {
  version: number;
  name: string;
  appliedAt: Date;
}

/**
 * Database connection manager with migration support
 */
export class DatabaseManager {
  private db: DatabaseType | null = null;
  private config: DatabaseConfig;

  constructor(config: DatabaseConfig) {
    this.config = config;
  }

  /**
   * Initialize database connection and run migrations
   */
  initialize(): void {
    const dbPath = this.config.inMemory 
      ? ':memory:' 
      : path.resolve(this.config.filename);

    // Ensure directory exists
    if (!this.config.inMemory) {
      const dir = path.dirname(dbPath);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
    }

    this.db = new BetterSqlite3(dbPath, {
      readonly: this.config.readonly,
      verbose: this.config.verbose ? console.log : undefined,
    });

    // Enable foreign keys and WAL mode for better performance
    this.db.pragma('foreign_keys = ON');
    if (!this.config.readonly && !this.config.inMemory) {
      this.db.pragma('journal_mode = WAL');
    }

    // Create migrations table if not exists
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS _migrations (
        version INTEGER PRIMARY KEY,
        name TEXT NOT NULL,
        applied_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
      )
    `);
  }

  /**
   * Get the database instance
   */
  getDb(): DatabaseType {
    if (!this.db) {
      throw new Error('Database not initialized. Call initialize() first.');
    }
    return this.db;
  }

  /**
   * Close database connection
   */
  close(): void {
    if (this.db) {
      this.db.close();
      this.db = null;
    }
  }

  /**
   * Get current migration version
   */
  getCurrentVersion(): number {
    const db = this.getDb();
    const result = db.prepare('SELECT MAX(version) as version FROM _migrations').get() as { version: number | null };
    return result?.version ?? 0;
  }

  /**
   * Get list of applied migrations
   */
  getAppliedMigrations(): MigrationInfo[] {
    const db = this.getDb();
    const rows = db.prepare('SELECT version, name, applied_at FROM _migrations ORDER BY version').all() as Array<{
      version: number;
      name: string;
      applied_at: string;
    }>;
    
    return rows.map(row => ({
      version: row.version,
      name: row.name,
      appliedAt: new Date(row.applied_at),
    }));
  }

  /**
   * Run a migration
   */
  runMigration(version: number, name: string, sql: string): void {
    const db = this.getDb();
    
    const transaction = db.transaction(() => {
      db.exec(sql);
      db.prepare('INSERT INTO _migrations (version, name) VALUES (?, ?)').run(version, name);
    });

    transaction();
  }

  /**
   * Execute within a transaction
   */
  transaction<T>(fn: () => T): T {
    const db = this.getDb();
    return db.transaction(fn)();
  }

  /**
   * Backup database to a file
   */
  async backup(destinationPath: string): Promise<void> {
    const db = this.getDb();
    await db.backup(destinationPath);
  }

  /**
   * Execute raw SQL
   */
  exec(sql: string): void {
    this.getDb().exec(sql);
  }

  /**
   * Prepare a statement
   */
  prepare(sql: string) {
    return this.getDb().prepare(sql);
  }
}

// Singleton instance for the main database
let mainDatabase: DatabaseManager | null = null;

/**
 * Get or create the main database instance
 */
export function getDatabase(config?: DatabaseConfig): DatabaseManager {
  if (!mainDatabase) {
    const defaultConfig: DatabaseConfig = {
      filename: './data/magnolia-finance.db',
      ...config,
    };
    mainDatabase = new DatabaseManager(defaultConfig);
    mainDatabase.initialize();
  }
  return mainDatabase;
}

/**
 * Create a new in-memory database (for testing)
 */
export function createTestDatabase(): DatabaseManager {
  const db = new DatabaseManager({ filename: '', inMemory: true });
  db.initialize();
  return db;
}

/**
 * Close the main database connection
 */
export function closeDatabase(): void {
  if (mainDatabase) {
    mainDatabase.close();
    mainDatabase = null;
  }
}

export default DatabaseManager;
