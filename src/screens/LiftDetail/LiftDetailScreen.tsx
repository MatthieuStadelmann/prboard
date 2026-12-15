import { StackActions, StaticScreenProps, useNavigation } from '@react-navigation/native';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BackButton } from '@/components/BackButton';
import { Card } from '@/components/Card';
import { LoadedBar } from '@/components/LoadedBar';
import { OutlineButton } from '@/components/OutlineButton';
import { PrimaryButton } from '@/components/PrimaryButton';
import { ReadFailure } from '@/components/ReadFailure';
import { buildPercentTable, isEveryRowBodyweight, resolveBarKg } from '@/domain/percentTable';
import { isBodyweightOnly } from '@/domain/lifts';
import { formatLoad, formatLoadUnit, formatOneRepMaxSource } from '@/format';
import { useHideLift } from '@/hooks/useHideLift';
import { strings } from '@/strings';
import { colors, layout, MAX_DISPLAY_FONT_SCALE, space, textStyles } from '@/theme';
import { AmrapWarning } from './AmrapWarning';
import { BarToggle } from './BarToggle';
import { useAmrapWarning } from './hooks/useAmrapWarning';
import { useLastSessions } from './hooks/useLastSessions';
import { useLiftDetails } from './hooks/useLiftDetails';
import { LastSessions } from './LastSessions';
import { PercentTable } from './PercentTable';

const copy = strings.liftDetail;

/**
 * The 1RM on the bar, % table with plates, bar toggle, the AMRAP warning and last
 * sessions (sections 3, 5, 7).
 */
export const LiftDetailScreen = ({ route }: StaticScreenProps<{ liftId: string }>) => {
  const { liftId } = route.params;
  const navigation = useNavigation();
  const liftRead = useLiftDetails(liftId);
  const logsRead = useLastSessions(liftId);
  const amrapRead = useAmrapWarning(liftId);
  const { hide } = useHideLift();
  if (liftRead.hasFailed || logsRead.hasFailed || amrapRead.hasFailed) {
    const retry = () => {
      liftRead.retry();
      logsRead.retry();
      amrapRead.retry();
    };
    return <ReadFailure onRetry={retry} />;
  }
  const { lift, pickBar } = liftRead;
  const { logs, hasMore } = logsRead;
  if (!lift || !logs) return <SafeAreaView style={styles.screen} />;

  const { currentOneRepMax: oneRepMax, equipment, key } = lift;
  // Pull-ups have no bar; without a 1RM there's no table to switch.
  const barKg =
    oneRepMax && equipment === 'barbell' ? resolveBarKg(oneRepMax.kg, lift.chosenBarKg) : null;
  const openSetOneRepMax = () => navigation.navigate('SetOneRepMax', { liftId, liftKey: key });
  const openLogSession = () => navigation.navigate('LogSession', { liftId });
  const { warning: amrapWarning } = amrapRead;
  const percentRows = oneRepMax && buildPercentTable(oneRepMax.kg, barKg);
  // A pull-up 1RM of +0: the word joins the source line instead of a big number (section 7).
  const isBodyweightOneRepMax = !!oneRepMax && isBodyweightOnly(oneRepMax.kg, equipment);
  // Back to the list, which says "Strict Press hidden" with an Undo (section 7).
  const hideFromList = async () => {
    if (!(await hide(liftId))) return;
    navigation.dispatch(
      StackActions.popTo('Lifts', { hiddenLift: { id: liftId, key } }, { merge: true }),
    );
  };

  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.header}>
        <BackButton />
        {barKg !== null && <BarToggle barKg={barKg} onPick={pickBar} />}
      </View>

      {/* The table and three sessions overflow small phones. */}
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.titleBlock}>
          <View style={styles.nameColumn}>
            {oneRepMax && (
              <View style={styles.sourceLine}>
                <Text style={styles.source} testID="one-rep-max-source">
                  {formatOneRepMaxSource(oneRepMax)}
                  {isBodyweightOneRepMax && strings.common.separator + strings.common.bodyweight}
                </Text>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={copy.changeOneRepMax}
                  testID="change-one-rep-max"
                  hitSlop={layout.linkHitSlop}
                  onPress={openSetOneRepMax}
                >
                  <Text style={styles.change}>{copy.change}</Text>
                </Pressable>
              </View>
            )}
            <Text style={textStyles.title} dynamicTypeRamp="largeTitle" accessibilityRole="header">
              {strings.lifts.names[key]}
            </Text>
          </View>
          {oneRepMax && !isBodyweightOneRepMax && (
            <View style={styles.oneRepMax}>
              <Text
                style={textStyles.bigNumber}
                maxFontSizeMultiplier={MAX_DISPLAY_FONT_SCALE}
                testID="one-rep-max-kg"
              >
                {formatLoad(oneRepMax.kg, equipment)}
              </Text>
              <Text style={textStyles.bigNumberUnit} maxFontSizeMultiplier={MAX_DISPLAY_FONT_SCALE}>
                {formatLoadUnit(oneRepMax.kg, equipment)}
              </Text>
            </View>
          )}
        </View>

        {oneRepMax && barKg !== null && <LoadedBar totalKg={oneRepMax.kg} barKg={barKg} />}

        {amrapWarning && (
          <AmrapWarning
            warning={amrapWarning}
            equipment={equipment}
            onChange={() =>
              navigation.navigate('SetOneRepMax', { liftId, liftKey: key, amrap: amrapWarning.set })
            }
            onDismiss={amrapRead.dismiss}
          />
        )}

        {percentRows && isEveryRowBodyweight(percentRows) ? (
          // A pull-up 1RM of +0: one card instead of eight "Bodyweight" rows (section 3).
          <Card style={styles.emptyCard} testID="bodyweight-only">
            <Text style={textStyles.strong}>{copy.bodyweightOnly.title}</Text>
            <Text style={textStyles.body}>{copy.bodyweightOnly.body}</Text>
          </Card>
        ) : percentRows ? (
          <PercentTable rows={percentRows} equipment={equipment} />
        ) : (
          <Card style={styles.emptyCard} testID="no-one-rep-max">
            <Text style={textStyles.strong}>{copy.noOneRepMax.title}</Text>
            <Text style={textStyles.body}>{copy.noOneRepMax.body}</Text>
            {/* Both ways to a 1RM, under the sentence that names them (section 6). */}
            <View style={styles.emptyActions}>
              <OutlineButton
                label={copy.noOneRepMax.cta}
                testID="set-one-rep-max"
                onPress={openSetOneRepMax}
              />
              <OutlineButton
                label={copy.logSession}
                testID="log-session"
                onPress={openLogSession}
              />
            </View>
          </Card>
        )}

        {/* No heading over nothing: the section comes with the first log (section 7). */}
        {logs.length > 0 && (
          <LastSessions
            logs={logs}
            equipment={equipment}
            onOpenLog={(logId) => navigation.navigate('LogSession', { liftId, logId })}
            onSeeAll={hasMore ? () => navigation.navigate('History', { liftId }) : undefined}
          />
        )}

        {/* The visible way to hide (section 7); none on the last lift on the list. */}
        {!lift.isLastOnList && (
          <View style={styles.hide}>
            <Pressable
              accessibilityRole="button"
              accessibilityHint={copy.hideNote}
              testID="hide-from-list"
              hitSlop={layout.linkHitSlop}
              onPress={hideFromList}
            >
              <Text style={textStyles.link}>{copy.hideFromList}</Text>
            </Pressable>
            <Text style={textStyles.label}>{copy.hideNote}</Text>
          </View>
        )}
      </ScrollView>
      {/* Without a 1RM, Log session sits in the empty card instead. */}
      {oneRepMax && (
        <View style={styles.footer}>
          <PrimaryButton label={copy.logSession} testID="log-session" onPress={openLogSession} />
        </View>
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.paper },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: space.l,
    paddingHorizontal: layout.screenPadding,
    minHeight: layout.headerMinHeight,
  },
  content: { gap: space.l, paddingHorizontal: layout.screenPadding, paddingBottom: space.xl },
  titleBlock: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: space.m,
    paddingTop: space.m,
  },
  nameColumn: { flexShrink: 1, gap: space.s },
  sourceLine: { flexDirection: 'row', alignItems: 'center', gap: space.s },
  source: textStyles.label,
  change: textStyles.link,
  oneRepMax: { flexDirection: 'row', alignItems: 'baseline', gap: space.xs },
  emptyCard: { gap: space.s, paddingVertical: space.l },
  // Side by side; under each other when large text makes them too wide.
  emptyActions: { flexDirection: 'row', flexWrap: 'wrap', gap: space.m, paddingTop: space.s },
  hide: { alignItems: 'center', gap: space.xs, paddingTop: space.l },
  footer: { paddingTop: space.m, paddingBottom: space.xl, paddingHorizontal: layout.screenPadding },
});
