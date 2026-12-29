import type { Database } from './database';

/*
 * Every table is sync-ready (CLAUDE.md): UUID ids, createdAt / updatedAt as ISO
 * timestamps, soft deletes with deletedAt. A log's `date` is a calendar day
 * ('2026-11-30'), never a timestamp (requirements section 8).
 */
const SYNC_COLUMNS = `
  createdAt TEXT NOT NULL,
  updatedAt TEXT NOT NULL,
  deletedAt TEXT`;

/**
 * One entry per database version, applied in order and never edited once released:
 * a change to the tables is a new entry at the end.
 */
const MIGRATIONS = [
  `
  CREATE TABLE lifts (
    id TEXT PRIMARY KEY NOT NULL,
    key TEXT NOT NULL,
    isHidden INTEGER NOT NULL DEFAULT 0 CHECK (isHidden IN (0, 1)),
    chosenBarKg INTEGER CHECK (chosenBarKg IN (15, 20)),${SYNC_COLUMNS}
  );
  CREATE UNIQUE INDEX liftsByKey ON lifts (key);

  CREATE TABLE logs (
    id TEXT PRIMARY KEY NOT NULL,
    liftId TEXT NOT NULL REFERENCES lifts (id),
    date TEXT NOT NULL,
    note TEXT NOT NULL DEFAULT '',${SYNC_COLUMNS}
  );
  CREATE INDEX logsByLift ON logs (liftId, date);

  CREATE TABLE sets (
    id TEXT PRIMARY KEY NOT NULL,
    logId TEXT NOT NULL REFERENCES logs (id),
    position INTEGER NOT NULL,
    weightKg REAL NOT NULL CHECK (weightKg >= 0),
    reps INTEGER NOT NULL CHECK (reps >= 1),${SYNC_COLUMNS}
  );
  CREATE INDEX setsByLog ON sets (logId, position);

  CREATE TABLE oneRepMaxes (
    id TEXT PRIMARY KEY NOT NULL,
    liftId TEXT NOT NULL REFERENCES lifts (id),
    kg REAL NOT NULL CHECK (kg >= 0),
    source TEXT NOT NULL CHECK (source IN ('tested', 'estimated')),
    date TEXT NOT NULL,
    logId TEXT REFERENCES logs (id),${SYNC_COLUMNS}
  );
  CREATE INDEX oneRepMaxesByLift ON oneRepMaxes (liftId, createdAt);
  `,
  // 2: the % picked in the scheme (requirements section 4). Older logs get NULL.
  `ALTER TABLE logs ADD COLUMN percent INTEGER CHECK (percent BETWEEN 1 AND 100);`,
  // 3: a set done as AMRAP (requirements section 4). Older sets weren't marked: 0.
  `ALTER TABLE sets ADD COLUMN isAmrap INTEGER NOT NULL DEFAULT 0 CHECK (isAmrap IN (0, 1));`,
  // 4: when the "1RM may be too low" warning for this log's AMRAP was dismissed (section 5).
  `ALTER TABLE logs ADD COLUMN amrapWarningDismissedAt TEXT;`,
  // 5: the lifter's bodyweight, for pull-ups (requirements section 8). One row: `isOnlyRow`
  // is always 1 and unique, so saving twice updates it.
  `CREATE TABLE profile (
    id TEXT PRIMARY KEY NOT NULL,
    isOnlyRow INTEGER NOT NULL DEFAULT 1 UNIQUE CHECK (isOnlyRow = 1),
    bodyweightKg REAL CHECK (bodyweightKg > 0),${SYNC_COLUMNS}
  );`,
  // 6: "Olympic lifts: Yes | No" in the app settings (requirements section 7). Yes for all.
  `ALTER TABLE profile ADD COLUMN showsOlympicLifts INTEGER NOT NULL DEFAULT 1
    CHECK (showsOlympicLifts IN (0, 1));`,
  // 7: the theme picked in Settings (requirements section 7). Until then, the phone's.
  `ALTER TABLE profile ADD COLUMN theme TEXT NOT NULL DEFAULT 'auto'
    CHECK (theme IN ('auto', 'light', 'dark'));`,
];

/** The database version the app expects: one per migration. */
export const DATABASE_VERSION = MIGRATIONS.length;

/**
 * Brings the database up to `DATABASE_VERSION`. SQLite keeps the version in
 * `PRAGMA user_version` (0 for a new file); each missing migration runs in its own
 * transaction, so a failure leaves the database at the last good version.
 */
export const migrateDatabase = async (db: Database): Promise<void> => {
  const row = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version', []);
  const currentVersion = row?.user_version ?? 0;

  for (let version = currentVersion; version < MIGRATIONS.length; version++) {
    await db.withTransactionAsync(async () => {
      await db.execAsync(MIGRATIONS[version]);
      await db.execAsync(`PRAGMA user_version = ${version + 1}`);
    });
  }
};
