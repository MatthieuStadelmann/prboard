import { formatLoadWithUnit, formatSet } from '@/format';
import { strings } from '@/strings';
import type { PrOfferParams } from '../types';

const copy = strings.prOffer;

/** What the sheet says for each kind of offer (section 5). */
export const describeOffer = ({
  offer,
  equipment,
  previousKg,
}: Pick<PrOfferParams, 'offer' | 'equipment' | 'previousKg'>) => {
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
