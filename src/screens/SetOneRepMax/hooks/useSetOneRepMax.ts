import type { LiftKey } from '@/domain/lifts';
import type { LoggedSet } from '@/domain/logs';
import {
  estimateDraftFromAmrap,
  isEmptyDraft,
  readDraftOneRepMax,
  settleDraftText,
  useOneRepMaxDrafts,
} from '../OneRepMaxField';
import { useSaveOneRepMax } from './useSaveOneRepMax';

/**
 * The Set 1RM sheet: its field, and "Save 1RM", which works as soon as something is
 * typed. The field may still be focused when it's tapped, so the text is checked
 * here: a refused weight (500) shows its reason and the sheet stays open (section 2).
 *
 * @param amrap - Opened from the AMRAP warning: the field starts as "Estimate from a
 *   set", filled with it.
 */
export const useSetOneRepMax = (
  liftId: string,
  liftKey: LiftKey,
  amrap: Pick<LoggedSet, 'weightKg' | 'reps'> | undefined,
) => {
  const drafts = useOneRepMaxDrafts(
    [liftKey],
    amrap ? { [liftKey]: estimateDraftFromAmrap(amrap) } : {},
  );
  const [{ draft, equipment }] = drafts.rows;
  const { save, isSaving } = useSaveOneRepMax(liftId);

  const confirm = () => {
    const settled = settleDraftText(draft, equipment);
    const oneRepMax = settled.error ? null : readDraftOneRepMax(settled.draft, equipment);
    if (!oneRepMax) {
      drafts.settleText(liftKey);
      return;
    }
    save(oneRepMax);
  };

  return { drafts, canSave: !isEmptyDraft(draft) && !isSaving, confirm };
};
