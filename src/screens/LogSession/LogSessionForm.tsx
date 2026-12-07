import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BackButton } from '@/components/BackButton';
import { OutlineButton } from '@/components/OutlineButton';
import { PrimaryButton } from '@/components/PrimaryButton';
import { SegmentedToggle } from '@/components/SegmentedToggle';
import type { Log } from '@/domain/logs';
import type { LiftDetails } from '@/services/liftService';
import { strings } from '@/strings';
import { colors, fonts, layout, textStyles } from '@/theme';
import { DayButton } from './DayButton';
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
export const LogSessionForm = ({ lift, log }: { lift: LiftDetails; log: Log | null }) => {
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
  } = useLogSession(lift, log);
  const { draft } = editor;
  const { equipment } = lift;

  return (
    <SafeAreaView style={styles.screen}>
      <KeyboardAvoidingView
        style={styles.screen}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.header}>
          <BackButton />
          <View style={styles.titleColumn}>
            <Text style={textStyles.label}>{log ? copy.editEyebrow : copy.eyebrow}</Text>
            <Text style={textStyles.headerTitle} numberOfLines={2}>
              {strings.lifts.names[lift.key]}
            </Text>
          </View>
          <DayButton day={draft.date} today={today} onChange={editor.changeDate} />
        </View>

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
          <Text style={styles.summary} testID="log-summary">
            {summary}
          </Text>
          <View style={styles.card}>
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
              <OutlineButton label={copy.delete} testID="delete-log" onPress={confirmDelete} />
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
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingTop: 16,
    paddingHorizontal: layout.screenPadding,
    minHeight: 68,
  },
  titleColumn: { flex: 1, gap: 2 },
  content: { paddingTop: 16, paddingHorizontal: layout.screenPadding, paddingBottom: 12 },
  modeRow: { alignItems: 'flex-start', marginBottom: 12 },
  // A sentence, so General Sans: mono is for labels.
  summary: { ...textStyles.footnote, marginTop: 14, marginBottom: 8 },
  card: {
    borderWidth: 1.5,
    borderColor: colors.line,
    backgroundColor: colors.board,
    borderRadius: 24,
    paddingVertical: 2,
    paddingHorizontal: 18,
  },
  noteField: { gap: 6, marginTop: 12 },
  noteInput: {
    minHeight: 48,
    paddingVertical: 0,
    paddingHorizontal: 18,
    borderWidth: 1.5,
    borderColor: colors.line,
    backgroundColor: colors.board,
    borderRadius: 24,
    fontFamily: fonts.regular,
    fontSize: 16,
    color: colors.ink,
  },
  deleteRow: { marginTop: 20, alignItems: 'flex-start' },
  footer: { paddingTop: 12, paddingBottom: 20, paddingHorizontal: layout.screenPadding },
});
