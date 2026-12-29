import { StyleSheet, View } from 'react-native';
import { UnderlineTabs } from '@/components/UnderlineTabs';
import { LIFT_GROUPS, LiftGroup } from '@/domain/lifts';
import { strings } from '@/strings';
import { layout } from '@/theme';

const OPTIONS = LIFT_GROUPS.map((group) => ({
  value: group,
  label: strings.lifts.groups[group],
  testID: `lifts-tab-${group}`,
}));

export const LiftGroupTabs = ({
  group,
  onPick,
}: {
  group: LiftGroup;
  onPick: (group: LiftGroup) => void;
}) => (
  <View style={styles.tabs}>
    <UnderlineTabs
      options={OPTIONS}
      value={group}
      onPick={onPick}
      accessibilityLabel={strings.lifts.list.tabs}
    />
  </View>
);

const styles = StyleSheet.create({
  tabs: { marginHorizontal: layout.screenPadding },
});
