import type { Database } from './database';
import { DATABASE_VERSION, migrateDatabase } from './migrations';
import { getBodyweightKg, getTheme } from './profileRepository';
import { createTestDatabase } from './testing/createTestDatabase';

const NOW = '2026-12-29T10:00:00.000Z';

describe('version 7, the theme', () => {
  it('starts a phone that already has the app on auto, and keeps its bodyweight', async () => {
    const db: Database = await createTestDatabase();
    await db.runAsync(
      'INSERT INTO profile (id, bodyweightKg, createdAt, updatedAt) VALUES (?, ?, ?, ?)',
      ['profile', 80, NOW, NOW],
    );
    await db.execAsync('ALTER TABLE profile DROP COLUMN theme; PRAGMA user_version = 6;');

    await migrateDatabase(db);

    expect(await getTheme(db)).toBe('auto');
    expect(await getBodyweightKg(db)).toBe(80);
    const row = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version', []);
    expect(row?.user_version).toBe(DATABASE_VERSION);
  });
});
