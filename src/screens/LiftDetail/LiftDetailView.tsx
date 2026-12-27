import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import { BackButton } from '@/components/BackButton';
import { MoreIcon } from '@/components/icons';
import { PrimaryButton } from '@/components/PrimaryButton';
import { RoundIconButton } from '@/components/RoundIconButton';
import { isBodyweightOnly } from '@/domain/lifts';
import { buildPercentTable, findTableBarKg } from '@/domain/percentTable';
import { formatLoad, formatLoadUnit, formatLoadWithUnit, formatOneRepMaxSource } from '@/format';
import type { LiftDetails } from '@/services/liftService';
import type { LogSummary } from '@/services/logService';
import { strings } from '@/strings';
import { colors, layout, MAX_DISPLAY_FONT_SCALE, space, textStyles } from '@/theme';
import { useCompactTitle } from './hooks/useCompactTitle';
import { LiftDetailTabs } from './LiftDetailTabs';
import { SessionsTab } from './SessionsTab';
import type { LiftDetailTab } from './types';
import type { MonthOfLogs } from './utils/groupLogsByMonth';
import { hasLiftSettings } from './utils/hasLiftSettings';
import { WeightsTab } from './WeightsTab';

const copy = strings.liftDetail;

/**
 * Lift detail as drawn (sections 3, 7): the 1RM, then underline tabs that pin when
 * scrolled: Weights (the 1RM on the bar, the % table with plates) and Sessions (every
 * log under month headers). Props in, callbacks out: the app's screen and the website
 * both render it.
 */
export const LiftDetailView = ({
  lift,
  months,
  logCount,
  tab,
  highlightedLogId,
  onPickTab,
  onBack,
  onOpenSettings,
  onSetOneRepMax,
  onLogSession,
  onOpenLog,
  onDeleteLog,
}: {
  lift: LiftDetails;
  months: MonthOfLogs<LogSummary>[];
  logCount: number;
  tab: LiftDetailTab;
  /** The log just saved: its row on Sessions is highlighted once. */
  highlightedLogId: string | null;
  onPickTab: (tab: LiftDetailTab) => void;
  onBack: () => void;
  onOpenSettings: () => void;
  onSetOneRepMax: () => void;
  onLogSession: () => void;
  onOpenLog: (logId: string) => void;
  /** Asks before deleting. */
  onDeleteLog: (logId: string) => void;
}) => {
  const { currentOneRepMax: oneRepMax, equipment, key } = lift;
  const barKg = findTableBarKg(oneRepMax?.kg ?? null, equipment, lift.chosenBarKg);
  const percentRows = oneRepMax && buildPercentTable(oneRepMax.kg, barKg);
  // A pull-up 1RM of +0: the word joins the source line instead of a big number (section 7).
  const isBodyweightOneRepMax = !!oneRepMax && isBodyweightOnly(oneRepMax.kg, equipment);
  // "Back Squat 140 kg" in the top bar once the title has scrolled away.
  const compactLoad = oneRepMax && ` ${formatLoadWithUnit(oneRepMax.kg, equipment)}`;
  const { scrollRef, onScroll, onTabsLayout, compactTitleOpacity, scrollToTop } = useCompactTitle();
  const changeLink = (
    <Pressable
      accessibilityRole="button"
      testID="change-one-rep-max"
      hitSlop={layout.linkHitSlop}
      onPress={onSetOneRepMax}
    >
      <Text style={styles.change}>{copy.changeOneRepMax}</Text>
    </Pressable>
  );
  const sourceLine = oneRepMax && (
    <View style={styles.sourceLine}>
      <Text style={styles.source} testID="one-rep-max-source">
        {formatOneRepMaxSource(oneRepMax)}
        {isBodyweightOneRepMax && strings.common.separator + strings.common.bodyweight}
      </Text>
      {isBodyweightOneRepMax && changeLink}
    </View>
  );

  return (
    <View style={styles.screen}>
      <View style={styles.header}>
        <BackButton onPress={onBack} />
        {/* The title block's short form, once it has scrolled away; VoiceOver reads the full one. */}
        <Animated.Text
          style={[styles.compactTitle, { opacity: compactTitleOpacity }]}
          numberOfLines={1}
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
        >
          {strings.lifts.names[key]}
          {oneRepMax && <Text style={styles.compactLoad}>{compactLoad}</Text>}
        </Animated.Text>
        {hasLiftSettings({ barKg, isLastOnList: lift.isLastOnList }) && (
          <RoundIconButton
            Icon={MoreIcon}
            label={copy.settings}
            testID="lift-settings"
            onPress={onOpenSettings}
          />
        )}
      </View>

      {/* The tabs (second child) stick under the top bar once the title has scrolled away. */}
      <Animated.ScrollView
        ref={scrollRef}
        onScroll={onScroll}
        scrollEventThrottle={16}
        stickyHeaderIndices={[1]}
        contentContainerStyle={styles.content}
      >
        <View style={styles.titleBlock}>
          <View style={styles.nameColumn}>
            {sourceLine}
            <Text style={textStyles.title} dynamicTypeRamp="largeTitle" accessibilityRole="header">
              {strings.lifts.names[key]}
            </Text>
          </View>
          {oneRepMax && !isBodyweightOneRepMax && (
            <View style={styles.weightColumn}>
              <View style={styles.oneRepMax}>
                <Text
                  style={textStyles.bigNumber}
                  maxFontSizeMultiplier={MAX_DISPLAY_FONT_SCALE}
                  testID="one-rep-max-kg"
                >
                  {formatLoad(oneRepMax.kg, equipment)}
                </Text>
                <Text
                  style={textStyles.bigNumberUnit}
                  maxFontSizeMultiplier={MAX_DISPLAY_FONT_SCALE}
                >
                  {formatLoadUnit(oneRepMax.kg, equipment)}
                </Text>
              </View>
              {changeLink}
            </View>
          )}
        </View>

        <View onLayout={onTabsLayout}>
          <LiftDetailTabs
            tab={tab}
            logCount={logCount}
            onPick={(picked) => {
              scrollToTop();
              onPickTab(picked);
            }}
          />
        </View>

        {tab === 'weights' ? (
          <WeightsTab
            oneRepMaxKg={oneRepMax?.kg ?? null}
            barKg={barKg}
            percentRows={percentRows}
            equipment={equipment}
            onSetOneRepMax={onSetOneRepMax}
            onLogSession={onLogSession}
          />
        ) : (
          <SessionsTab
            months={months}
            equipment={equipment}
            highlightedLogId={highlightedLogId}
            onOpenLog={onOpenLog}
            onDeleteLog={onDeleteLog}
          />
        )}
      </Animated.ScrollView>
      {/* Without a 1RM, Weights has Log session in its empty card; Sessions always has it here. */}
      {(oneRepMax || tab === 'sessions') && (
        <View style={styles.footer}>
          <PrimaryButton label={copy.logSession} testID="log-session" onPress={onLogSession} />
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.paper },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space.s,
    paddingTop: space.l,
    paddingHorizontal: layout.screenPadding,
    minHeight: layout.headerMinHeight,
  },
  compactTitle: { ...textStyles.strong, flex: 1 },
  compactLoad: { ...textStyles.strongSmall, color: colors.muted },
  content: { gap: space.l, paddingHorizontal: layout.screenPadding, paddingBottom: space.xl },
  titleBlock: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: space.m,
    paddingTop: space.m,
  },
  nameColumn: { flexShrink: 1, gap: space.s },
  // With large text, a pull-up's "Change 1RM" drops under the date instead of running off the screen.
  sourceLine: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: space.s },
  source: textStyles.label,
  change: textStyles.link,
  oneRepMax: { flexDirection: 'row', alignItems: 'baseline', gap: space.xs },
  weightColumn: { alignItems: 'flex-end', gap: space.xs },
  footer: { paddingTop: space.m, paddingBottom: space.xl, paddingHorizontal: layout.screenPadding },
});
