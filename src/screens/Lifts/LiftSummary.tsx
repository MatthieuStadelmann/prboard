import { useRef } from 'react';
import { Platform, Pressable, StyleSheet, Text, View, type PressableInstance } from 'react-native';
import { ChevronRightIcon } from '@/components/icons';
import { RecordBadge } from '@/components/RecordBadge';
import { isBodyweightOnly } from '@/domain/lifts';
import { formatLoad, formatLoadUnit, formatLoadWithUnit } from '@/format';
import { useScaledIconSize } from '@/hooks/useScaledIconSize';
import type { LiftOverview } from '@/services/liftService';
import { strings } from '@/strings';
import { colors, layout, radius, space, textStyles } from '@/theme';
import { OneRepMaxPlates } from './OneRepMaxPlates';
import type { LiftCardFrame } from './types';

/**
 * One lift, on its own grey card: its name, a recent record as a pill ("New 3RM", section
 * 7, N3), the 1RM as its plates, and the 1RM. The chevron says the row opens the lift
 * (iOS convention); a lift without a 1RM prompts to set one (section 2) instead of
 * showing a grey dash that reads as disabled. A long-press opens its menu, and VoiceOver
 * gets "Hide" as an action (section 7). Without handlers it's a still copy (the one the
 * long-press menu lifts above the scrim).
 */
export const LiftSummary = ({
  lift,
  onPress,
  onLongPress,
  onHide,
}: {
  lift: LiftOverview;
  onPress?: () => void;
  /** Gets where the card sits on screen, to lift it and open the menu under it. */
  onLongPress?: (frame: LiftCardFrame) => void;
  /** VoiceOver's "Hide" action; left out on the last lift on the list. */
  onHide?: () => void;
}) => {
  const { currentOneRepMax: oneRepMax, equipment, key, newRecord } = lift;
  const { iconSize } = useScaledIconSize(18);
  const cardRef = useRef<PressableInstance>(null);
  const openMenu =
    onLongPress &&
    (() =>
      cardRef.current?.measureInWindow((x, y, width, height) =>
        onLongPress({ x, y, width, height }),
      ));
  const load = oneRepMax && formatLoad(oneRepMax.kg, equipment);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityHint={strings.lifts.list.openHint}
      testID={`lift-row-${key}`}
      ref={cardRef}
      onPress={onPress}
      onLongPress={openMenu}
      accessibilityActions={onHide ? [{ name: 'hide', label: strings.lifts.list.hide }] : undefined}
      onAccessibilityAction={(event) => {
        if (event.nativeEvent.actionName === 'hide') onHide?.();
      }}
      // Android's own press feedback is the ripple; iOS rows dim.
      android_ripple={{ color: colors.surface }}
      style={({ pressed }) => [styles.row, pressed && Platform.OS === 'ios' && styles.pressed]}
    >
      <View style={styles.nameColumn}>
        <Text style={styles.name}>{strings.lifts.names[key]}</Text>
        {newRecord && (
          // A pill like Last sessions' badges: filled red for the PR, outlined for a rep record.
          <View style={styles.badge}>
            <RecordBadge
              reps={newRecord.reps}
              label={strings.lifts.list.newRecord(newRecord.reps)}
              accessibilityLabel={strings.lifts.list.newRecordLabel(
                newRecord.reps,
                formatLoadWithUnit(newRecord.kg, equipment),
              )}
              testID={`lift-row-${key}-new-record`}
            />
          </View>
        )}
        {oneRepMax && equipment === 'barbell' && (
          <OneRepMaxPlates oneRepMaxKg={oneRepMax.kg} chosenBarKg={lift.chosenBarKg} />
        )}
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
    minHeight: layout.liftCardMinHeight,
    gap: space.m,
    paddingVertical: space.m,
    paddingHorizontal: space.l,
    borderRadius: radius.card,
    backgroundColor: colors.card,
    // Keeps the Android ripple inside the rounded corners.
    overflow: 'hidden',
  },
  pressed: { opacity: 0.6 },
  nameColumn: { flexShrink: 1, gap: space.xs },
  name: textStyles.strong,
  // As wide as its text, not the column.
  badge: { alignSelf: 'flex-start' },
  trailing: { flexDirection: 'row', alignItems: 'center', gap: space.s },
  // The unit sits raised at the number's top, small, as on the brand sketch.
  oneRepMax: { flexDirection: 'row', alignItems: 'flex-start', gap: space.xxs },
  kg: textStyles.rowNumber,
  prompt: { ...textStyles.strongSmall, color: colors.muted },
  bodyweight: textStyles.strongSmall,
  unit: { ...textStyles.label, color: colors.ink },
});
