import { StaticScreenProps, useNavigation } from '@react-navigation/native';
import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { PrimaryButton } from '@/components/PrimaryButton';
import { isBodyweightOnly, type Equipment } from '@/domain/lifts';
import type { Log } from '@/domain/logs';
import type { PrOffer } from '@/domain/prDetection';
import { useDatabase } from '@/db/useDatabase';
import { formatLoad, formatLoadUnit, formatLoadWithUnit, formatSet } from '@/format';
import { acceptPrOffer } from '@/services/logService';
import { strings } from '@/strings';
import { colors, layout, MAX_DISPLAY_FONT_SCALE, space, textStyles } from '@/theme';
import { playSuccessHaptic } from '@/utils/haptics';
import { showWriteFailure } from '@/utils/showWriteFailure';

const copy = strings.prOffer;

type PrOfferParams = {
  log: Pick<Log, 'id' | 'liftId' | 'date'>;
  offer: PrOffer;
  equipment: Equipment;
  /** The 1RM before this log, for "Your 1RM was 140 kg." */
  previousKg: number | null;
};

/** "Yes": adds the offered 1RM, linked to the log, then closes the sheet. */
const useAcceptPrOffer = ({ log, offer }: PrOfferParams) => {
  const db = useDatabase();
  const navigation = useNavigation();
  const [isSaving, setIsSaving] = useState(false);
  const accept = async () => {
    setIsSaving(true);
    try {
      await acceptPrOffer(db, log, offer);
      navigation.goBack();
    } catch {
      showWriteFailure();
    } finally {
      setIsSaving(false);
    }
  };
  return { accept, isSaving };
};

/** The sheet opens with a success tap: a PR is the moment the app is for. */
const useSuccessHapticOnOpen = () => {
  useEffect(() => {
    playSuccessHaptic();
  }, []);
};

/** What the sheet says for each kind of offer (section 5). */
const describeOffer = ({ offer, equipment, previousKg }: PrOfferParams) => {
  switch (offer.kind) {
    case 'firstOneRepMax':
      return {
        kg: offer.oneRepMax.kg,
        ...copy.firstOneRepMax,
        body: copy.firstOneRepMax.body[offer.oneRepMax.source](formatSet(offer.fromSet, equipment)),
        cta: copy.firstOneRepMax.cta[offer.oneRepMax.source],
      };
    case 'newOneRepMax':
      return {
        kg: offer.oneRepMax.kg,
        ...copy.newOneRepMax,
        body:
          previousKg === null
            ? ''
            : copy.newOneRepMax.body(formatLoadWithUnit(previousKg, equipment)),
      };
    case 'heaviestSingle': {
      const { oneRepMax, previousSingleKg, estimatedKg } = offer;
      const isFirst = previousSingleKg === null;
      const single = isFirst
        ? copy.heaviestSingle.single.first
        : copy.heaviestSingle.single.later(formatLoadWithUnit(previousSingleKg, equipment));
      const estimate =
        oneRepMax.kg === estimatedKg
          ? copy.heaviestSingle.estimate.hit
          : copy.heaviestSingle.estimate.higher(
              formatLoadWithUnit(estimatedKg, equipment),
              formatLoadWithUnit(oneRepMax.kg, equipment),
            );
      return {
        kg: oneRepMax.kg,
        eyebrow: isFirst ? copy.heaviestSingle.eyebrow.first : copy.heaviestSingle.eyebrow.later,
        body: `${single} ${estimate}`,
        cta: copy.heaviestSingle.cta,
      };
    }
  }
};

/**
 * The PR sheet, shown after saving a log that beats the 1RM. Declining is closing the
 * sheet (scrim or swipe, no Cancel); it isn't remembered.
 */
export const PrOfferScreen = ({ route }: StaticScreenProps<PrOfferParams>) => {
  useSuccessHapticOnOpen();
  const { accept, isSaving } = useAcceptPrOffer(route.params);
  const { kg, eyebrow, body, cta } = describeOffer(route.params);
  const { equipment } = route.params;

  return (
    <View style={styles.sheet} testID="pr-offer">
      <Text style={[textStyles.label, styles.eyebrow]} accessibilityRole="header">
        {eyebrow}
      </Text>
      <View style={styles.load}>
        <Text
          style={[styles.kg, isBodyweightOnly(kg, equipment) && styles.bodyweight]}
          maxFontSizeMultiplier={MAX_DISPLAY_FONT_SCALE}
          adjustsFontSizeToFit
          numberOfLines={1}
          testID="pr-offer-kg"
        >
          {formatLoad(kg, equipment)}
        </Text>
        <Text style={styles.unit} maxFontSizeMultiplier={MAX_DISPLAY_FONT_SCALE}>
          {formatLoadUnit(kg, equipment)}
        </Text>
      </View>
      {body !== '' && <Text style={textStyles.body}>{body}</Text>}
      <View style={styles.action}>
        <PrimaryButton label={cta} disabled={isSaving} testID="pr-offer-accept" onPress={accept} />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  sheet: {
    gap: space.s,
    paddingTop: space.xxxl,
    paddingBottom: space.xxxl,
    paddingHorizontal: layout.screenPadding,
    backgroundColor: colors.paper,
  },
  eyebrow: { color: colors.pr },
  load: { flexDirection: 'row', alignItems: 'baseline', gap: space.xs },
  kg: { ...textStyles.prNumber, flexShrink: 1 },
  // The word "Bodyweight" (+0) at the lift detail's big-number size: at 88 it fills the sheet.
  bodyweight: {
    fontSize: textStyles.bigNumber.fontSize,
    letterSpacing: textStyles.bigNumber.letterSpacing,
  },
  unit: textStyles.prNumberUnit,
  action: { paddingTop: space.l },
});
