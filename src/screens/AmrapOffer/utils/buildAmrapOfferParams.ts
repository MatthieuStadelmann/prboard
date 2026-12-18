import type { Lift } from '@/db/liftsRepository';
import type { AmrapOffer } from '@/domain/amrap';
import type { Log } from '@/domain/logs';
import type { AmrapOfferParams } from '../types';

/** The AMRAP sheet's params for a saved log, its offer and its lift. */
export const buildAmrapOfferParams = (
  log: Pick<Log, 'id' | 'liftId' | 'date'>,
  offer: AmrapOffer,
  lift: Pick<Lift, 'key' | 'equipment'>,
): AmrapOfferParams => ({
  log: { id: log.id, liftId: log.liftId, date: log.date },
  offer,
  liftKey: lift.key,
  equipment: lift.equipment,
});
