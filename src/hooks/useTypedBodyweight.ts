import { useState } from 'react';
import { readTypedBodyweight } from '@/domain/typedWeight';
import { formatKg } from '@/format';
import { settleTypedBodyweight, type TypedWeightError } from '@/utils/typedWeightText';

/**
 * The bodyweight field's text: checked when the field is left, like any typed weight.
 *
 * @param savedKg - Read once, on the first render; `null` = not known yet.
 */
export const useTypedBodyweight = (savedKg: number | null) => {
  const [text, setText] = useState(savedKg === null ? '' : formatKg(savedKg));
  const [error, setError] = useState<TypedWeightError | null>(null);
  const typed = readTypedBodyweight(text);

  return {
    text,
    error,
    /** `null` while the field is empty or holds a weight that would be refused. */
    bodyweightKg: typed.kind === 'weight' ? typed.kg : null,
    changeText: (changed: string) => {
      setText(changed);
      setError(null);
    },
    /** Tidies the field; `false` when the typed text was refused (Save then stops). */
    settle: () => {
      const settled = settleTypedBodyweight(text);
      setText(settled.text);
      setError(settled.error);
      return settled.error === null;
    },
  };
};

export type TypedBodyweightField = ReturnType<typeof useTypedBodyweight>;
