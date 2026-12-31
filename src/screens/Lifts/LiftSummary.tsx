import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { ChevronRightIcon } from '@/components/icons';
import { LiftStill } from '@/components/LiftFigure';
import { MOVEMENTS } from '@/domain/movements';
import { formatKg, formatPastDay } from '@/format';
import { type RowFrame, useLongPressFrame } from '@/hooks/useLongPressFrame';
import { useScaledIconSize } from '@/hooks/useScaledIconSize';
import type { LiftOverview } from '@/services/liftService';
import { strings } from '@/strings';
import { colors, space, STACKED_LAYOUT_FONT_SCALE, textStyles } from '@/theme';
import { LiftsListCard } from './LiftsListCard';

const FIGURE_SIZE = 48;

/**
 * One lift, on its own grey card: a small figure doing it, when it was last lifted ("Last
 * 17 Dec") above its name, and the 1RM (section 7). With large text the name needs the
 * figure's room. No plates, no record: the list is the way to the lift. The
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
  onLongPress?: (frame: RowFrame) => void;
  /** VoiceOver's "Hide" action; left out on the last lift on the list. */
  onHide?: () => void;
}) => {
  const { currentOneRepMax: oneRepMax, key, lastLiftedOn } = lift;
  const { iconSize } = useScaledIconSize(18);
  const { fontScale } = useWindowDimensions();
  const hasRoomForFigure = fontScale <= STACKED_LAYOUT_FONT_SCALE;
  const { rowRef, openMenu } = useLongPressFrame(onLongPress);
  return (
    <LiftsListCard
      accessibilityRole="button"
      accessibilityHint={strings.lifts.list.openHint}
      testID={`lift-row-${key}`}
      ref={rowRef}
      onPress={onPress}
      onLongPress={openMenu}
      accessibilityActions={onHide ? [{ name: 'hide', label: strings.lifts.list.hide }] : undefined}
      onAccessibilityAction={(event) => {
        if (event.nativeEvent.actionName === 'hide') onHide?.();
      }}
      style={styles.card}
    >
      {hasRoomForFigure && <LiftStill movement={MOVEMENTS[key]} size={FIGURE_SIZE} />}
      <View style={styles.texts}>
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
            {oneRepMax ? (
              <View style={styles.oneRepMax}>
                <Text style={styles.kg} testID={`lift-row-${key}-kg`}>
                  {formatKg(oneRepMax.kg)}
                </Text>
                <Text style={styles.unit}>{strings.common.kg}</Text>
              </View>
            ) : (
              <Text style={styles.prompt} testID={`lift-row-${key}-set-one-rep-max`}>
                {strings.lifts.list.setOneRepMax}
              </Text>
            )}
            <ChevronRightIcon size={iconSize} color={colors.muted} />
          </View>
        </View>
      </View>
    </LiftsListCard>
  );
};

const styles = StyleSheet.create({
  card: { gap: space.m },
  texts: { flex: 1, gap: space.xxs },
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    columnGap: space.m,
  },
  name: { ...textStyles.strong, flexShrink: 1 },
  trailing: { flexDirection: 'row', alignItems: 'center', gap: space.s, marginLeft: 'auto' },
  // The unit sits raised at the number's top, small, as on the brand sketch.
  oneRepMax: { flexDirection: 'row', alignItems: 'flex-start', gap: space.xxs },
  kg: textStyles.rowNumber,
  prompt: { ...textStyles.strongSmall, color: colors.muted },
  unit: { ...textStyles.label, color: colors.ink },
});
