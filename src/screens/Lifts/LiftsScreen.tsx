import { type StaticScreenProps, useNavigation } from '@react-navigation/native';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { LayoutAnimationConfig } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { EyeOffIcon, MoreIcon } from '@/components/icons';
import { LongPressMenu } from '@/components/LongPressMenu';
import { ReadFailure } from '@/components/ReadFailure';
import { RoundIconButton } from '@/components/RoundIconButton';
import { SwipeAction } from '@/components/SwipeAction';
import { useBorderColors } from '@/hooks/useBorderColors';
import { useHideLift } from '@/hooks/useHideLift';
import type { RowFrame } from '@/hooks/useLongPressFrame';
import type { LiftOverview } from '@/services/liftService';
import { strings } from '@/strings';
import { borderWidths, colors, fonts, layout, radius, space, textStyles } from '@/theme';
import { fadeIn, fadeOut, rowsMove } from '@/utils/listMotion';
import { AddLiftButton } from './AddLiftButton';
import { DevLink } from './DevLink';
import { HiddenLiftBar } from './HiddenLiftBar';
import { useFillTestData } from './hooks/useFillTestData';
import { useHiddenLiftNotice } from './hooks/useHiddenLiftNotice';
import { useLiftGroupTab } from './hooks/useLiftGroupTab';
import { useRestartOnboarding } from './hooks/useRestartOnboarding';
import { useShowAmrapSheet } from './hooks/useShowAmrapSheet';
import { useLiftOverviews } from './hooks/useLiftOverviews';
import { LiftGroupTabs } from './LiftGroupTabs';
import { LiftSummary } from './LiftSummary';
import type { HiddenLiftNotice } from './types';

const copy = strings.lifts.list;

// Canvas "PR Board — A little more nerdy", artboard "Lifts · each 1RM as its plates":
// one grey card per lift, the count after the name. Not its plate strip; the date line
// is now the last-lifted day (canvas "PR Board — Lifts row with a new record", P1;
// requirements section 7). Canvas "PR Board — Olympic lifts on the Lifts list", B: the
// Strength and Olympic tabs. Canvas "PR Board — Edit lifts at scale": the
// "+ Add lift" card and swipe to hide (B1), the long-press menu (H2) and the Undo bar (H3).
export const LiftsScreen = ({
  route,
}: StaticScreenProps<{ hiddenLift?: HiddenLiftNotice } | undefined>) => {
  const navigation = useNavigation();
  const { toBorderColor } = useBorderColors();
  const { lifts, hasFailed, retry } = useLiftOverviews();
  const { group, pickGroup, hasTabs, liftsInTab } = useLiftGroupTab(lifts?.overviews ?? []);
  const { hide } = useHideLift();
  const notice = route.params?.hiddenLift;
  const { dismiss, undo } = useHiddenLiftNotice(notice, retry);
  const [menu, setMenu] = useState<{ lift: LiftOverview; frame: RowFrame } | null>(null);
  const { showAmrapSheet } = useShowAmrapSheet(lifts?.overviews ?? []);
  const { confirmRestart } = useRestartOnboarding();
  const { confirmFill } = useFillTestData(lifts?.overviews ?? [], retry);
  if (hasFailed) return <ReadFailure onRetry={retry} />;
  if (!lifts) return <SafeAreaView style={styles.screen} />;

  const { overviews, today } = lifts;
  // One lift stays in each tab: the last one has no Hide (section 7).
  const canHide = liftsInTab.length > 1;
  const hideLift = async (lift: LiftOverview) => {
    setMenu(null);
    if (!(await hide(lift.id))) return;
    navigation.setParams({ hiddenLift: { id: lift.id, key: lift.key } });
    retry();
  };

  return (
    <SafeAreaView style={styles.screen} edges={['top', 'left', 'right']}>
      {/* The next tap anywhere on the list ends the Undo bar (it sits outside, so its own
          Undo still works); the tap goes on to whatever it hit. */}
      <View
        style={styles.screen}
        onStartShouldSetResponderCapture={() => {
          if (notice) dismiss();
          return false;
        }}
      >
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
              {overviews.length}
            </Text>
          </Text>
          <RoundIconButton
            Icon={MoreIcon}
            label={strings.appSettings.title}
            testID="app-settings"
            onPress={() => navigation.navigate('AppSettings')}
          />
        </View>
        {hasTabs && <LiftGroupTabs group={group} onPick={pickGroup} />}
        {/* A key per tab: each one opens at its top. */}
        <ScrollView key={group} contentContainerStyle={styles.content}>
          {/* Hiding a lift closes its gap, Undo opens it again; the first draw
              and switching tabs don't animate. */}
          <LayoutAnimationConfig skipEntering skipExiting>
            <View style={styles.lifts}>
              {liftsInTab.map((lift) => (
                <Animated.View key={lift.id} layout={rowsMove} entering={fadeIn} exiting={fadeOut}>
                  {/* Ink, not red: nothing is deleted (section 7). */}
                  <SwipeAction
                    label={copy.hide}
                    color={colors.ink}
                    isEnabled={canHide}
                    onPress={() => hideLift(lift)}
                    style={styles.liftShape}
                    testID={`lift-row-${lift.key}-swipe-hide`}
                  >
                    <LiftSummary
                      lift={lift}
                      today={today}
                      onPress={() => navigation.navigate('LiftDetail', { liftId: lift.id })}
                      onLongPress={(frame) => setMenu({ lift, frame })}
                      onHide={canHide ? () => hideLift(lift) : undefined}
                    />
                  </SwipeAction>
                </Animated.View>
              ))}
              {lifts.groupsWithHiddenLifts.includes(group) && (
                <Animated.View layout={rowsMove} entering={fadeIn} exiting={fadeOut}>
                  <AddLiftButton onPress={() => navigation.navigate('AddLift')} />
                </Animated.View>
              )}
            </View>
          </LayoutAnimationConfig>
          {__DEV__ && (
            <>
              <DevLink
                label={strings.lifts.list.devFillTestData.link}
                onPress={confirmFill}
                testID="dev-fill-test-data"
              />
              <DevLink
                label={strings.lifts.list.devShowAmrapSheet.link}
                onPress={showAmrapSheet}
                testID="dev-show-amrap-sheet"
              />
              <DevLink
                label={strings.lifts.list.devRestartOnboarding.link}
                onPress={confirmRestart}
                testID="dev-restart-onboarding"
              />
            </>
          )}
        </ScrollView>
      </View>
      {notice && <HiddenLiftBar liftName={strings.lifts.names[notice.key]} onUndo={undo} />}
      {menu && (
        <LongPressMenu
          frame={menu.frame}
          label={strings.lifts.names[menu.lift.key]}
          action={{
            label: copy.hideFromList,
            Icon: EyeOffIcon,
            isDisabled: !canHide,
            onPress: () => hideLift(menu.lift),
            testID: 'lift-menu-hide',
          }}
          onClose={() => setMenu(null)}
          testID="lift-menu"
        >
          <LiftSummary lift={menu.lift} today={today} />
        </LongPressMenu>
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.paper },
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
