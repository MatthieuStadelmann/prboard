import { StyleSheet, Text, View } from 'react-native';
import type { TypedBodyweightField } from '@/hooks/useTypedBodyweight';
import { strings } from '@/strings';
import { space, textStyles } from '@/theme';
import { TypedValueErrorMessage } from './TypedValueErrorMessage';
import { WeightInput } from './WeightInput';

const copy = strings.bodyweight;

/** "[80] kg bodyweight", for pull-ups: their 1RM and percentages count it (section 2). */
export const BodyweightField = ({ bodyweight }: { bodyweight: TypedBodyweightField }) => (
  <View style={styles.field}>
    <View style={styles.line}>
      <WeightInput
        text={bodyweight.text}
        isRefused={bodyweight.error !== null}
        label={copy.label}
        testID="bodyweight"
        onChangeText={bodyweight.changeText}
        onSettle={bodyweight.settle}
      />
      <Text style={textStyles.label}>{copy.unit}</Text>
    </View>
    {bodyweight.error && (
      <TypedValueErrorMessage
        message={strings.typedWeight[bodyweight.error]}
        testID="bodyweight-error"
      />
    )}
  </View>
);

const styles = StyleSheet.create({
  field: { gap: space.s },
  line: { flexDirection: 'row', alignItems: 'center', gap: space.s },
});
