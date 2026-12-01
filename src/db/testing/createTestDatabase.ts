import { DatabaseSync } from 'node:sqlite';
import type { Database, SqlValue } from '../database';
import { migrateDatabase } from '../migrations';

/**
 * A fresh in-memory database for Jest, migrated like the real one. expo-sqlite only
 * runs on a phone, so this wraps Node's built-in SQLite in the same `Database` shape:
 * the repositories run their real SQL against real SQLite.
 */
export const createTestDatabase = async (): Promise<Database> => {
  const sqlite = new DatabaseSync(':memory:');
  sqlite.exec('PRAGMA foreign_keys = ON;');

  const db: Database = {
    execAsync: async (sql) => {
      sqlite.exec(sql);
    },
    runAsync: async (sql, params: SqlValue[]) => sqlite.prepare(sql).run(...params),
    getFirstAsync: async <Row>(sql: string, params: SqlValue[]) =>
      (sqlite.prepare(sql).get(...params) as Row | undefined) ?? null,
    getAllAsync: async <Row>(sql: string, params: SqlValue[]) =>
      sqlite.prepare(sql).all(...params) as Row[],
    withTransactionAsync: async (task) => {
      sqlite.exec('BEGIN');
      try {
        await task();
        sqlite.exec('COMMIT');
      } catch (error) {
        sqlite.exec('ROLLBACK');
        throw error;
      }
    },
  };

  await migrateDatabase(db);
  return db;
};
