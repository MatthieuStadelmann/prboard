import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { BarKg } from '@/domain/plates';
import { strings } from '@/strings';
import { colors, fonts } from '@/theme';

const copy = strings.liftDetail;
const OPTIONS: { barKg: BarKg; label: string }[] = [
  { barKg: 20, label: copy.bar20 },
  { barKg: 15, label: copy.bar15 },
];

/** "Bar 20 | 15", top right of Lift detail. */
export const BarToggle = ({ barKg, onPick }: { barKg: BarKg; onPick: (barKg: BarKg) => void }) => (
  <View style={styles.group} accessibilityRole="radiogroup" accessibilityLabel={copy.barWeight}>
    {OPTIONS.map((option) => {
      const isOn = option.barKg === barKg;
      return (
        <Pressable
          key={option.barKg}
          accessibilityRole="radio"
          accessibilityState={{ selected: isOn }}
          testID={`bar-${option.barKg}`}
          onPress={() => onPick(option.barKg)}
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
