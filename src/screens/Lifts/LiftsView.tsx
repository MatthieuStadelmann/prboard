import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { LayoutAnimationConfig } from 'react-native-reanimated';
import { MoreIcon } from '@/components/icons';
import { RoundIconButton } from '@/components/RoundIconButton';
import { SwipeAction } from '@/components/SwipeAction';
import type { LiftGroup } from '@/domain/lifts';
import { useBorderColors } from '@/hooks/useBorderColors';
import type { RowFrame } from '@/hooks/useLongPressFrame';
import type { LiftOverview } from '@/services/liftService';
import { strings } from '@/strings';
import { borderWidths, colors, fonts, layout, radius, space, textStyles } from '@/theme';
import { fadeIn, fadeOut, rowsMove } from '@/utils/listMotion';
import { AddLiftButton } from './AddLiftButton';
import { LiftGroupTabs } from './LiftGroupTabs';
import { LiftSummary } from './LiftSummary';

const copy = strings.lifts.list;

// Canvas "PR Board — A little more nerdy", artboard "Lifts · each 1RM as its plates":
// one grey card per lift, the count after the name. Not its plate strip; the date line
// is now the last-lifted day (canvas "PR Board — Lifts row with a new record", P1;
// requirements section 7). Canvas "PR Board — Olympic lifts on the Lifts list", B: the
// Strength and Olympic tabs. Canvas "PR Board — Edit lifts at scale": the
// "+ Add lift" card and swipe to hide (B1), the long-press menu (H2) and the Undo bar (H3).
// Props in, callbacks out: the app's screen and the website both render it.
export const LiftsView = ({
  lifts,
  liftCount,
  today,
  group,
  hasTabs,
  canHide,
  canAddLift,
  onPickGroup,
  onOpenSettings,
  onOpenLift,
  onOpenMenu,
  onHideLift,
  onAddLift,
  devLinks,
}: {
  /** The lifts of the tab shown. */
  lifts: LiftOverview[];
  /** How many lifts are on the board, both tabs. */
  liftCount: number;
  today: string;
  group: LiftGroup;
  hasTabs: boolean;
  canHide: boolean;
  /** Whether a lift of this tab is hidden. */
  canAddLift: boolean;
  onPickGroup: (group: LiftGroup) => void;
  onOpenSettings: () => void;
  onOpenLift: (lift: LiftOverview) => void;
  onOpenMenu: (lift: LiftOverview, frame: RowFrame) => void;
  onHideLift: (lift: LiftOverview) => void;
  onAddLift: () => void;
  devLinks: ReactNode;
}) => {
  const { toBorderColor } = useBorderColors();
  return (
    <>
      <View
        style={[
          styles.header,
          !hasTabs && [styles.headerRule, { borderBottomColor: toBorderColor(colors.rule) }],
        ]}
      >
        <Text style={styles.title} accessibilityRole="header" testID="lifts-title">
          {copy.title}
          {/* How many lifts are on the board; VoiceOver reads the rows instead. */}
          <Text style={styles.count} accessibilityElementsHidden>
            {' '}
            {liftCount}
          </Text>
        </Text>
        <RoundIconButton
          Icon={MoreIcon}
          label={strings.appSettings.title}
          testID="app-settings"
          onPress={onOpenSettings}
        />
      </View>
      {hasTabs && <LiftGroupTabs group={group} onPick={onPickGroup} />}
      {/* A key per tab: each one opens at its top. */}
      <ScrollView key={group} contentContainerStyle={styles.content}>
        {/* Hiding a lift closes its gap, Undo opens it again; the first draw
            and switching tabs don't animate. */}
        <LayoutAnimationConfig skipEntering skipExiting>
          <View style={styles.lifts}>
            {lifts.map((lift) => (
              <Animated.View key={lift.id} layout={rowsMove} entering={fadeIn} exiting={fadeOut}>
                {/* Ink, not red: nothing is deleted (section 7). */}
                <SwipeAction
                  label={copy.hide}
                  color={colors.ink}
                  isEnabled={canHide}
                  onPress={() => onHideLift(lift)}
                  style={styles.liftShape}
                  testID={`lift-row-${lift.key}-swipe-hide`}
                >
                  <LiftSummary
                    lift={lift}
                    today={today}
                    onPress={() => onOpenLift(lift)}
                    onLongPress={(frame) => onOpenMenu(lift, frame)}
                    onHide={canHide ? () => onHideLift(lift) : undefined}
                  />
                </SwipeAction>
              </Animated.View>
            ))}
            {canAddLift && (
              <Animated.View layout={rowsMove} entering={fadeIn} exiting={fadeOut}>
                <AddLiftButton onPress={onAddLift} />
              </Animated.View>
            )}
          </View>
        </LayoutAnimationConfig>
        {devLinks}
      </ScrollView>
    </>
  );
};

const styles = StyleSheet.create({
  // The app's name heads the home screen: bold, closer to the wordmark's weight.
  title: { ...textStyles.headerTitle, fontFamily: fonts.bold, flexShrink: 1 },
  count: { ...textStyles.label, color: colors.ink },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space.m,
    paddingVertical: space.s,
    marginHorizontal: layout.screenPadding,
  },
  /** Without tabs, which bring their own line. */
  headerRule: { borderBottomWidth: borderWidths.hairline },
  content: {
    paddingHorizontal: layout.screenPadding,
    paddingTop: space.l,
    paddingBottom: space.xl,
  },
  lifts: { gap: space.s },
  liftShape: { borderRadius: radius.card, overflow: 'hidden' },
});
