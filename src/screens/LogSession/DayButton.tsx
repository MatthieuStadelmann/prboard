import { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import { useNavigation } from '@react-navigation/native';
import { Platform, Pressable, StyleSheet, Text } from 'react-native';
import { ChevronDownIcon } from '@/components/icons';
import { fromCalendarDay, toCalendarDay } from '@/domain/dates';
import { formatDay } from '@/format';
import { useScaledIconSize } from '@/hooks/useScaledIconSize';
import { strings } from '@/strings';
import { borderWidths, colors, layout, radius, space, textStyles } from '@/theme';

const copy = strings.logSession;

/**
 * "Today ⌄" in the header: the log's day. Past days are fine, the picker stops at today
 * (section 4). Android opens its own dialog; iOS opens the calendar in the app's native
 * bottom sheet (`DayPicker`), which hands the picked day back to Log session.
 */
export const DayButton = ({
  day,
  today,
  onChange,
}: {
  day: string;
  today: string;
  /** Android only: iOS gets the day back as Log session's `pickedDay`. */
  onChange: (day: string) => void;
}) => {
  const navigation = useNavigation();
  const { iconSize } = useScaledIconSize(16);
  const dayText = day === today ? copy.today : formatDay(day);

  const open = () => {
    if (Platform.OS === 'android') {
      DateTimePickerAndroid.open({
        value: fromCalendarDay(day),
        mode: 'date',
        maximumDate: fromCalendarDay(today),
        onValueChange: (_event, picked) => onChange(toCalendarDay(picked)),
      });
    } else {
      navigation.navigate('DayPicker', { day, today });
    }
  };

  return (
    <Pressable
      accessibilityRole="button"
      // VoiceOver reads "Date, Today": the label alone hid which day is picked.
      accessibilityLabel={copy.day}
      accessibilityValue={{ text: dayText }}
      testID="log-day"
      onPress={open}
      style={({ pressed }) => [styles.button, pressed && styles.pressed]}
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
    borderColor: colors.line,
    backgroundColor: colors.board,
  },
  pressed: { backgroundColor: colors.surface },
  label: textStyles.strongSmall,
});
