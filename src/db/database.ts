import { migrateDatabase } from './migrations';

/** A value SQLite can store. Booleans are written as 0 / 1. */
export type SqlValue = string | number | null;

/**
 * The part of expo-sqlite the repositories use. Narrow on purpose: tests run the same
 * repositories against Node's built-in SQLite (`testing/createTestDatabase.ts`).
 */
export type Database = {
  execAsync: (sql: string) => Promise<void>;
  runAsync: (sql: string, params: SqlValue[]) => Promise<unknown>;
  getFirstAsync: <Row>(sql: string, params: SqlValue[]) => Promise<Row | null>;
  getAllAsync: <Row>(sql: string, params: SqlValue[]) => Promise<Row[]>;
  withTransactionAsync: (task: () => Promise<void>) => Promise<void>;
};

/** The database file on the phone. */
export const DATABASE_FILE = 'prboard.db';

/**
 * Runs once when the app opens the database (`SQLiteProvider`'s `onInit`), before any
 * screen renders: turns on WAL and foreign keys, then brings the tables up to date.
 */
export const prepareDatabase = async (db: Database): Promise<void> => {
  // WAL: faster writes. foreign_keys: SQLite leaves them off unless asked, per connection.
  await db.execAsync('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;');
  await migrateDatabase(db);
};
