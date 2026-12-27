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
import { BodyweightField } from '@/components/BodyweightField';
import { Card } from '@/components/Card';
import { PrimaryButton } from '@/components/PrimaryButton';
import { ScreenHeader } from '@/components/ScreenHeader';
import { SegmentedToggle } from '@/components/SegmentedToggle';
import { TypedValueErrorMessage } from '@/components/TypedValueErrorMessage';
import type { Equipment } from '@/domain/lifts';
import { endsOnAmrap, type LoggedSet, NOTE_MAX_LENGTH } from '@/domain/logs';
import type { TypedBodyweightField } from '@/hooks/useTypedBodyweight';
import { strings } from '@/strings';
import { colors, field, fonts, layout, radius, space, textStyles } from '@/theme';
import type { TypedWeightError } from '@/utils/typedWeightText';
import { DayButton } from './DayButton';
import { DeleteLogButton } from './DeleteLogButton';
import type { useSetWeights } from './hooks/useSetWeights';
import { type FillWeightBox, SchemeParams, type TypedCounts } from './SchemeParams';
import { SetEntry } from './SetEntry';
import type { LogDraft, WeightMode } from './utils/logDraft';

const NOTE_COUNT_FROM = 20;

const copy = strings.logSession;
const WEIGHT_MODES = [
  { value: 'percent', label: copy.weightMode.percent, testID: 'weight-mode-percent' },
  { value: 'kg', label: copy.weightMode.kg, testID: 'weight-mode-kg' },
] as const;

/**
 * Log session as drawn, new or edited: "% | kg", scheme, sets, note, day. Canvas gaps:
 * no "Build to heavy" (not in v0, a build is logged in kg), no "% | kg" switch, 1 %
 * steps, typed weight and reps on every set. Props in, callbacks out: the
 * app's screen and the website both render it.
 */
export const LogSessionView = ({
  liftName,
  equipment,
  isEditing,
  draft,
  today,
  currentOneRepMax,
  showsPercent,
  fillWeight,
  setWeights,
  typedCounts,
  bodyweight,
  canSave,
  onBack,
  onPickDay,
  onSwitchMode,
  onChangeSetCount,
  onChangeSchemeReps,
  onChangePercent,
  onChangeSet,
  onMarkLastSetAmrap,
  onChangeNote,
  onSave,
  onDelete,
}: {
  liftName: string;
  equipment: Equipment;
  /** Editing a saved log: "Edit log", "Save changes" and Delete log. */
  isEditing: boolean;
  draft: LogDraft;
  today: string;
  /** "140 kg", beside the "% | kg" switch; `null` with no 1RM: no %, so no switch. */
  currentOneRepMax: string | null;
  showsPercent: boolean;
  fillWeight: FillWeightBox & { error: TypedWeightError | null };
  setWeights: Pick<
    ReturnType<typeof useSetWeights>,
    'textFor' | 'errorFor' | 'changeText' | 'settle'
  >;
  typedCounts: TypedCounts;
  /** Asked with a pull-up log until it's known; `null` = known, or a barbell. */
  bodyweight: TypedBodyweightField | null;
  canSave: boolean;
  onBack: () => void;
  onPickDay: () => void;
  onSwitchMode: (mode: WeightMode) => void;
  onChangeSetCount: (count: number) => void;
  onChangeSchemeReps: (reps: number) => void;
  onChangePercent: (percent: number) => void;
  onChangeSet: (index: number, change: Partial<LoggedSet>) => void;
  onMarkLastSetAmrap: (isOn: boolean) => void;
  onChangeNote: (note: string) => void;
  onSave: () => void;
  onDelete: () => void;
}) => {
  const schemeCountError =
    typedCounts.errorFor('sets') ?? typedCounts.errorFor('reps') ?? typedCounts.errorFor('percent');
  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScreenHeader
        eyebrow={isEditing ? copy.editEyebrow : copy.eyebrow}
        title={liftName}
        onBack={onBack}
        trailing={<DayButton day={draft.date} today={today} onPress={onPickDay} />}
      />

      {/* Ten sets and a note don't fit on any phone. */}
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
      >
        {/* A lift with no 1RM has no %: always kg, no switch. */}
        {currentOneRepMax !== null && (
          <View style={styles.modeRow}>
            <SegmentedToggle
              options={WEIGHT_MODES}
              value={draft.mode}
              onPick={onSwitchMode}
              accessibilityLabel={copy.weightMode.label}
            />
            <Text style={styles.currentOneRepMax} testID="log-one-rep-max">
              {copy.currentOneRepMax(currentOneRepMax)}
            </Text>
          </View>
        )}
        <SchemeParams
          draft={draft}
          equipment={equipment}
          showsPercent={showsPercent}
          onChangeSetCount={onChangeSetCount}
          onChangeReps={onChangeSchemeReps}
          onChangePercent={onChangePercent}
          fillWeight={fillWeight}
          typedCounts={typedCounts}
        />
        <View style={styles.schemeError}>
          {schemeCountError ? (
            <TypedValueErrorMessage message={schemeCountError} testID="scheme-count-error" />
          ) : (
            fillWeight.error && (
              <TypedValueErrorMessage
                message={strings.typedWeight[fillWeight.error]}
                testID="scheme-kg-error"
              />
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
              repsText={typedCounts.textFor({ repsOfSet: index })}
              repsError={typedCounts.errorFor({ repsOfSet: index })}
              onChangeRepsText={(text) => typedCounts.changeText({ repsOfSet: index }, text)}
              onSettleReps={typedCounts.settle}
              onChange={(change) => onChangeSet(index, change)}
            />
          ))}
        </Card>
        {/* One switch for the last set: at the box the AMRAP is always the last (section 4). */}
        <View style={styles.amrapRow}>
          <Text style={styles.amrapLabel}>{copy.lastSetAmrap}</Text>
          <Switch
            value={endsOnAmrap(draft.sets)}
            onValueChange={onMarkLastSetAmrap}
            trackColor={{ false: colors.inactive, true: colors.ink }}
            ios_backgroundColor={colors.inactive}
            thumbColor={colors.paper}
            accessibilityLabel={copy.lastSetAmrap}
            testID="last-set-amrap"
          />
        </View>
        {bodyweight && (
          <View style={styles.bodyweight}>
            <Text style={textStyles.label}>{strings.bodyweight.ask}</Text>
            <BodyweightField bodyweight={bodyweight} />
          </View>
        )}
        <View style={styles.noteField}>
          <View style={styles.noteLabelLine}>
            <Text style={textStyles.label}>{copy.note}</Text>
            {draft.note.length >= NOTE_COUNT_FROM && (
              <Text style={textStyles.label} testID="log-note-count">
                {copy.noteCount(draft.note.length, NOTE_MAX_LENGTH)}
              </Text>
            )}
          </View>
          <TextInput
            value={draft.note}
            onChangeText={onChangeNote}
            maxLength={NOTE_MAX_LENGTH}
            placeholder={copy.notePlaceholder}
            placeholderTextColor={colors.muted}
            testID="log-note"
            style={styles.noteInput}
          />
        </View>
        {isEditing && (
          <View style={styles.deleteRow}>
            <DeleteLogButton onPress={onDelete} />
          </View>
        )}
      </ScrollView>

      <View style={styles.footer}>
        <PrimaryButton
          label={isEditing ? copy.saveEdit : copy.save}
          disabled={!canSave}
          testID="save-log"
          onPress={onSave}
        />
      </View>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.paper },
  content: { paddingTop: space.l, paddingHorizontal: layout.screenPadding, paddingBottom: space.m },
  modeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space.m,
    marginBottom: space.m,
  },
  currentOneRepMax: { ...textStyles.label, flexShrink: 1 },
  schemeError: { marginTop: space.m, marginBottom: space.s },
  amrapRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.m,
    minHeight: layout.tapTarget,
    marginTop: space.m,
    paddingHorizontal: space.xs,
  },
  amrapLabel: { ...textStyles.body, flex: 1, fontFamily: fonts.medium, color: colors.ink },
  bodyweight: { gap: space.s, marginTop: space.m },
  noteField: { gap: space.s, marginTop: space.m },
  noteLabelLine: { flexDirection: 'row', justifyContent: 'space-between' },
  noteInput: {
    minHeight: 48,
    paddingVertical: 0,
    paddingHorizontal: space.l,
    ...field,
    borderRadius: radius.card,
    ...textStyles.input,
  },
  deleteRow: { marginTop: space.xxxl, alignItems: 'center' },
  footer: { paddingTop: space.m, paddingBottom: space.xl, paddingHorizontal: layout.screenPadding },
});
