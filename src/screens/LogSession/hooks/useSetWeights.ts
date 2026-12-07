import { useState } from 'react';
import type { Equipment } from '@/domain/lifts';
import type { LoggedSet } from '@/domain/logs';
import { formatKg } from '@/format';
import { settleTypedText, TypedWeightError } from '@/utils/typedWeightText';
import { readFillKgChange } from '../utils/fillWeight';

const without = <T>(all: Record<number, T>, index: number): Record<number, T> => {
  const { [index]: _dropped, ...rest } = all;
  return rest;
};

/**
 * Each set's weight typed on the number pad (section 4, S2). The set follows the text
 * as it's typed, like the kg box; leaving it rounds it, and a refused weight (500)
 * shows its reason under the set and goes back to the weight it had before typing
 * (not the 50 applied on the way to 500). `settleAll` is for Save, tapped while a weight
 * is still being typed.
 */
export const useSetWeights = ({
  sets,
  equipment,
  onChange,
}: {
  sets: LoggedSet[];
  equipment: Equipment;
  onChange: (index: number, set: LoggedSet) => void;
}) => {
  /** What's being typed per set, and the set's weight when typing started. */
  const [typing, setTyping] = useState<Record<number, { text: string; startKg: number }>>({});
  const [errors, setErrors] = useState<Record<number, TypedWeightError>>({});

  const settle = (index: number): boolean => {
    const typed = typing[index];
    if (typed === undefined) return true;
    const { error } = settleTypedText(typed.text, equipment);
    setTyping((all) => without(all, index));
    if (error) {
      setErrors((all) => ({ ...all, [index]: error }));
      onChange(index, { ...sets[index], weightKg: typed.startKg });
    }
    return error === null;
  };

  return {
    textFor: (index: number) => typing[index]?.text ?? formatKg(sets[index].weightKg),
    errorFor: (index: number): TypedWeightError | null => errors[index] ?? null,
    changeText: (index: number, text: string) => {
      setTyping((all) => ({
        ...all,
        [index]: { text, startKg: all[index]?.startKg ?? sets[index].weightKg },
      }));
      setErrors((all) => without(all, index));
      const kg = readFillKgChange(text, equipment, sets[index].weightKg);
      if (kg !== null) onChange(index, { ...sets[index], weightKg: kg });
    },
    settle,
    /** `false` when a weight was refused: Save stops so the user sees why. */
    settleAll: () =>
      Object.keys(typing)
        .map((index) => settle(Number(index)))
        .every(Boolean),
    /** − or + on that set: the stepper's weight replaces what was being typed. */
    forgetTypingAt: (index: number) => setTyping((all) => without(all, index)),
    /** The scheme refilled the sets: what was being typed no longer applies. */
    forgetTyping: () => {
      setTyping({});
      setErrors({});
    },
  };
};
