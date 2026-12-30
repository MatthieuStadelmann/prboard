import { getBodyweightKg } from '@/db/profileRepository';
import { createTestDatabase } from '@/db/testing/createTestDatabase';
import { saveBodyweight } from './profileService';
import { readTheme, saveTheme } from './themeService';

describe('themeService', () => {
  it('follows the phone until a theme is picked, and a new pick replaces the old', async () => {
    const db = await createTestDatabase();
    expect(await readTheme(db)).toBe('auto');

    await saveTheme(db, 'dark');
    await saveTheme(db, 'light');

    expect(await readTheme(db)).toBe('light');
  });

  it('shares its row with the bodyweight without touching it', async () => {
    const db = await createTestDatabase();
    await saveBodyweight(db, 80);
    await saveTheme(db, 'dark');
    expect(await getBodyweightKg(db)).toBe(80);

    await saveBodyweight(db, 82.5);
    expect(await readTheme(db)).toBe('dark');
  });

  it('keeps the bodyweight unknown when only a theme was picked', async () => {
    const db = await createTestDatabase();
    await saveTheme(db, 'dark');
    expect(await getBodyweightKg(db)).toBeNull();
  });
});
