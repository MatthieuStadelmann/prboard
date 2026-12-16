import { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import { useNavigation } from '@react-navigation/native';
import { Platform } from 'react-native';
import { fromCalendarDay, toCalendarDay } from '@/domain/dates';

/**
 * Opens the log's day picker. Past days are fine, the picker stops at today (section 4).
 * Android opens its own dialog; iOS opens the calendar in the app's native bottom sheet
 * (`DayPicker`), which hands the picked day back to Log session.
 */
export const useOpenDayPicker = ({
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
  const openDayPicker = () => {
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
  return { openDayPicker };
};
