import { StyleSheet, Text, View } from 'react-native';
import { BodyweightField } from '@/components/BodyweightField';
import { Card } from '@/components/Card';
import { Stepper } from '@/components/Stepper';
import { TypedValueErrorMessage } from '@/components/TypedValueErrorMessage';
import { WeightInput } from '@/components/WeightInput';
import { countsOnlySingles } from '@/domain/lifts';
import { EPLEY_MAX_REPS } from '@/domain/oneRepMax';
import { lightestLoadKg, MAX_LOAD_KG } from '@/domain/plates';
import { formatKg } from '@/format';
import type { TypedBodyweightField } from '@/hooks/useTypedBodyweight';
import { strings } from '@/strings';
import { space, textStyles } from '@/theme';
import type { OneRepMaxDraftEntry } from './hooks/useOneRepMaxDrafts';

const copy = strings.oneRepMaxField;
const NUDGE_STEP_KG = 0.5;

/**
 * One lift's 1RM on the Set 1RM sheet (section 2): the set, the weight on the number pad ×
 * a reps stepper, then the 1RM it gives, big. A single is the 1RM itself; 2 to 8 reps
 * estimate it, and − and + appear to nudge the estimate. Their room is always kept, so
 * nothing moves when the reps change. An Olympic lift has no reps: a single only.
 */
export const OneRepMaxField = ({
  row,
  bodyweight,
  name,
  onChangeText,
  onSettleText,
  onChangeReps,
  onNudgeEstimate,
}: {
  row: OneRepMaxDraftEntry;
  /** `null` on a barbell. */
  bodyweight: TypedBodyweightField | null;
  name: string;
  onChangeText: (text: string) => void;
  onSettleText: () => void;
  onChangeReps: (reps: number) => void;
  onNudgeEstimate: (kg: number) => void;
}) => {
  const { draft, error, key, equipment, oneRepMax } = row;
  const isEstimate = !!oneRepMax && draft.reps > 1;
  const resultKg = oneRepMax?.kg ?? 0;

  return (
    <View style={styles.field}>
      <View style={styles.group}>
        <View style={styles.setLine}>
          <WeightInput
            text={draft.weightText}
            isRefused={error !== null}
            label={copy.setWeight(name)}
            testID={`set-weight-${key}`}
            onChangeText={onChangeText}
            onSettle={onSettleText}
          />
          <Text style={textStyles.label}>{strings.common.kg}</Text>
          {!countsOnlySingles(row) && (
            <>
              <Text style={styles.times}>{strings.common.times}</Text>
              <Stepper
                value={draft.reps}
                onChange={onChangeReps}
                min={1}
                max={EPLEY_MAX_REPS}
                label={copy.setReps}
                testID={`set-reps-${key}`}
              />
              <Text style={textStyles.label}>{copy.setReps}</Text>
            </>
          )}
        </View>
        {bodyweight && <Text style={textStyles.footnote}>{copy.beltOnly}</Text>}
        {error && (
          <TypedValueErrorMessage
            message={strings.typedWeight[error]}
            testID={`one-rep-max-error-${key}`}
          />
        )}
        {bodyweight && <BodyweightField bodyweight={bodyweight} />}
      </View>

      <Card style={styles.result}>
        <Text style={textStyles.label}>{copy.result}</Text>
        <Stepper
          value={resultKg}
          onChange={onNudgeEstimate}
          min={lightestLoadKg(equipment)}
          max={MAX_LOAD_KG}
          step={NUDGE_STEP_KG}
          display={oneRepMax ? formatKg(resultKg) : strings.common.empty}
          unit={oneRepMax ? strings.common.kg : undefined}
          size="display"
          isFixed={!isEstimate}
          label={copy.estimateLabel}
          testID={isEstimate ? `estimate-${key}` : `one-rep-max-result-${key}`}
        />
      </Card>
    </View>
  );
};

const styles = StyleSheet.create({
  field: { gap: space.m, paddingVertical: space.s },
  group: { gap: space.s },
  setLine: { flexDirection: 'row', alignItems: 'center', gap: space.s },
  times: textStyles.body,
  result: { gap: space.xs, paddingVertical: space.m },
});
