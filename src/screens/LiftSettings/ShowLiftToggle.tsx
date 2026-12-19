import { SegmentedToggle } from '@/components/SegmentedToggle';
import { strings } from '@/strings';

const copy = strings.liftSettings;
const OPTIONS = [
  { value: true, label: copy.yes, testID: 'show-lift-yes' },
  { value: false, label: copy.no, testID: 'show-lift-no' },
] as const satisfies readonly { value: boolean; label: string; testID: string }[];

/** "Show on home screen: Yes | No" in the lift settings sheet. */
export const ShowLiftToggle = ({
  isShown,
  onPick,
}: {
  isShown: boolean;
  onPick: (isShown: boolean) => void;
}) => (
  <SegmentedToggle
    options={OPTIONS}
    value={isShown}
    onPick={onPick}
    accessibilityLabel={copy.showLift}
  />
);
