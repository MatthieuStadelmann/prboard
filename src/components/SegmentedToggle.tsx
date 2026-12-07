import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, fonts } from '@/theme';

/**
 * Two or three options in a pill, one picked: "Bar 20 | 15" on Lift detail, "% | kg"
 * on Log session.
 */
export const SegmentedToggle = <T extends string | number>({
  options,
  value,
  onPick,
  accessibilityLabel,
}: {
  options: readonly { value: T; label: string; testID: string }[];
  value: T;
  onPick: (value: T) => void;
  accessibilityLabel: string;
}) => (
  <View style={styles.group} accessibilityRole="radiogroup" accessibilityLabel={accessibilityLabel}>
    {options.map((option) => {
      const isOn = option.value === value;
      return (
        <Pressable
          key={option.value}
          accessibilityRole="radio"
          accessibilityState={{ selected: isOn }}
          testID={option.testID}
          onPress={() => onPick(option.value)}
          style={[styles.option, isOn && styles.optionOn]}
        >
          <Text style={[styles.label, isOn && styles.labelOn]}>{option.label}</Text>
        </Pressable>
      );
    })}
  </View>
);

const styles = StyleSheet.create({
  group: {
    flexDirection: 'row',
    gap: 4,
    padding: 4,
    borderWidth: 1.5,
    borderColor: colors.line,
    backgroundColor: colors.board,
    borderRadius: 24,
  },
  option: {
    minHeight: 36,
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: 18,
    justifyContent: 'center',
  },
  optionOn: { backgroundColor: colors.ink },
  label: { fontFamily: fonts.semibold, fontSize: 15, color: colors.ink },
  labelOn: { color: colors.board },
});
