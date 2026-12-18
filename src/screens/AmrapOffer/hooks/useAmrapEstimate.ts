import { useState } from 'react';
import { type AmrapOffer, findAmrapEstimateFloorKg } from '@/domain/amrap';

/**
 * The AMRAP sheet's stepper: starts at the estimate; the user can take less, never down
 * to the current 1RM (section 5).
 */
export const useAmrapEstimate = (offer: AmrapOffer) => {
  const [kg, setKg] = useState(offer.estimateKg);
  return { kg, changeKg: setKg, floorKg: findAmrapEstimateFloorKg(offer.currentKg) };
};
