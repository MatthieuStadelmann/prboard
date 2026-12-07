import { useState } from 'react';
import type { Equipment } from '@/domain/lifts';
import { formatKg } from '@/format';
import { settleTypedText, TypedWeightError } from '@/utils/typedWeightText';
import { readFillKgChange } from '../utils/fillWeight';

/**
 * The typed kg box (kg mode, and a lift with no 1RM). Every set follows the box as it's typed in,
 * so Save straight from the number pad saves what's shown; leaving the box (or Save)
 * rounds the text and refuses a weight out of range: the box (and the sets) go back to the
 * weight it showed before typing, not the 50 applied on the way to 500.
 */
export const useFillWeight = ({
  fillKg,
  equipment,
  onChange,
}: {
  fillKg: number;
  equipment: Equipment;
  onChange: (kg: number) => void;
}) => {
  const [text, setText] = useState(() => formatKg(fillKg));
  const [error, setError] = useState<TypedWeightError | null>(null);
  /** The box's weight when typing started; `null` when nothing is being typed. */
  const [startKg, setStartKg] = useState<number | null>(null);

  return {
    text,
    error,
    changeText: (typed: string) => {
      setText(typed);
      setError(null);
      setStartKg((start) => start ?? fillKg);
      const kg = readFillKgChange(typed, equipment, fillKg);
      if (kg !== null) onChange(kg);
    },
    /** Switching to kg: the box shows the weight the % gave. */
    show: (kg: number) => {
      setText(formatKg(kg));
      setError(null);
      setStartKg(null);
    },
    /** Tidies the box; `false` when the typed text was refused (Save then stops). */
    settle: () => {
      const settled = settleTypedText(text, equipment);
      const backKg = settled.error && startKg !== null ? startKg : fillKg;
      setError(settled.error);
      setText(settled.text === '' ? formatKg(backKg) : settled.text);
      setStartKg(null);
      if (backKg !== fillKg) onChange(backKg);
      return settled.error === null;
    },
  };
};
