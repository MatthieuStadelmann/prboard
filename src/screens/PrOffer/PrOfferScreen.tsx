import { StaticScreenProps, useNavigation } from '@react-navigation/native';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { PrimaryButton } from '@/components/PrimaryButton';
import type { Equipment } from '@/domain/lifts';
import type { Log } from '@/domain/logs';
import type { PrOffer } from '@/domain/prDetection';
import { useDatabase } from '@/db/useDatabase';
import {
  formatLoad,
  formatLoadUnit,
  formatLoadWithUnit,
  formatSet,
  readsAsBodyweight,
} from '@/format';
import { acceptPrOffer } from '@/services/logService';
import { strings } from '@/strings';
import { colors, fonts, layout, MAX_DISPLAY_FONT_SCALE, textStyles } from '@/theme';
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
  const { accept, isSaving } = useAcceptPrOffer(route.params);
  const { kg, eyebrow, body, cta } = describeOffer(route.params);
  const { equipment } = route.params;

  return (
    <View style={styles.sheet} testID="pr-offer">
      <Text style={[textStyles.label, styles.eyebrow]}>{eyebrow}</Text>
      <View style={styles.load}>
        <Text
          style={[styles.kg, readsAsBodyweight(kg, equipment) && styles.bodyweight]}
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
    gap: 8,
    paddingTop: 28,
    paddingBottom: 32,
    paddingHorizontal: layout.screenPadding,
    backgroundColor: colors.board,
  },
  eyebrow: { color: colors.pr },
  load: { flexDirection: 'row', alignItems: 'baseline', gap: 6 },
  // The app's loudest number: bold (brand.md allows 700 for the name and the PR).
  kg: {
    ...textStyles.bigNumber,
    flexShrink: 1,
    fontFamily: fonts.bold,
    fontSize: 88,
    letterSpacing: -3.5,
  },
  // The word "Bodyweight" (+0) at the lift detail's big-number size: at 88 it fills the sheet.
  bodyweight: {
    fontSize: textStyles.bigNumber.fontSize,
    letterSpacing: textStyles.bigNumber.letterSpacing,
  },
  // About 0.4 of the number, like the lift detail's 18 / 44.
  unit: { ...textStyles.bigNumberUnit, fontSize: 32 },
  action: { paddingTop: 16 },
});
