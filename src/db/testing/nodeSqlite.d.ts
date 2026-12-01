/**
 * The few parts of Node's built-in SQLite (`node:sqlite`, Node 22.5+) that
 * `createTestDatabase` uses. Declared here instead of adding `@types/node`, whose
 * globals clash with React Native's. Tests only: the app never imports this module.
 */
declare module 'node:sqlite' {
  type SqlValue = string | number | null;

  class StatementSync {
    run(...params: SqlValue[]): { changes: number | bigint; lastInsertRowid: number | bigint };
    get(...params: SqlValue[]): unknown;
    all(...params: SqlValue[]): unknown[];
  }

  export class DatabaseSync {
    constructor(path: string);
    exec(sql: string): void;
    prepare(sql: string): StatementSync;
  }
}
