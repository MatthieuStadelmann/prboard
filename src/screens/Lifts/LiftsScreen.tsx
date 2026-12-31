import { type StaticScreenProps, useNavigation } from '@react-navigation/native';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { EyeOffIcon } from '@/components/icons';
import { LongPressMenu } from '@/components/LongPressMenu';
import { ReadFailure } from '@/components/ReadFailure';
import { useHideLift } from '@/hooks/useHideLift';
import type { RowFrame } from '@/hooks/useLongPressFrame';
import type { LiftOverview } from '@/services/liftService';
import { strings } from '@/strings';
import { colors } from '@/theme';
import { DevLink } from './DevLink';
import { HiddenLiftBar } from './HiddenLiftBar';
import { useFillTestData } from './hooks/useFillTestData';
import { useHiddenLiftNotice } from './hooks/useHiddenLiftNotice';
import { useLiftGroupTab } from './hooks/useLiftGroupTab';
import { useRestartOnboarding } from './hooks/useRestartOnboarding';
import { useShowAmrapSheet } from './hooks/useShowAmrapSheet';
import { useLiftOverviews } from './hooks/useLiftOverviews';
import { LiftsView } from './LiftsView';
import { LiftSummary } from './LiftSummary';
import type { HiddenLiftNotice } from './types';

const copy = strings.lifts.list;

/** The Lifts list: wires its reads and navigation to `LiftsView`. */
export const LiftsScreen = ({
  route,
}: StaticScreenProps<{ hiddenLift?: HiddenLiftNotice } | undefined>) => {
  const navigation = useNavigation();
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
        <LiftsView
          lifts={liftsInTab}
          liftCount={overviews.length}
          today={today}
          group={group}
          hasTabs={hasTabs}
          canHide={canHide}
          canAddLift={lifts.groupsWithHiddenLifts.includes(group)}
          onPickGroup={pickGroup}
          onOpenSettings={() => navigation.navigate('AppSettings')}
          onOpenLift={(lift) => navigation.navigate('LiftDetail', { liftId: lift.id })}
          onOpenMenu={(lift, frame) => setMenu({ lift, frame })}
          onHideLift={hideLift}
          onAddLift={() => navigation.navigate('AddLift')}
          devLinks={
            __DEV__ && (
              <>
                <DevLink
                  label={copy.devFillTestData.link}
                  onPress={confirmFill}
                  testID="dev-fill-test-data"
                />
                <DevLink
                  label={copy.devShowAmrapSheet.link}
                  onPress={showAmrapSheet}
                  testID="dev-show-amrap-sheet"
                />
                <DevLink
                  label={copy.devRestartOnboarding.link}
                  onPress={confirmRestart}
                  testID="dev-restart-onboarding"
                />
              </>
            )
          }
        />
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
});
