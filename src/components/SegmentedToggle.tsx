import { Pressable, StyleSheet, Text, View } from 'react-native';
import { borderWidths, colors, radius, space, textStyles } from '@/theme';
import { playSelectionHaptic } from '@/utils/haptics';

/**
 * Two or three options in a pill, one picked: "20 kg | 15 kg" and "Yes | No" in the lift
 * settings sheet, "% | kg" on Log session.
 */
export const SegmentedToggle = <T extends string | number | boolean>({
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
          key={String(option.value)}
          accessibilityRole="radio"
          accessibilityState={{ selected: isOn }}
          testID={option.testID}
          onPress={() => {
            if (!isOn) playSelectionHaptic();
            onPick(option.value);
          }}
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
    gap: space.xs,
    padding: space.xs,
    borderWidth: borderWidths.outline,
    borderColor: colors.ink,
    backgroundColor: colors.paper,
    borderRadius: radius.pill,
  },
  option: {
    minHeight: 36,
    paddingVertical: space.s,
    paddingHorizontal: space.l,
    borderRadius: radius.pill,
    justifyContent: 'center',
  },
  optionOn: { backgroundColor: colors.ink },
  label: textStyles.strongSmall,
  labelOn: { color: colors.paper },
});
