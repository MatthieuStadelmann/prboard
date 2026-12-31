import { UnderlineTabs } from '@/components/UnderlineTabs';
import { strings } from '@/strings';
import type { LiftDetailTab } from './types';

const copy = strings.liftDetail.tabs;

export const LiftDetailTabs = ({
  tab,
  logCount,
  onPick,
}: {
  tab: LiftDetailTab;
  logCount: number;
  onPick: (tab: LiftDetailTab) => void;
}) => (
  <UnderlineTabs
    options={[
      { value: 'weights', label: copy.weights, testID: 'tab-weights' },
      {
        value: 'sessions',
        label: copy.sessions,
        ...(logCount > 0 && {
          count: logCount,
          accessibilityLabel: copy.sessionsLabel(logCount),
        }),
        testID: 'tab-sessions',
      },
      { value: 'movement', label: copy.movement, testID: 'tab-movement' },
    ]}
    value={tab}
    onPick={onPick}
    accessibilityLabel={copy.label}
  />
);
