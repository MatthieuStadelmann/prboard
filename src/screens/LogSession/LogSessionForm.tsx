import { useState } from 'react';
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
import { toCalendarDay } from '@/domain/dates';
import type { Log } from '@/domain/logs';
import { resolveBarKg } from '@/domain/percentTable';
import { formatLoadWithUnit } from '@/format';
import type { LiftDetails } from '@/services/liftService';
import { strings } from '@/strings';
import { colors, fonts, layout, textStyles } from '@/theme';
import type { TypedWeightError } from '@/utils/typedWeightText';
import { DayButton } from './DayButton';
import { useDeleteLog } from './hooks/useDeleteLog';
import { useDiscardGuard } from './hooks/useDiscardGuard';
import { useLogDraft } from './hooks/useLogDraft';
import { useSaveLog } from './hooks/useSaveLog';
import { SchemeParams } from './SchemeParams';
import { SetEntry } from './SetEntry';
import { createLogDraft, draftFromLog, PercentBase } from './utils/logDraft';

const copy = strings.logSession;

/** The 1RM and bar the % works from; pull-ups have no bar, a lift with no 1RM no %. */
const findPercentBase = (lift: LiftDetails): PercentBase =>
  lift.currentOneRepMax && {
    oneRepMaxKg: lift.currentOneRepMax.kg,
    barKg:
      lift.equipment === 'barbell'
        ? resolveBarKg(lift.currentOneRepMax.kg, lift.chosenBarKg)
        : null,
  };

/**
 * Log session, new or edited: scheme, sets, note, day. Canvas gaps: no "Build to
 * heavy" (not in v0), 1 % steps, weight × reps steppers on every set.
 */
export const LogSessionForm = ({ lift, log }: { lift: LiftDetails; log: Log | null }) => {
  const [today] = useState(() => toCalendarDay(new Date()));
  const percentBase = findPercentBase(lift);
  const { equipment } = lift;
  const editor = useLogDraft(
    log
      ? draftFromLog(log, percentBase)
      : createLogDraft({ today, percentBase, equipment, emptyBarKg: lift.chosenBarKg ?? 20 }),
    percentBase,
  );
  const { draft } = editor;
  const [fillError, setFillError] = useState<TypedWeightError | null>(null);

  const { leave } = useDiscardGuard(editor.isChanged);
  const { save, isSaving } = useSaveLog({
    liftId: lift.id,
    logId: log?.id,
    equipment,
    currentOneRepMaxKg: lift.currentOneRepMax?.kg ?? null,
    leave,
  });
  const { confirmDelete } = useDeleteLog({ logId: log?.id, equipment, leave });

  const summary = percentBase
    ? copy.summary(
        draft.sets.length,
        draft.reps,
        draft.percent,
        formatLoadWithUnit(percentBase.oneRepMaxKg, equipment),
        formatLoadWithUnit(draft.fillKg, equipment),
      )
    : copy.summaryNoOneRepMax;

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
            <Text style={textStyles.headerTitle} numberOfLines={1}>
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
          <SchemeParams
            draft={draft}
            equipment={equipment}
            hasOneRepMax={percentBase !== null}
            onChangeSetCount={editor.changeSetCount}
            onChangeReps={editor.changeSchemeReps}
            onChangePercent={editor.changePercent}
            onChangeFillKg={editor.changeFillKg}
            onFillError={setFillError}
          />
          <Text style={styles.summary} testID="log-summary">
            {fillError ? strings.typedWeight[fillError] : summary}
          </Text>
          <View style={styles.card}>
            {draft.sets.map((set, index) => (
              <SetEntry
                key={index}
                index={index}
                set={set}
                equipment={equipment}
                isLast={index === draft.sets.length - 1}
                onChange={(changed) => editor.changeSet(index, changed)}
              />
            ))}
          </View>
          <View style={styles.noteField}>
            <Text style={[textStyles.label, styles.noteLabel]}>{copy.note}</Text>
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
            disabled={draft.sets.length === 0 || isSaving}
            testID="save-log"
            onPress={() => save(draft)}
          />
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.paper },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingTop: 16,
    paddingHorizontal: layout.screenPadding,
    height: 68,
  },
  titleColumn: { flex: 1, gap: 2 },
  content: { paddingTop: 16, paddingHorizontal: layout.screenPadding, paddingBottom: 12 },
  summary: { ...textStyles.label, fontSize: 13, marginTop: 14, marginBottom: 8 },
  card: {
    borderWidth: 1.5,
    borderColor: colors.line,
    borderRadius: 24,
    paddingVertical: 2,
    paddingHorizontal: 18,
  },
  noteField: { gap: 6, marginTop: 12 },
  noteLabel: { fontSize: 13 },
  noteInput: {
    minHeight: 48,
    paddingVertical: 0,
    paddingHorizontal: 18,
    borderWidth: 1.5,
    borderColor: colors.line,
    borderRadius: 24,
    fontFamily: fonts.regular,
    fontSize: 16,
    color: colors.ink,
  },
  deleteRow: { marginTop: 20, alignItems: 'flex-start' },
  footer: { paddingTop: 12, paddingBottom: 20, paddingHorizontal: layout.screenPadding },
});
