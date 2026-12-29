import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useBorderColors } from '@/hooks/useBorderColors';
import { strings } from '@/strings';
import { borderWidths, colors, layout, space, textStyles } from '@/theme';
import type { LiftDetailTab } from './types';

const copy = strings.liftDetail.tabs;

/** One tab: its words, ink with a line under it when shown, muted otherwise. */
const TabButton = ({
  label,
  count,
  accessibilityLabel,
  isSelected,
  onPress,
  testID,
}: {
  label: string;
  /** After the words, in mono: the log count on Sessions. */
  count?: number;
  accessibilityLabel?: string;
  isSelected: boolean;
  onPress: () => void;
  testID: string;
}) => {
  const { toBorderColor } = useBorderColors();
  return (
    <Pressable
      accessibilityRole="tab"
      accessibilityState={{ selected: isSelected }}
      accessibilityLabel={accessibilityLabel}
      testID={testID}
      onPress={onPress}
      style={[
        styles.tab,
        isSelected && [styles.tabSelected, { borderBottomColor: toBorderColor(colors.ink) }],
      ]}
    >
      <Text style={[styles.label, isSelected && styles.labelSelected]}>{label}</Text>
      {count !== undefined && <Text style={styles.count}>{count}</Text>}
    </Pressable>
  );
};

/**
 * Weights | Sessions as underline tabs (section 7): words, not the pill toggle, which
 * is how the app picks a value. Tap only.
 */
export const LiftDetailTabs = ({
  tab,
  logCount,
  onPick,
}: {
  tab: LiftDetailTab;
  logCount: number;
  onPick: (tab: LiftDetailTab) => void;
}) => {
  const { toBorderColor } = useBorderColors();
  return (
    <View
      style={[styles.tabs, { borderBottomColor: toBorderColor(colors.rule) }]}
      accessibilityRole="tablist"
      accessibilityLabel={copy.label}
    >
      <TabButton
        label={copy.weights}
        isSelected={tab === 'weights'}
        onPress={() => onPick('weights')}
        testID="tab-weights"
      />
      <TabButton
        label={copy.sessions}
        count={logCount}
        accessibilityLabel={copy.sessionsLabel(logCount)}
        isSelected={tab === 'sessions'}
        onPress={() => onPick('sessions')}
        testID="tab-sessions"
      />
    </View>
  );
};

const styles = StyleSheet.create({
  tabs: {
    flexDirection: 'row',
    gap: space.xxl,
    borderBottomWidth: borderWidths.hairline,
    backgroundColor: colors.paper,
  },
  tab: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.s,
    minHeight: layout.tapTarget,
    // The line under the tab shown sits on the tabs' own hairline; the others keep its
    // room, so both words stay on one line.
    marginBottom: -borderWidths.hairline,
    paddingBottom: borderWidths.selectedTab,
  },
  tabSelected: {
    paddingBottom: 0,
    borderBottomWidth: borderWidths.selectedTab,
  },
  label: { ...textStyles.strong, color: colors.muted },
  labelSelected: { color: colors.ink },
  count: textStyles.labelSmall,
});
