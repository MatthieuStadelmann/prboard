import type { LiftKey } from '@/domain/lifts';
import {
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
 * Bodyweight for reps gives no 1RM, so Save is greyed and the note under the 1RM says why.
 */
export const useSetOneRepMax = (liftId: string, liftKey: LiftKey) => {
  const drafts = useOneRepMaxDrafts([liftKey]);
  const [{ draft, equipment, isBodyweightForReps }] = drafts.rows;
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

  return {
    drafts,
    canSave: !isEmptyDraft(draft) && !isBodyweightForReps && !isSaving,
    confirm,
  };
};
