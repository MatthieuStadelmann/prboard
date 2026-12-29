// Rules: docs/requirements.md, section 7 ("Dark theme").
import type { Database } from '@/db/database';
import { getTheme as readTheme, upsertTheme } from '@/db/profileRepository';
import type { Theme } from '@/domain/theme';

/** The theme picked in Settings; `auto` until one is. */
export const getTheme = (db: Database): Promise<Theme> => readTheme(db);

export const saveTheme = (db: Database, theme: Theme): Promise<void> =>
  upsertTheme(db, theme, new Date().toISOString());
