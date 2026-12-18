import type { Lift } from '@/db/liftsRepository';
import { buildAmrapOfferParams } from '@/screens/AmrapOffer/utils/buildAmrapOfferParams';
import type { PrOfferParams } from '@/screens/PrOffer/types';
import type { SavedLog } from '@/services/logService';
import type { StackRoute } from './buildStateAfterSave';

/**
 * The sheet a save opens: the PR sheet when the log beat the 1RM, else the AMRAP sheet
 * when its AMRAP says the 1RM may be too low, else none (one sheet per save, the PR
 * wins; section 5).
 *
 * @param savedAt - Makes the sheet's key new on every save: the stack tells screens
 *   apart by key.
 */
export const buildSheetAfterSave = (
  { log, prOffer, amrapOffer, comparedOneRepMaxKg }: SavedLog,
  lift: Pick<Lift, 'key' | 'equipment' | 'chosenBarKg'>,
  savedAt: number,
): StackRoute | undefined => {
  if (prOffer) {
    return {
      key: `PrOffer-${log.id}-${savedAt}`,
      name: 'PrOffer',
      params: {
        log: { id: log.id, liftId: log.liftId, date: log.date },
        offer: prOffer,
        liftKey: lift.key,
        equipment: lift.equipment,
        chosenBarKg: lift.chosenBarKg,
        previousKg: comparedOneRepMaxKg,
      } satisfies PrOfferParams,
    };
  }
  if (amrapOffer) {
    return {
      key: `AmrapOffer-${log.id}-${savedAt}`,
      name: 'AmrapOffer',
      params: buildAmrapOfferParams(log, amrapOffer, lift),
    };
  }
  return undefined;
};
