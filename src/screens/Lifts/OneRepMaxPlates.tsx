import { StyleSheet, View } from 'react-native';
import { buildPlateStyle, isBumper } from '@/components/plateLook';
import { resolveBarKg } from '@/domain/percentTable';
import { findPlateBreakdown, type BarKg } from '@/domain/plates';
import { radius, space } from '@/theme';

/**
 * The 1RM as the plates on one side, a small strip under the lift's name (section 7):
 * three blue blocks and a black one = 20 + 20 + 20 + 1.25. On the bar Lift detail uses.
 * Nothing when the plates can't make the 1RM. Hidden from VoiceOver: the 1RM's number
 * says the same, and Lift detail reads the plates out.
 */
export const OneRepMaxPlates = ({
  oneRepMaxKg,
  chosenBarKg,
}: {
  oneRepMaxKg: number;
  chosenBarKg: BarKg | null;
}) => {
  const platesPerSide = findPlateBreakdown(oneRepMaxKg, resolveBarKg(oneRepMaxKg, chosenBarKg));
  if (!platesPerSide || platesPerSide.length === 0) return null;
  return (
    <View
      style={styles.strip}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      testID="one-rep-max-plates"
    >
      {platesPerSide.map((plate, index) => (
        <View
          key={index}
          style={[isBumper(plate) ? styles.bumper : styles.changePlate, buildPlateStyle(plate)]}
        />
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  strip: { flexDirection: 'row', alignItems: 'center', gap: space.xxs },
  // The canvas's sizes: bumpers 8 × 22, change plates 5 × 12.
  bumper: { width: 8, height: 22, borderRadius: radius.plate / 3 },
  changePlate: { width: 5, height: 12, borderRadius: radius.plate / 3 },
});
