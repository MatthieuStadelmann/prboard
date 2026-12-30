import { SegmentedToggle } from '@/components/SegmentedToggle';
import type { ThemeChoice } from '@/domain/themeChoice';
import { strings } from '@/strings';

const copy = strings.appSettings;
const OPTIONS = [
  { value: 'auto', label: copy.themes.auto, testID: 'theme-auto' },
  { value: 'light', label: copy.themes.light, testID: 'theme-light' },
  { value: 'dark', label: copy.themes.dark, testID: 'theme-dark' },
] as const satisfies readonly { value: ThemeChoice; label: string; testID: string }[];

export const ThemeToggle = ({
  theme,
  onPick,
}: {
  theme: ThemeChoice;
  onPick: (theme: ThemeChoice) => void;
}) => (
  <SegmentedToggle
    options={OPTIONS}
    value={theme}
    onPick={onPick}
    accessibilityLabel={copy.theme}
  />
);
