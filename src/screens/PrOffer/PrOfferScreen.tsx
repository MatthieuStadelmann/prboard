import { StaticScreenProps, useNavigation } from '@react-navigation/native';
import { useEffect, useState } from 'react';
import type { Equipment, LiftKey } from '@/domain/lifts';
import type { Log } from '@/domain/logs';
import { resolveBarKg } from '@/domain/percentTable';
import type { BarKg } from '@/domain/plates';
import type { PrOffer } from '@/domain/prDetection';
import { useDatabase } from '@/db/useDatabase';
import { formatLoadWithUnit, formatSet } from '@/format';
import { acceptPrOffer } from '@/services/logService';
import { strings } from '@/strings';
import { playSuccessHaptic } from '@/utils/haptics';
import { PrOfferView } from './PrOfferView';
import { showWriteFailure } from '@/utils/showWriteFailure';

const copy = strings.prOffer;

type PrOfferParams = {
  log: Pick<Log, 'id' | 'liftId' | 'date'>;
  offer: PrOffer;
  liftKey: LiftKey;
  equipment: Equipment;
  /** The lift's bar choice: the new 1RM is drawn on the bar its table will use. */
  chosenBarKg: BarKg | null;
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
  const { equipment, chosenBarKg } = route.params;

  return (
    <PrOfferView
      kg={kg}
      eyebrow={eyebrow}
      body={body}
      cta={cta}
      equipment={equipment}
      barKg={equipment === 'barbell' ? resolveBarKg(kg, chosenBarKg) : null}
      isSaving={isSaving}
      onAccept={accept}
    />
  );
};
