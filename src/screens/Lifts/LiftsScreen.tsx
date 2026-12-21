import { type StaticScreenProps, useNavigation } from '@react-navigation/native';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { LayoutAnimationConfig } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ReadFailure } from '@/components/ReadFailure';
import { useHideLift } from '@/hooks/useHideLift';
import type { LiftOverview } from '@/services/liftService';
import { strings } from '@/strings';
import { borderWidths, colors, fonts, layout, space, textStyles } from '@/theme';
import { playLongPressHaptic } from '@/utils/haptics';
import { AddLiftButton } from './AddLiftButton';
import { DevLink } from './DevLink';
import { HiddenLiftBar } from './HiddenLiftBar';
import { useFillTestData } from './hooks/useFillTestData';
import { useHiddenLiftNotice } from './hooks/useHiddenLiftNotice';
import { useRestartOnboarding } from './hooks/useRestartOnboarding';
import { useShowAmrapSheet } from './hooks/useShowAmrapSheet';
import { useLiftOverviews } from './hooks/useLiftOverviews';
import { LiftMenu } from './LiftMenu';
import { LiftSummary } from './LiftSummary';
import { PrivacyFooter } from './PrivacyFooter';
import { SwipeToHide } from './SwipeToHide';
import type { HiddenLiftNotice, LiftCardFrame } from './types';
import { fadeIn, fadeOut, liftsMove } from './utils/listMotion';

const copy = strings.lifts.list;

// Canvas "PR Board — A little more nerdy", artboard "Lifts · each 1RM as its plates":
// one grey card per lift, the count after the name. Not its plate strip; the date line
// is now the last-lifted day (canvas "PR Board — Lifts row with a new record", P1;
// requirements section 7). Canvas "PR Board — Edit lifts at scale": the
// "+ Add lift" card and swipe to hide (B1), the long-press menu (H2) and the Undo bar (H3).
export const LiftsScreen = ({
  route,
}: StaticScreenProps<{ hiddenLift?: HiddenLiftNotice } | undefined>) => {
  const navigation = useNavigation();
  const { lifts, hasFailed, retry } = useLiftOverviews();
  const { hide } = useHideLift();
  const notice = route.params?.hiddenLift;
  const { dismiss, undo } = useHiddenLiftNotice(notice, retry);
  const [menu, setMenu] = useState<{ lift: LiftOverview; frame: LiftCardFrame } | null>(null);
  const { showAmrapSheet } = useShowAmrapSheet(lifts?.overviews ?? []);
  const { confirmRestart } = useRestartOnboarding();
  const { confirmFill } = useFillTestData(lifts?.overviews ?? [], retry);
  if (hasFailed) return <ReadFailure onRetry={retry} />;
  if (!lifts) return <SafeAreaView style={styles.screen} />;

  const { overviews, today } = lifts;
  // One lift stays on the list: the last one has no Hide (section 7).
  const canHide = overviews.length > 1;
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
        <View style={styles.header}>
          <Text style={styles.title} accessibilityRole="header" testID="lifts-title">
            {copy.title}
            {/* How many lifts are on the board; VoiceOver reads the rows instead. */}
            <Text style={styles.count} accessibilityElementsHidden>
              {' '}
              {overviews.length}
            </Text>
          </Text>
        </View>
        {/* Six lifts fit most phones, but not a small one with a large text size. */}
        <ScrollView contentContainerStyle={styles.content}>
          {/* Hiding a lift closes its gap, Undo opens it again; the first draw doesn't animate. */}
          <LayoutAnimationConfig skipEntering>
            <View style={styles.lifts}>
              {overviews.map((lift) => (
                <Animated.View key={lift.id} layout={liftsMove} entering={fadeIn} exiting={fadeOut}>
                  <SwipeToHide
                    isEnabled={canHide}
                    onHide={() => hideLift(lift)}
                    testID={`lift-row-${lift.key}-swipe-hide`}
                  >
                    <LiftSummary
                      lift={lift}
                      today={today}
                      onPress={() => navigation.navigate('LiftDetail', { liftId: lift.id })}
                      onLongPress={(frame) => {
                        playLongPressHaptic();
                        setMenu({ lift, frame });
                      }}
                      onHide={canHide ? () => hideLift(lift) : undefined}
                    />
                  </SwipeToHide>
                </Animated.View>
              ))}
              {lifts.hasHiddenLifts && (
                <Animated.View layout={liftsMove} entering={fadeIn} exiting={fadeOut}>
                  <AddLiftButton onPress={() => navigation.navigate('AddLift')} />
                </Animated.View>
              )}
            </View>
          </LayoutAnimationConfig>
          <Animated.View layout={liftsMove}>
            <PrivacyFooter />
          </Animated.View>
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
        <LiftMenu
          lift={menu.lift}
          today={today}
          frame={menu.frame}
          canHide={canHide}
          onHide={() => hideLift(menu.lift)}
          onClose={() => setMenu(null)}
        />
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.paper },
  // The app's name heads the home screen: bold, closer to the wordmark's weight.
  title: { ...textStyles.headerTitle, fontFamily: fonts.bold },
  count: { ...textStyles.label, color: colors.ink },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: layout.tapTarget,
    paddingTop: space.l,
    paddingBottom: space.l,
    marginHorizontal: layout.screenPadding,
    borderBottomWidth: borderWidths.hairline,
    borderBottomColor: colors.card,
  },
  content: {
    paddingHorizontal: layout.screenPadding,
    paddingTop: space.l,
    paddingBottom: space.xl,
  },
  lifts: { gap: space.s },
});
