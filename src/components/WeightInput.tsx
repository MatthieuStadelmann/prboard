import { StyleSheet, TextInput } from 'react-native';
import { useBorderColors } from '@/hooks/useBorderColors';
import { strings } from '@/strings';
import { borderWidths, colors, field, space, textStyles } from '@/theme';

/** A weight typed on the number pad, in a grey field with a red edge when it was refused. */
export const WeightInput = ({
  text,
  isRefused,
  label,
  testID,
  onChangeText,
  onSettle,
}: {
  text: string;
  isRefused: boolean;
  /** What VoiceOver calls the field. */
  label: string;
  testID: string;
  onChangeText: (text: string) => void;
  onSettle: () => void;
}) => {
  const { toBorderColor } = useBorderColors();
  return (
    <TextInput
      value={text}
      onChangeText={onChangeText}
      onBlur={onSettle}
      keyboardType="decimal-pad"
      selectTextOnFocus
      placeholder={strings.common.empty}
      placeholderTextColor={colors.muted}
      accessibilityLabel={label}
      testID={testID}
      style={[
        styles.input,
        isRefused && [styles.refused, { borderColor: toBorderColor(colors.error) }],
      ]}
    />
  );
};

const styles = StyleSheet.create({
  input: {
    minWidth: 84,
    minHeight: 40,
    paddingVertical: 0,
    paddingHorizontal: space.s,
    ...field,
    textAlign: 'center',
    ...textStyles.value,
  },
  refused: { borderWidth: borderWidths.invalid },
});
