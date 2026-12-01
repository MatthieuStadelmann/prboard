import { openDatabaseAsync } from 'expo-sqlite';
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

const DATABASE_FILE = 'prboard.db';

/**
 * Opens the app's database file on the phone and brings its tables up to date.
 * Call once at start-up and pass the result to the repositories.
 */
export const openDatabase = async (): Promise<Database> => {
  const db = await openDatabaseAsync(DATABASE_FILE);
  // WAL: faster writes. foreign_keys: SQLite leaves them off unless asked, per connection.
  await db.execAsync('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;');
  await migrateDatabase(db);
  return db;
};
