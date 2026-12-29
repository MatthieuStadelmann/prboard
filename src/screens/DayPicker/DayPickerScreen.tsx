import DateTimePicker from '@react-native-community/datetimepicker';
import { StackActions, type StaticScreenProps, useNavigation } from '@react-navigation/native';
import { StyleSheet, View } from 'react-native';
import { fromCalendarDay, toCalendarDay } from '@/domain/dates';
import { colors, space } from '@/theme';

/**
 * iOS only: Log session's calendar, in the same native bottom sheet as Set 1RM and the
 * PR sheet (grabber, swipe down, VoiceOver's escape gesture). Picking a day closes it
 * and hands the day back to Log session (`pickedDay`); past days only (section 4).
 * Android opens its own date dialog instead (`DayButton`).
 */
export const DayPickerScreen = ({ route }: StaticScreenProps<{ day: string; today: string }>) => {
  const { day, today } = route.params;
  const navigation = useNavigation();
  return (
    <View style={styles.sheet} testID="day-picker">
      <DateTimePicker
        value={fromCalendarDay(day)}
        mode="date"
        display="inline"
        maximumDate={fromCalendarDay(today)}
        // datetimepicker 9.2.1 types it as a string, but takes any ColorValue.
        accentColor={colors.ink as string}
        onValueChange={(_event, picked) =>
          navigation.dispatch(
            StackActions.popTo('LogSession', { pickedDay: toCalendarDay(picked) }, { merge: true }),
          )
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  sheet: {
    paddingTop: space.xxl,
    paddingBottom: space.xxxl,
    paddingHorizontal: space.m,
    backgroundColor: colors.sheet,
  },
});
