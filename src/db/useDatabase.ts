import { useSQLiteContext } from 'expo-sqlite';
import type { Database } from './database';

/**
 * The app's database, opened and migrated by `SQLiteProvider` in `App.tsx`. Feature
 * hooks pass it to the services; screens never use it directly.
 */
export const useDatabase = (): Database => useSQLiteContext();
