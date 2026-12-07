import { SegmentedToggle } from '@/components/SegmentedToggle';
import type { BarKg } from '@/domain/plates';
import { strings } from '@/strings';

const copy = strings.liftDetail;
const OPTIONS = [
  { value: 20, label: copy.bar20, testID: 'bar-20' },
  { value: 15, label: copy.bar15, testID: 'bar-15' },
] as const satisfies readonly { value: BarKg; label: string; testID: string }[];

/** "Bar 20 | 15", top right of Lift detail. */
export const BarToggle = ({ barKg, onPick }: { barKg: BarKg; onPick: (barKg: BarKg) => void }) => (
  <SegmentedToggle
    options={OPTIONS}
    value={barKg}
    onPick={onPick}
    accessibilityLabel={copy.barWeight}
  />
);
