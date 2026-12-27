import { useState } from 'react';
import type { PercentBase } from '@/domain/loads';
import { strings } from '@/strings';
import { type LogDraft, SCHEME_LIMITS } from '../utils/logDraft';
import { applyTypedCount, isTypedCountRefused, type TypedCountField } from '../utils/typedCount';

const isSameField = (a: TypedCountField, b: TypedCountField): boolean =>
  typeof a === 'string' || typeof b === 'string' ? a === b : a.repsOfSet === b.repsOfSet;

const describeRange = (field: TypedCountField): string => {
  const unit = typeof field === 'string' ? field : 'reps';
  const { min, max } = SCHEME_LIMITS[unit];
  return strings.logSession.countRange[unit](min, max);
};

/**
 * Sets, reps, % and each set's reps typed on the number pad (section 4). The log follows
 * the text as it's typed; leaving a field with a number out of range says the range and
 * keeps the number it had. Only one field has the keyboard, so one is typed at a time.
 */
export const useTypedCounts = ({
  draft,
  percentBase,
  onChange,
}: {
  draft: LogDraft;
  percentBase: PercentBase | null;
  onChange: (draft: LogDraft) => void;
}) => {
  const [typing, setTyping] = useState<{
    field: TypedCountField;
    text: string;
    start: LogDraft;
  } | null>(null);
  const [refusedField, setRefusedField] = useState<TypedCountField | null>(null);

  return {
    /** A number out of range is on screen: Save must be tappable to say why. */
    isTypingRefused: typing !== null && isTypedCountRefused(typing.text, typing.field),
    /** What's being typed in that field; `null` when it shows its number. */
    textFor: (field: TypedCountField): string | null =>
      typing && isSameField(typing.field, field) ? typing.text : null,
    errorFor: (field: TypedCountField): string | null =>
      refusedField && isSameField(refusedField, field) ? describeRange(field) : null,
    changeText: (field: TypedCountField, text: string) => {
      const start = typing && isSameField(typing.field, field) ? typing.start : draft;
      setTyping({ field, text, start });
      setRefusedField(null);
      onChange(applyTypedCount(start, field, text, percentBase));
    },
    /** `false` when the number was refused: Save stops so the user sees why. */
    settle: (): boolean => {
      if (!typing) return true;
      const isRefused = isTypedCountRefused(typing.text, typing.field);
      setTyping(null);
      if (isRefused) setRefusedField(typing.field);
      return !isRefused;
    },
    /** Something else changed the log: what was being typed no longer applies. */
    forgetTyping: () => {
      setTyping(null);
      setRefusedField(null);
    },
  };
};
