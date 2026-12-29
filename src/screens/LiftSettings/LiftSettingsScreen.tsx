import type { StaticScreenProps } from '@react-navigation/native';
import { Keyboard, Pressable, StyleSheet, Text, View } from 'react-native';
import { ReadFailure } from '@/components/ReadFailure';
import { strings } from '@/strings';
import { InfoCircleIcon } from '@/components/icons';
import { useScaledIconSize } from '@/hooks/useScaledIconSize';
import { borderWidths, colors, layout, radius, space, textStyles } from '@/theme';
import { BarToggle } from './BarToggle';
import { BodyweightSetting } from './BodyweightSetting';
import { useLiftSettings } from './hooks/useLiftSettings';
import { ShowLiftToggle } from './ShowLiftToggle';

const copy = strings.liftSettings;

/**
 * Canvas "PR Board — Lift detail tabs", artboard T3: the lift's bar weight (the
 * bodyweight on pull-ups) and whether it
 * shows on the Lifts list, from the "…" on Lift detail (section 7). Both are a pill and
 * keep the sheet open: the % table changes behind it, and a hidden lift is gone from the
 * list on the way back.
 */
export const LiftSettingsScreen = ({
  route,
}: StaticScreenProps<{
  liftId: string;
  /** The Lift detail that opened the sheet: it shows the bar picked here at once. */
  liftDetailKey: string;
}>) => {
  const { liftId, liftDetailKey } = route.params;
  const { lift, barKg, pickBar, pickShown, changeBodyweight, hasFailed, retry } = useLiftSettings(
    liftId,
    liftDetailKey,
  );
  const { iconSize } = useScaledIconSize(18);
  if (hasFailed) return <ReadFailure onRetry={retry} />;
  if (!lift) return null;
  const canHide = !lift.isLastOnList;
  const isPullUp = lift.equipment === 'bodyweight';

  return (
    <Pressable
      style={styles.sheet}
      onPress={Keyboard.dismiss}
      accessible={false}
      testID="lift-settings-sheet"
    >
      <Text style={textStyles.headerTitle} accessibilityRole="header">
        {strings.lifts.names[lift.key]}
      </Text>

      {barKg !== null && (
        <View style={styles.row}>
          <Text style={styles.rowLabel}>{copy.barWeight}</Text>
          <BarToggle barKg={barKg} onPick={pickBar} />
        </View>
      )}

      {isPullUp && <BodyweightSetting savedKg={lift.bodyweightKg} onSave={changeBodyweight} />}

      {(barKg !== null || isPullUp) && canHide && <View style={styles.rule} />}

      {canHide && (
        <View style={styles.showLift}>
          <View style={styles.row}>
            <Text style={styles.rowLabel}>{copy.showLift}</Text>
            <ShowLiftToggle isShown={!lift.isHidden} onPick={pickShown} />
          </View>
          {lift.isHidden && (
            <View style={styles.hiddenNote}>
              <InfoCircleIcon size={iconSize} color={colors.muted} />
              <Text style={styles.hiddenNoteText} testID="hidden-note">
                {copy.hiddenNote}
              </Text>
            </View>
          )}
        </View>
      )}
    </Pressable>
  );
};

const styles = StyleSheet.create({
  sheet: {
    gap: space.xl,
    paddingTop: space.xxl,
    paddingBottom: space.xxxl,
    paddingHorizontal: layout.screenPadding,
    backgroundColor: colors.sheet,
  },
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space.m,
  },
  rowLabel: { ...textStyles.strong, flexShrink: 1 },
  rule: { height: borderWidths.hairline, backgroundColor: colors.rule },
  showLift: { gap: space.m },
  hiddenNote: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.s,
    padding: space.m,
    borderRadius: radius.field,
    backgroundColor: colors.control,
  },
  hiddenNoteText: { ...textStyles.footnote, flexShrink: 1 },
});
