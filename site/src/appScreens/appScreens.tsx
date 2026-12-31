import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { calculateOneRepMax } from '@/domain/oneRepMax';
import { formatKg, formatLoadWithUnit } from '@/format';
import { LiftDetailView } from '@/screens/LiftDetail/LiftDetailView';
import { LogSessionView } from '@/screens/LogSession/LogSessionView';
import { PrOfferView } from '@/screens/PrOffer/PrOfferView';
import { SetOneRepMaxView } from '@/screens/SetOneRepMax/SetOneRepMaxView';
import type { LiftDetails } from '@/services/liftService';
import { strings } from '@/strings';
import { colors } from '@/theme';
import { renderNative } from './renderNative';

// The app's screens as the site shows them: a Back Squat with a tested 150 kg 1RM. Every
// number comes from the app's own maths, every word from its strings.

const noop = () => {};
const ONE_REP_MAX_KG = 150;
const SCREEN = { width: 390, height: 844 };
// iOS draws these, not the app: the dimmed screen behind a sheet, and the sheet's grabber.
const IOS_SCRIM = 'rgba(0, 0, 0, 0.35)';
const IOS_GRABBER = 'rgba(60, 60, 67, 0.3)';

const squat: LiftDetails = {
  id: 'back-squat',
  key: 'backSquat',
  equipment: 'barbell',
  group: 'strength',
  isHidden: false,
  chosenBarKg: null,
  isLastInGroup: false,
  bodyweightKg: null,
  currentOneRepMax: {
    id: 'one-rep-max',
    liftId: 'back-squat',
    kg: ONE_REP_MAX_KG,
    source: 'tested',
    date: '2026-11-12',
    logId: null,
  },
};

const liftDetail = (
  <LiftDetailView
    lift={squat}
    months={[]}
    logCount={0}
    tab="weights"
    movementTab={null}
    highlightedLogId={null}
    onPickTab={noop}
    onBack={noop}
    onOpenSettings={noop}
    onSetOneRepMax={noop}
    onLogSession={noop}
    onOpenLog={noop}
    onDeleteLog={noop}
  />
);

/** A full screen, inside an iPhone's safe areas (59 pt top, 34 bottom). */
const Screen = ({ children }: { children: ReactNode }) => (
  <View style={styles.screen}>
    <View style={styles.safeArea}>{children}</View>
  </View>
);

/** A bottom sheet over Lift detail, as the app presents Set 1RM and the PR sheet. */
const SheetOverLiftDetail = ({ children }: { children: ReactNode }) => (
  <View style={styles.screen}>
    <View style={styles.safeArea}>{liftDetail}</View>
    <View style={styles.scrim} />
    <View style={styles.sheet}>
      <View style={styles.grabber} />
      {children}
    </View>
  </View>
);

const TODAY = '2026-12-16';
const loggedSets = [
  { weightKg: 112.5, reps: 3, isAmrap: false },
  { weightKg: 112.5, reps: 3, isAmrap: false },
  { weightKg: 112.5, reps: 2, isAmrap: false },
];

const screens = {
  liftDetail: <Screen>{liftDetail}</Screen>,
  prSheet: (
    <SheetOverLiftDetail>
      <PrOfferView
        kg={157.5}
        eyebrow={strings.prOffer.newOneRepMax.eyebrow}
        body={strings.prOffer.newOneRepMax.body(formatLoadWithUnit(ONE_REP_MAX_KG))}
        cta={strings.prOffer.newOneRepMax.cta}
        barKg={20}
        isSaving={false}
        onAccept={noop}
      />
    </SheetOverLiftDetail>
  ),
  logSession: (
    <Screen>
      <LogSessionView
        liftName={strings.lifts.names.backSquat}
        equipment="barbell"
        isEditing={false}
        draft={{
          date: TODAY,
          note: '',
          sets: loggedSets,
          mode: 'percent',
          reps: 3,
          percent: 75,
          fillKg: 112.5,
        }}
        today={TODAY}
        currentOneRepMax={formatLoadWithUnit(ONE_REP_MAX_KG)}
        showsPercent
        fillWeight={{ text: '112.5', changeText: noop, settle: noop, error: null }}
        setWeights={{
          textFor: (index) => formatKg(loggedSets[index].weightKg),
          errorFor: () => null,
          changeText: noop,
          settle: () => true,
        }}
        bodyweight={null}
        typedCounts={{
          textFor: () => null,
          errorFor: () => null,
          changeText: noop,
          settle: () => true,
        }}
        canSave
        onBack={noop}
        onPickDay={noop}
        onSwitchMode={noop}
        onChangeSetCount={noop}
        onChangeSchemeReps={noop}
        onChangePercent={noop}
        onChangeSet={noop}
        onMarkLastSetAmrap={noop}
        onChangeNote={noop}
        onSave={noop}
        onDelete={noop}
      />
    </Screen>
  ),
  setOneRepMax: (
    <SheetOverLiftDetail>
      <SetOneRepMaxView
        liftName={strings.lifts.names.backSquat}
        row={{
          key: 'backSquat',
          equipment: 'barbell',
          group: 'strength',
          draft: { weightText: '120', reps: 5, nudgeKg: 0 },
          error: null,
          oneRepMax: calculateOneRepMax(120, 5, squat, null),
        }}
        bodyweight={null}
        canSave
        onChangeText={noop}
        onSettleText={noop}
        onChangeReps={noop}
        onNudgeEstimate={noop}
        onSave={noop}
      />
    </SheetOverLiftDetail>
  ),
};

export type AppScreenName = keyof typeof screens;

/** Each screen's HTML, and the CSS react-native-web made for all of them. */
export const renderAppScreens = () => {
  const html = {} as Record<AppScreenName, string>;
  let css = '';
  for (const name of Object.keys(screens) as AppScreenName[]) {
    const rendered = renderNative(screens[name]);
    html[name] = rendered.html;
    // react-native-web keeps one style sheet for the whole build: the last one has it all.
    css = rendered.css;
  }
  return { html, css };
};

const styles = StyleSheet.create({
  screen: { ...SCREEN, backgroundColor: colors.paper, overflow: 'hidden' },
  safeArea: { flex: 1, paddingTop: 59, paddingBottom: 34 },
  scrim: { ...StyleSheet.absoluteFill, zIndex: 1, backgroundColor: IOS_SCRIM },
  sheet: {
    position: 'absolute',
    zIndex: 2,
    left: 0,
    right: 0,
    bottom: 0,
    paddingBottom: 34,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    backgroundColor: colors.paper,
    overflow: 'hidden',
  },
  grabber: {
    position: 'absolute',
    zIndex: 2,
    top: 5,
    alignSelf: 'center',
    width: 36,
    height: 5,
    borderRadius: 3,
    backgroundColor: IOS_GRABBER,
  },
});
