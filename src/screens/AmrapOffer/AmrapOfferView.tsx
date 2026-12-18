import { StyleSheet, Text, View } from 'react-native';
import { Card } from '@/components/Card';
import { PrimaryButton } from '@/components/PrimaryButton';
import { Stepper } from '@/components/Stepper';
import { AMRAP_ESTIMATE_STEP_KG, type AmrapOffer } from '@/domain/amrap';
import type { Equipment } from '@/domain/lifts';
import { EPLEY_MAX_REPS } from '@/domain/oneRepMax';
import { MAX_LOAD_KG } from '@/domain/plates';
import { formatKg, formatLoadWithUnit, formatSet } from '@/format';
import { strings } from '@/strings';
import { colors, layout, space, textStyles } from '@/theme';

const copy = strings.amrapOffer;

/** The gain under the stepper, in plain kilos even on pull-ups: "2 kg", never "Bodyweight". */
const formatGain = (kg: number) => `${formatKg(kg)} ${strings.common.kg}`;

/**
 * The AMRAP sheet as drawn (canvas "PR Board — AMRAP", H3): which AMRAP, "Your 1RM may
 * be too low", the estimate in a stepper over "Was 140 kg · +12 kg", and Save. No
 * Cancel: the scrim and the swipe close it. Props in, callbacks out.
 */
export const AmrapOfferView = ({
  liftName,
  offer,
  equipment,
  kg,
  floorKg,
  isSaving,
  onChangeKg,
  onSave,
}: {
  liftName: string;
  offer: AmrapOffer;
  equipment: Equipment;
  /** The stepper's value: the estimate, or what the user took it to. */
  kg: number;
  /** One step above the current 1RM. */
  floorKg: number;
  isSaving: boolean;
  onChangeKg: (kg: number) => void;
  onSave: () => void;
}) => {
  const load = formatLoadWithUnit(kg, equipment);
  return (
    <View style={styles.sheet} testID="amrap-offer">
      <View style={styles.heading}>
        <Text style={textStyles.label}>
          {copy.eyebrow(liftName, formatSet(offer.set, equipment))}
        </Text>
        <Text style={textStyles.headerTitle} accessibilityRole="header">
          {copy.title}
        </Text>
      </View>

      <Card style={styles.estimate}>
        <Text style={textStyles.label}>{copy.estimate}</Text>
        <View style={styles.stepper}>
          <Stepper
            value={kg}
            onChange={onChangeKg}
            min={floorKg}
            max={MAX_LOAD_KG}
            step={AMRAP_ESTIMATE_STEP_KG}
            display={load}
            label={strings.oneRepMaxField.estimateLabel}
            testID="amrap-offer-estimate"
          />
        </View>
        <Text style={[textStyles.label, styles.was]} testID="amrap-offer-was">
          {copy.was(
            formatLoadWithUnit(offer.currentKg, equipment),
            formatGain(kg - offer.currentKg),
          )}
        </Text>
      </Card>

      {offer.isRepsCapped && (
        <Text style={textStyles.footnote} testID="amrap-offer-reps-capped">
          {copy.repsCapped(EPLEY_MAX_REPS)}
        </Text>
      )}
      {equipment === 'bodyweight' && (
        <Text style={textStyles.footnote}>{strings.oneRepMaxField.hint.estimatedOnBelt}</Text>
      )}

      <PrimaryButton
        label={copy.cta(load)}
        disabled={isSaving}
        testID="amrap-offer-save"
        onPress={onSave}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  sheet: {
    gap: space.l,
    paddingTop: space.xxl,
    paddingBottom: space.xxxl,
    paddingHorizontal: layout.screenPadding,
    backgroundColor: colors.paper,
  },
  heading: { gap: space.s },
  estimate: { gap: space.s, paddingVertical: space.m },
  stepper: { alignItems: 'center' },
  was: { textAlign: 'center' },
});
