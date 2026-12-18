import type { StaticScreenProps } from '@react-navigation/native';
import { strings } from '@/strings';
import { AmrapOfferView } from './AmrapOfferView';
import { useAmrapEstimate } from './hooks/useAmrapEstimate';
import { useAnswerAmrapOffer } from './hooks/useAnswerAmrapOffer';
import type { AmrapOfferParams } from './types';

/**
 * The AMRAP sheet, shown after saving a log whose AMRAP says the 1RM may be too low
 * (section 5). Save sets the 1RM; closing it dismisses that AMRAP.
 */
export const AmrapOfferScreen = ({ route }: StaticScreenProps<AmrapOfferParams>) => {
  const { log, offer, liftKey, equipment } = route.params;
  const { kg, changeKg, floorKg } = useAmrapEstimate(offer);
  const { save, isSaving } = useAnswerAmrapOffer(log);

  return (
    <AmrapOfferView
      liftName={strings.lifts.names[liftKey]}
      offer={offer}
      equipment={equipment}
      kg={kg}
      floorKg={floorKg}
      isSaving={isSaving}
      onChangeKg={changeKg}
      onSave={() => save(kg)}
    />
  );
};
