import type { Equipment, LiftKey } from '@/domain/lifts';
import type { Log } from '@/domain/logs';
import type { BarKg } from '@/domain/plates';
import type { PrOffer } from '@/domain/prDetection';

/** What Log session passes to the PR sheet. */
export type PrOfferParams = {
  log: Pick<Log, 'id' | 'liftId' | 'date'>;
  offer: PrOffer;
  liftKey: LiftKey;
  equipment: Equipment;
  /** The lift's bar choice: the new 1RM is drawn on the bar its table will use. */
  chosenBarKg: BarKg | null;
  /** The 1RM before this log, for "Your 1RM was 140 kg." */
  previousKg: number | null;
};
