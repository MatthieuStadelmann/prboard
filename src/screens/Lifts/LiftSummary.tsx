import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { ChevronRightIcon } from '@/components/icons';
import { RecordBadge } from '@/components/RecordBadge';
import { isBodyweightOnly } from '@/domain/lifts';
import { formatLoad, formatLoadUnit, formatLoadWithUnit, formatOneRepMaxSource } from '@/format';
import { useScaledIconSize } from '@/hooks/useScaledIconSize';
import type { LiftOverview } from '@/services/liftService';
import { strings } from '@/strings';
import { colors, divider, space, textStyles } from '@/theme';

/**
 * One lift: its name (and a recent record beside it: "New 3RM 125", section 7, N3), where
 * its 1RM comes from, and the 1RM itself. The chevron says
 * the row opens the lift (iOS convention); a lift without a 1RM prompts to set one
 * (section 2) instead of showing a grey dash that reads as disabled.
 */
export const LiftSummary = ({
  lift,
  isLast,
  onPress,
}: {
  lift: LiftOverview;
  isLast: boolean;
  onPress?: () => void;
}) => {
  const { currentOneRepMax: oneRepMax, equipment, key, newRecord } = lift;
  const { iconSize } = useScaledIconSize(18);
  const load = oneRepMax && formatLoad(oneRepMax.kg, equipment);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityHint={strings.lifts.list.openHint}
      testID={`lift-row-${key}`}
      onPress={onPress}
      // Android's own press feedback is the ripple; iOS rows dim.
      android_ripple={{ color: colors.surface }}
      style={({ pressed }) => [
        styles.row,
        !isLast && styles.divider,
        pressed && Platform.OS === 'ios' && styles.pressed,
      ]}
    >
      <View style={styles.nameColumn}>
        <View style={styles.nameLine}>
          <Text style={styles.name}>{strings.lifts.names[key]}</Text>
          {newRecord && (
            <RecordBadge
              reps={newRecord.reps}
              label={strings.lifts.list.newRecord(
                newRecord.reps,
                formatLoad(newRecord.kg, equipment),
              )}
              accessibilityLabel={strings.lifts.list.newRecordLabel(
                newRecord.reps,
                formatLoadWithUnit(newRecord.kg, equipment),
              )}
              testID={`lift-row-${key}-new-record`}
            />
          )}
        </View>
        <Text style={textStyles.label} testID={`lift-row-${key}-source`}>
          {oneRepMax ? formatOneRepMaxSource(oneRepMax) : strings.lifts.list.noOneRepMax}
        </Text>
      </View>
      <View style={styles.trailing}>
        {oneRepMax && isBodyweightOnly(oneRepMax.kg, equipment) ? (
          // The word at the "Set 1RM" size, not the number's (section 7).
          <Text style={styles.bodyweight} testID={`lift-row-${key}-kg`}>
            {load}
          </Text>
        ) : load ? (
          <View style={styles.oneRepMax}>
            <Text style={styles.kg} testID={`lift-row-${key}-kg`}>
              {load}
            </Text>
            <Text style={styles.unit}>{formatLoadUnit(oneRepMax.kg, equipment)}</Text>
          </View>
        ) : (
          <Text style={styles.prompt} testID={`lift-row-${key}-set-one-rep-max`}>
            {strings.lifts.list.setOneRepMax}
          </Text>
        )}
        <ChevronRightIcon size={iconSize} color={colors.muted} />
      </View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 68,
    gap: space.m,
  },
  divider,
  pressed: { opacity: 0.6 },
  nameColumn: { flexShrink: 1, gap: space.xs },
  // Wraps the badge under the name on a narrow phone or with large text.
  nameLine: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    columnGap: space.s,
    rowGap: space.xs,
  },
  name: textStyles.strong,
  trailing: { flexDirection: 'row', alignItems: 'center', gap: space.s },
  oneRepMax: { flexDirection: 'row', alignItems: 'baseline', gap: space.xs },
  kg: textStyles.rowNumber,
  prompt: { ...textStyles.strongSmall, color: colors.muted },
  bodyweight: textStyles.strongSmall,
  unit: textStyles.labelLarge,
});
