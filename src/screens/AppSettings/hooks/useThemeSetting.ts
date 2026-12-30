import { useDatabase } from '@/db/useDatabase';
import type { ThemeChoice } from '@/domain/themeChoice';
import { useReadOnFocus } from '@/hooks/useReadOnFocus';
import { readTheme, saveTheme } from '@/services/themeService';
import { applyTheme } from '@/utils/applyTheme';
import { showWriteFailure } from '@/utils/showWriteFailure';

/** The theme picked in Settings. A pick shows at once; a failed save takes it back. */
export const useThemeSetting = () => {
  const db = useDatabase();
  const { value: theme, setValue: setTheme, hasFailed, retry } = useReadOnFocus(readTheme);

  const showTheme = (shown: ThemeChoice) => {
    setTheme(shown);
    applyTheme(shown);
  };

  const pickTheme = async (picked: ThemeChoice) => {
    if (!theme || picked === theme) return;
    showTheme(picked);
    try {
      await saveTheme(db, picked);
    } catch {
      showTheme(theme);
      showWriteFailure();
    }
  };

  return { theme, pickTheme, hasFailed, retry };
};
