import { useState } from 'react';
import { BodyweightField } from '@/components/BodyweightField';
import { readTypedBodyweight } from '@/domain/typedWeight';
import { useTypedBodyweight } from '@/hooks/useTypedBodyweight';

/**
 * The bodyweight in the pull-ups' settings sheet. It saves as it's typed, so swiping the
 * sheet down with the number pad open keeps it. Emptied or refused
 * (300, which passes by 30), it goes back to the weight the sheet opened with.
 */
export const BodyweightSetting = ({
  savedKg,
  onSave,
}: {
  savedKg: number | null;
  onSave: (kg: number | null) => void;
}) => {
  const bodyweight = useTypedBodyweight(savedKg);
  const [openedWithKg] = useState(savedKg);
  const changeText = (text: string) => {
    bodyweight.changeText(text);
    const typed = readTypedBodyweight(text);
    onSave(typed.kind === 'weight' ? typed.kg : openedWithKg);
  };
  return <BodyweightField bodyweight={{ ...bodyweight, changeText }} />;
};
