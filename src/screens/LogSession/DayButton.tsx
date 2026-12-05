import DateTimePicker, { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import { useState } from 'react';
import { Modal, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { ChevronDownIcon } from '@/components/icons';
import { fromCalendarDay, toCalendarDay } from '@/domain/dates';
import { formatDay } from '@/format';
import { strings } from '@/strings';
import { colors, fonts } from '@/theme';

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
  const dayText = day === today ? copy.today : formatDay(day);

  const open = () => {
    if (Platform.OS === 'android') {
      DateTimePickerAndroid.open({
        value: fromCalendarDay(day),
        mode: 'date',
        maximumDate: fromCalendarDay(today),
        onChange: (event, picked) => {
          if (event.type === 'set' && picked) onChange(toCalendarDay(picked));
        },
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
        <ChevronDownIcon size={16} />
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
                onChange={(event, picked) => {
                  if (picked) onChange(toCalendarDay(picked));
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
    gap: 6,
    minHeight: 40,
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: colors.line,
    backgroundColor: colors.board,
  },
  pressed: { backgroundColor: colors.surface },
  label: { fontFamily: fonts.semibold, fontSize: 15, color: colors.ink },
  scrim: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(26, 25, 21, 0.35)',
  },
  calendar: {
    backgroundColor: colors.board,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingTop: 12,
    paddingBottom: 32,
    paddingHorizontal: 12,
  },
});
