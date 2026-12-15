import { StyleSheet, Text, View } from 'react-native';
import type { BarKg } from '@/domain/plates';
import { formatKg } from '@/format';
import { strings } from '@/strings';
import { colors, radius, space, textStyles } from '@/theme';
import { buildPlateStyle, isBumper } from './plateLook';

const copy = strings.liftDetail;

// Bumpers share one diameter, as on the floor; change plates get smaller with the weight.
const CHANGE_PLATE_HEIGHTS: Record<number, number> = { 2.5: 28, 1.25: 22, 1: 18, 0.5: 18 };
const BUMPER_HEIGHT = 56;

/** One side's plates, heaviest by the collar. `side` mirrors the order for the left. */
const Plates = ({ platesPerSide, side }: { platesPerSide: number[]; side: 'left' | 'right' }) => (
  <View style={[styles.plates, side === 'left' && styles.platesLeft]}>
    {platesPerSide.map((plate, index) => (
      <View
        key={index}
        style={[
          isBumper(plate)
            ? styles.bumper
            : [styles.changePlate, { height: CHANGE_PLATE_HEIGHTS[plate] }],
          buildPlateStyle(plate),
        ]}
      />
    ))}
  </View>
);

/**
 * The 1RM drawn on the bar the table uses: what your best single looks like loaded, then
 * the plates written out. One VoiceOver stop.
 */
export const LoadedBar = ({ platesPerSide, barKg }: { platesPerSide: number[]; barKg: BarKg }) => {
  const isEmpty = platesPerSide.length === 0;
  return (
    <View
      style={styles.block}
      accessible
      accessibilityLabel={
        isEmpty
          ? copy.loadedBar.emptyBarLabel(barKg)
          : copy.loadedBar.label(barKg, platesPerSide.map(formatKg).join(', '))
      }
      testID="loaded-bar"
    >
      <View style={styles.bar}>
        <Plates platesPerSide={platesPerSide} side="left" />
        <View style={styles.collar} />
        <View style={styles.shaft} />
        <View style={styles.collar} />
        <Plates platesPerSide={platesPerSide} side="right" />
      </View>
      <View style={styles.caption}>
        <Text style={textStyles.label}>{copy.loadedBar.perSide}</Text>
        <Text style={styles.platesText}>
          {isEmpty ? copy.emptyBar : platesPerSide.map(formatKg).join(strings.common.separator)}
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  block: { gap: space.s },
  bar: { flexDirection: 'row', alignItems: 'center', height: BUMPER_HEIGHT },
  plates: { flexDirection: 'row', alignItems: 'center', gap: space.xxs },
  platesLeft: { flexDirection: 'row-reverse' },
  bumper: { width: 12, height: BUMPER_HEIGHT, borderRadius: radius.plate / 2 },
  changePlate: { width: 8, borderRadius: radius.plate / 2 },
  collar: {
    width: 6,
    height: 18,
    marginHorizontal: space.xxs,
    borderRadius: radius.plate / 2,
    backgroundColor: colors.ink,
  },
  shaft: { flex: 1, height: 5, backgroundColor: colors.inactive },
  caption: { flexDirection: 'row', justifyContent: 'space-between', gap: space.m },
  platesText: { ...textStyles.label, color: colors.ink, flexShrink: 1, textAlign: 'right' },
});
