import type { StaticScreenProps } from '@react-navigation/native';
import { resolveBarKg } from '@/domain/percentTable';
import { useAcceptPrOffer } from './hooks/useAcceptPrOffer';
import { useSuccessHapticOnOpen } from './hooks/useSuccessHapticOnOpen';
import { PrOfferView } from './PrOfferView';
import type { PrOfferParams } from './types';
import { describeOffer } from './utils/describeOffer';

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
