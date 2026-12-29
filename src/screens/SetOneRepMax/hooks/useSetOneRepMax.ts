import type { LiftKey } from '@/domain/lifts';
import { useTypedBodyweight } from '@/hooks/useTypedBodyweight';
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
 * Pull-ups ask for the bodyweight too: Save waits for both.
 */
export const useSetOneRepMax = (
  liftId: string,
  liftKey: LiftKey,
  savedBodyweightKg: number | null,
) => {
  const typedBodyweight = useTypedBodyweight(savedBodyweightKg);
  const { bodyweightKg } = typedBodyweight;
  const drafts = useOneRepMaxDrafts([liftKey], bodyweightKg);
  const [{ draft, equipment, group }] = drafts.rows;
  const { save, isSaving } = useSaveOneRepMax(liftId);
  const bodyweight =
    equipment === 'barbell'
      ? null
      : {
          ...typedBodyweight,
          changeText: (text: string) => {
            typedBodyweight.changeText(text);
            drafts.clearNudge(liftKey);
          },
        };

  const confirm = () => {
    const isBodyweightOk = bodyweight ? bodyweight.settle() : true;
    const settled = settleDraftText(draft, equipment);
    const oneRepMax = settled.error
      ? null
      : readDraftOneRepMax(settled.draft, { equipment, group }, bodyweightKg);
    if (settled.error) drafts.settleText(liftKey);
    if (oneRepMax && isBodyweightOk) save(oneRepMax, bodyweight && bodyweightKg);
  };

  return {
    drafts,
    bodyweight,
    canSave: !isEmptyDraft(draft) && bodyweight?.text.trim() !== '' && !isSaving,
    confirm,
  };
};
