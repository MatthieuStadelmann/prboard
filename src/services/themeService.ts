// Rules: docs/requirements.md, section 7 ("Dark theme").
import type { Database } from '@/db/database';
import { getTheme, upsertTheme } from '@/db/profileRepository';
import type { ThemeChoice } from '@/domain/themeChoice';

/** The theme picked in Settings; `auto` until one is. */
export const readTheme = async (db: Database): Promise<ThemeChoice> =>
  (await getTheme(db)) ?? 'auto';

export const saveTheme = (db: Database, theme: ThemeChoice): Promise<void> =>
  upsertTheme(db, theme, new Date().toISOString());
