import type { AmrapOffer } from '@/domain/amrap';
import type { Equipment, LiftKey } from '@/domain/lifts';
import type { Log } from '@/domain/logs';

/** What Log session passes to the AMRAP sheet. */
export type AmrapOfferParams = {
  /** The AMRAP's log: the new 1RM is dated its day, and closing dismisses it there. */
  log: Pick<Log, 'id' | 'liftId' | 'date'>;
  offer: AmrapOffer;
  liftKey: LiftKey;
  equipment: Equipment;
};
