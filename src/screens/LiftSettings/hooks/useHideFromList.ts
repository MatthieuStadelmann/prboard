import { StackActions, useNavigation } from '@react-navigation/native';
import type { LiftKey } from '@/domain/lifts';
import { useHideLift } from '@/hooks/useHideLift';

/**
 * The lift settings sheet's "Hide from list": hides the lift, then goes back past Lift
 * detail to the list, which says "Strict Press hidden" with an Undo (section 7). A failed
 * save stays on the sheet.
 */
export const useHideFromList = (liftId: string, liftKey: LiftKey | undefined) => {
  const navigation = useNavigation();
  const { hide } = useHideLift();

  const hideFromList = async () => {
    if (!liftKey || !(await hide(liftId))) return;
    navigation.dispatch(
      StackActions.popTo('Lifts', { hiddenLift: { id: liftId, key: liftKey } }, { merge: true }),
    );
  };

  return { hideFromList };
};
