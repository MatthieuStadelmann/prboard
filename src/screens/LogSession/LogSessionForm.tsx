import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Card } from '@/components/Card';
import { PrimaryButton } from '@/components/PrimaryButton';
import { ScreenHeader } from '@/components/ScreenHeader';
import { TypedWeightErrorMessage } from '@/components/TypedWeightErrorMessage';
import { SegmentedToggle } from '@/components/SegmentedToggle';
import { endsOnAmrap, type Log } from '@/domain/logs';
import type { LiftDetails } from '@/services/liftService';
import { strings } from '@/strings';
import { borderWidths, colors, fonts, layout, radius, space, textStyles } from '@/theme';
import { DayButton } from './DayButton';
import { DeleteLogButton } from './DeleteLogButton';
import { useLogSession } from './hooks/useLogSession';
import { SchemeParams } from './SchemeParams';
import { SetEntry } from './SetEntry';

const copy = strings.logSession;
const WEIGHT_MODES = [
  { value: 'percent', label: copy.weightMode.percent, testID: 'weight-mode-percent' },
  { value: 'kg', label: copy.weightMode.kg, testID: 'weight-mode-kg' },
] as const;

/**
 * Log session, new or edited: "% | kg", scheme, sets, note, day. Canvas gaps: no
 * "Build to heavy" (not in v0, a build is logged in kg), no "% | kg" switch, 1 %
 * steps, a typed weight and reps stepper on every set.
 */
export const LogSessionForm = ({
  lift,
  log,
  startsWithAmrap,
  pickedDay,
}: {
  lift: LiftDetails;
  log: Log | null;
  startsWithAmrap: boolean;
  pickedDay: string | undefined;
}) => {
  const {
    today,
    editor,
    fillWeight,
    setWeights,
    canSwitchMode,
    showsPercent,
    switchMode,
    changePercent,
    summary,
    save,
    canSave,
    confirmDelete,
  } = useLogSession(lift, log, startsWithAmrap, pickedDay);
  const { draft } = editor;
  const { equipment } = lift;

  return (
    <SafeAreaView style={styles.screen}>
      <KeyboardAvoidingView
        style={styles.screen}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScreenHeader
          eyebrow={log ? copy.editEyebrow : copy.eyebrow}
          title={strings.lifts.names[lift.key]}
          trailing={<DayButton day={draft.date} today={today} onChange={editor.changeDate} />}
        />

        {/* Ten sets and a note don't fit on any phone. */}
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
        >
          {/* A lift with no 1RM has no %: always kg, no switch. */}
          {canSwitchMode && (
            <View style={styles.modeRow}>
              <SegmentedToggle
                options={WEIGHT_MODES}
                value={draft.mode}
                onPick={switchMode}
                accessibilityLabel={copy.weightMode.label}
              />
            </View>
          )}
          <SchemeParams
            draft={draft}
            equipment={equipment}
            showsPercent={showsPercent}
            onChangeSetCount={editor.changeSetCount}
            onChangeReps={editor.changeSchemeReps}
            onChangePercent={changePercent}
            fillWeight={fillWeight}
          />
          {/* "77% of 140 kg" in %; in kg, why a typed weight was refused, if it was. */}
          <View style={styles.schemeNote}>
            {fillWeight.error ? (
              <TypedWeightErrorMessage error={fillWeight.error} testID="scheme-kg-error" />
            ) : (
              summary && (
                <Text style={textStyles.footnote} testID="log-summary">
                  {summary}
                </Text>
              )
            )}
          </View>
          <Card>
            {draft.sets.map((set, index) => (
              <SetEntry
                key={index}
                index={index}
                set={set}
                equipment={equipment}
                isLast={index === draft.sets.length - 1}
                weightText={setWeights.textFor(index)}
                weightError={setWeights.errorFor(index)}
                onChangeWeightText={(text) => setWeights.changeText(index, text)}
                onSettleWeight={() => setWeights.settle(index)}
                onChange={(changed) => {
                  setWeights.forgetTypingAt(index);
                  editor.changeSet(index, changed);
                }}
              />
            ))}
          </Card>
          {/* One switch for the last set: at the box the AMRAP is always the last (section 4). */}
          <View style={styles.amrapRow}>
            <Text style={styles.amrapLabel}>{copy.lastSetAmrap}</Text>
            <Switch
              value={endsOnAmrap(draft.sets)}
              onValueChange={editor.markLastSetAmrap}
              trackColor={{ false: colors.line, true: colors.ink }}
              ios_backgroundColor={colors.line}
              thumbColor={colors.board}
              accessibilityLabel={copy.lastSetAmrap}
              testID="last-set-amrap"
            />
          </View>
          <View style={styles.noteField}>
            <Text style={textStyles.label}>{copy.note}</Text>
            <TextInput
              value={draft.note}
              onChangeText={editor.changeNote}
              placeholder={copy.notePlaceholder}
              placeholderTextColor={colors.muted}
              testID="log-note"
              style={styles.noteInput}
            />
          </View>
          {log && (
            <View style={styles.deleteRow}>
              <DeleteLogButton onPress={confirmDelete} />
            </View>
          )}
        </ScrollView>

        <View style={styles.footer}>
          <PrimaryButton
            label={log ? copy.saveEdit : copy.save}
            disabled={!canSave}
            testID="save-log"
            onPress={save}
          />
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.wall },
  content: { paddingTop: space.l, paddingHorizontal: layout.screenPadding, paddingBottom: space.m },
  modeRow: { alignItems: 'flex-start', marginBottom: space.m },
  schemeNote: { marginTop: space.m, marginBottom: space.s },
  amrapRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.m,
    minHeight: layout.tapTarget,
    marginTop: space.m,
    paddingHorizontal: space.xs,
  },
  amrapLabel: { ...textStyles.body, flex: 1, fontFamily: fonts.medium, color: colors.ink },
  noteField: { gap: space.s, marginTop: space.m },
  noteInput: {
    minHeight: 48,
    paddingVertical: 0,
    paddingHorizontal: space.l,
    borderWidth: borderWidths.outline,
    borderColor: colors.line,
    backgroundColor: colors.board,
    borderRadius: radius.card,
    ...textStyles.input,
  },
  deleteRow: { marginTop: space.xxxl, alignItems: 'center' },
  footer: { paddingTop: space.m, paddingBottom: space.xl, paddingHorizontal: layout.screenPadding },
});
