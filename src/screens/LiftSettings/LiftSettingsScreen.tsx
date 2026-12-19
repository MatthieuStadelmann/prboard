import type { StaticScreenProps } from '@react-navigation/native';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { ReadFailure } from '@/components/ReadFailure';
import { strings } from '@/strings';
import { borderWidths, colors, layout, space, textStyles } from '@/theme';
import { BarToggle } from './BarToggle';
import { useHideFromList } from './hooks/useHideFromList';
import { useLiftSettings } from './hooks/useLiftSettings';

const copy = strings.liftSettings;

/**
 * Canvas "PR Board — Lift detail tabs", artboard T3: the lift's bar and Hide from list,
 * from the "…" on Lift detail (section 7). Picking a bar keeps the sheet open; the % table
 * changes behind it.
 */
export const LiftSettingsScreen = ({
  route,
}: StaticScreenProps<{
  liftId: string;
  /** The Lift detail that opened the sheet: it shows the bar picked here at once. */
  liftDetailKey: string;
}>) => {
  const { liftId, liftDetailKey } = route.params;
  const { lift, barKg, pickBar, hasFailed, retry } = useLiftSettings(liftId, liftDetailKey);
  const { hideFromList } = useHideFromList(liftId, lift?.key);
  if (hasFailed) return <ReadFailure onRetry={retry} />;
  if (!lift) return null;
  const canHide = !lift.isLastOnList;

  return (
    // A plain view, like the other sheets: the native sheet sizes itself to it.
    <View style={styles.sheet} testID="lift-settings-sheet">
      <Text style={textStyles.headerTitle} accessibilityRole="header">
        {strings.lifts.names[lift.key]}
      </Text>

      {barKg !== null && (
        <View style={styles.barRow}>
          <View style={styles.barText}>
            <Text style={textStyles.strong}>{copy.bar}</Text>
            <Text style={textStyles.footnote}>{copy.barNote}</Text>
          </View>
          <BarToggle barKg={barKg} onPick={pickBar} />
        </View>
      )}

      {barKg !== null && canHide && <View style={styles.rule} />}

      {canHide && (
        <View style={styles.hide}>
          <Pressable
            accessibilityRole="button"
            accessibilityHint={copy.hideNote}
            testID="hide-from-list"
            hitSlop={layout.linkHitSlop}
            style={styles.hideButton}
            onPress={hideFromList}
          >
            <Text style={styles.hideText}>{copy.hideFromList}</Text>
          </Pressable>
          <Text style={textStyles.label}>{copy.hideNote}</Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  sheet: {
    gap: space.xl,
    paddingTop: space.xxl,
    paddingBottom: space.xxxl,
    paddingHorizontal: layout.screenPadding,
    backgroundColor: colors.paper,
  },
  barRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space.m,
  },
  barText: { flexShrink: 1, gap: space.xs },
  rule: { height: borderWidths.hairline, backgroundColor: colors.card },
  hide: { gap: space.xs },
  hideButton: { alignSelf: 'flex-start' },
  hideText: { ...textStyles.strong, textDecorationLine: 'underline' },
});
