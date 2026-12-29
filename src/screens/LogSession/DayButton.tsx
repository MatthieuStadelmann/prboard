import { Pressable, StyleSheet, Text } from 'react-native';
import { ChevronDownIcon } from '@/components/icons';
import { formatDay } from '@/format';
import { useBorderColors } from '@/hooks/useBorderColors';
import { useScaledIconSize } from '@/hooks/useScaledIconSize';
import { strings } from '@/strings';
import { borderWidths, colors, layout, radius, space, textStyles } from '@/theme';

const copy = strings.logSession;

/** "Today ⌄" in the header: the log's day. Tapping it opens the day picker. */
export const DayButton = ({
  day,
  today,
  onPress,
}: {
  day: string;
  today: string;
  onPress: () => void;
}) => {
  const { iconSize } = useScaledIconSize(16);
  const { toBorderColor } = useBorderColors();
  const dayText = day === today ? copy.today : formatDay(day);

  return (
    <Pressable
      accessibilityRole="button"
      // VoiceOver reads "Date, Today": the label alone hid which day is picked.
      accessibilityLabel={copy.day}
      accessibilityValue={{ text: dayText }}
      testID="log-day"
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        { borderColor: toBorderColor(colors.ink) },
        pressed && styles.pressed,
      ]}
    >
      <Text style={styles.label}>{dayText}</Text>
      <ChevronDownIcon size={iconSize} />
    </Pressable>
  );
};

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.s,
    minHeight: layout.tapTarget,
    paddingVertical: space.s,
    paddingHorizontal: space.l,
    borderRadius: radius.pill,
    borderWidth: borderWidths.outline,
    backgroundColor: colors.paper,
  },
  pressed: { backgroundColor: colors.surface },
  label: textStyles.strongSmall,
});
