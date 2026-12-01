import { useState } from 'react';
import type { Equipment } from '@/domain/lifts';
import { formatKg } from '@/format';
import { settleTypedText, TypedWeightError } from '@/utils/typedWeightText';
import { readFillKgChange } from '../utils/fillWeight';

/**
 * The typed kg box of a lift with no 1RM. Every set follows the box as it's typed in,
 * so Save straight from the number pad saves what's shown; leaving the box (or Save)
 * rounds the text and refuses a weight out of range, keeping the last one applied.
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

  return {
    text,
    error,
    changeText: (typed: string) => {
      setText(typed);
      setError(null);
      const kg = readFillKgChange(typed, equipment, fillKg);
      if (kg !== null) onChange(kg);
    },
    /** Tidies the box; `false` when the typed text was refused (Save then stops). */
    settle: () => {
      const settled = settleTypedText(text, equipment);
      setError(settled.error);
      setText(settled.text === '' ? formatKg(fillKg) : settled.text);
      return settled.error === null;
    },
  };
};
