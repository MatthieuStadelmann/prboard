import DateTimePicker, { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import { useState } from 'react';
import { Modal, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { ChevronDownIcon } from '@/components/icons';
import { fromCalendarDay, toCalendarDay } from '@/domain/dates';
import { formatDay } from '@/format';
import { useScaledIconSize } from '@/hooks/useScaledIconSize';
import { strings } from '@/strings';
import { borderWidths, colors, radius, space, textStyles } from '@/theme';

const copy = strings.logSession;

/**
 * "Today ⌄" in the header: the log's day. Past days are fine, the picker stops at today
 * (section 4). Android opens its own dialog; iOS shows the calendar in a sheet that
 * closes on picking a day or tapping outside.
 */
export const DayButton = ({
  day,
  today,
  onChange,
}: {
  day: string;
  today: string;
  onChange: (day: string) => void;
}) => {
  const [isPickerOpen, setIsPickerOpen] = useState(false);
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
      setIsPickerOpen(true);
    }
  };

  return (
    <>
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
      {Platform.OS === 'ios' && (
        <Modal
          visible={isPickerOpen}
          transparent
          animationType="fade"
          onRequestClose={() => setIsPickerOpen(false)}
        >
          <Pressable style={styles.scrim} onPress={() => setIsPickerOpen(false)}>
            <View style={styles.calendar}>
              <DateTimePicker
                value={fromCalendarDay(day)}
                mode="date"
                display="inline"
                maximumDate={fromCalendarDay(today)}
                accentColor={colors.ink}
                themeVariant="light"
                onValueChange={(_event, picked) => {
                  onChange(toCalendarDay(picked));
                  setIsPickerOpen(false);
                }}
              />
            </View>
          </Pressable>
        </Modal>
      )}
    </>
  );
};

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.s,
    minHeight: 40,
    paddingVertical: space.s,
    paddingHorizontal: space.l,
    borderRadius: radius.pill,
    borderWidth: borderWidths.outline,
    borderColor: colors.line,
    backgroundColor: colors.board,
  },
  pressed: { backgroundColor: colors.surface },
  label: textStyles.strongSmall,
  scrim: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(26, 25, 21, 0.35)',
  },
  calendar: {
    backgroundColor: colors.board,
    borderTopLeftRadius: radius.card,
    borderTopRightRadius: radius.card,
    paddingTop: space.m,
    paddingBottom: space.xxxl,
    paddingHorizontal: space.m,
  },
});
