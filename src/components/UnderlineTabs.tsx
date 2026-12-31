import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useBorderColors } from '@/hooks/useBorderColors';
import { borderWidths, colors, layout, space, textStyles } from '@/theme';

/**
 * Underline tabs (section 7): Weights | Sessions on Lift detail, Strength | Olympic on the
 * Lifts list. Words, not the pill toggle, which is how the app picks a value. Tap only. With
 * large text a tab that doesn't fit goes to the next line.
 */
export const UnderlineTabs = <T extends string>({
  options,
  value,
  onPick,
  accessibilityLabel,
}: {
  options: readonly {
    value: T;
    label: string;
    /** After the words, in mono: the log count on Sessions. */
    count?: number;
    accessibilityLabel?: string;
    testID: string;
  }[];
  value: T;
  onPick: (value: T) => void;
  accessibilityLabel: string;
}) => {
  const { toBorderColor } = useBorderColors();
  return (
    <View
      style={[styles.tabs, { borderBottomColor: toBorderColor(colors.rule) }]}
      accessibilityRole="tablist"
      accessibilityLabel={accessibilityLabel}
    >
      {options.map((option) => {
        const isSelected = option.value === value;
        return (
          <Pressable
            key={option.value}
            accessibilityRole="tab"
            accessibilityState={{ selected: isSelected }}
            accessibilityLabel={option.accessibilityLabel}
            testID={option.testID}
            onPress={() => onPick(option.value)}
            style={[
              styles.tab,
              isSelected && [styles.tabSelected, { borderBottomColor: toBorderColor(colors.ink) }],
            ]}
          >
            <Text style={[styles.label, isSelected && styles.labelSelected]}>{option.label}</Text>
            {option.count !== undefined && <Text style={styles.count}>{option.count}</Text>}
          </Pressable>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  tabs: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    columnGap: space.xxl,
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
