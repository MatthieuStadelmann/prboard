import { useRef } from 'react';
import { StyleSheet, Text, View, type PressableInstance } from 'react-native';
import { ChevronRightIcon } from '@/components/icons';
import { isBodyweightOnly } from '@/domain/lifts';
import { formatLoad, formatLoadUnit, formatPastDay } from '@/format';
import { useScaledIconSize } from '@/hooks/useScaledIconSize';
import type { LiftOverview } from '@/services/liftService';
import { strings } from '@/strings';
import { colors, space, textStyles } from '@/theme';
import { LiftsListCard } from './LiftsListCard';
import type { LiftCardFrame } from './types';

/**
 * One lift, on its own grey card: when it was last lifted ("Last 17 Dec") above its name,
 * and the 1RM (section 7). No plates, no record: the list is the way to the lift. The
 * chevron says the row opens the lift (iOS convention); a lift without a 1RM prompts to
 * set one (section 2) instead of showing a grey dash that reads as disabled. A long-press
 * opens its menu, and VoiceOver gets "Hide" as an action (section 7). Without handlers
 * it's a still copy (the one the long-press menu lifts above the scrim).
 */
export const LiftSummary = ({
  lift,
  today,
  onPress,
  onLongPress,
  onHide,
}: {
  lift: LiftOverview;
  /** The day the list was read: a last-lifted day from another year shows its year. */
  today: string;
  onPress?: () => void;
  /** Gets where the card sits on screen, to lift it and open the menu under it. */
  onLongPress?: (frame: LiftCardFrame) => void;
  /** VoiceOver's "Hide" action; left out on the last lift on the list. */
  onHide?: () => void;
}) => {
  const { currentOneRepMax: oneRepMax, equipment, key, lastLiftedOn } = lift;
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
    <LiftsListCard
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
      style={styles.card}
    >
      {/* Above the name and the 1RM, like "Tested 12 Nov" on Lift detail. Never logged (a
          1RM from onboarding or Change isn't lifting): no line. */}
      {lastLiftedOn && (
        <Text style={textStyles.label} testID={`lift-row-${key}-last-lifted`}>
          {strings.lifts.list.lastLifted(formatPastDay(lastLiftedOn, today))}
        </Text>
      )}
      <View style={styles.row}>
        <Text style={styles.name}>{strings.lifts.names[key]}</Text>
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
      </View>
    </LiftsListCard>
  );
};

const styles = StyleSheet.create({
  // The card is a row by default; here a column: the date line, then the name and 1RM.
  card: {
    flexDirection: 'column',
    alignItems: 'stretch',
    justifyContent: 'center',
    gap: space.xxs,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space.m,
  },
  name: { ...textStyles.strong, flexShrink: 1 },
  trailing: { flexDirection: 'row', alignItems: 'center', gap: space.s },
  // The unit sits raised at the number's top, small, as on the brand sketch.
  oneRepMax: { flexDirection: 'row', alignItems: 'flex-start', gap: space.xxs },
  kg: textStyles.rowNumber,
  prompt: { ...textStyles.strongSmall, color: colors.muted },
  bodyweight: textStyles.strongSmall,
  unit: { ...textStyles.label, color: colors.ink },
});
