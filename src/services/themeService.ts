// Rules: docs/requirements.md, section 7 ("Dark theme").
import type { Database } from '@/db/database';
import { getTheme as readTheme, upsertTheme } from '@/db/profileRepository';
import type { ThemeChoice } from '@/domain/themeChoice';

/** The theme picked in Settings; `auto` until one is. */
export const getTheme = (db: Database): Promise<ThemeChoice> => readTheme(db);

export const saveTheme = (db: Database, theme: ThemeChoice): Promise<void> =>
  upsertTheme(db, theme, new Date().toISOString());
