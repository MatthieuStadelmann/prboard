import { StyleSheet, Text, View } from 'react-native';
import { type BarKg, findPlateBreakdown } from '@/domain/plates';
import { formatKg, formatLoadWithUnit } from '@/format';
import { useBorderColors } from '@/hooks/useBorderColors';
import { strings } from '@/strings';
import { colors, radius, space, textStyles } from '@/theme';
import { buildPlateStyle, isBumper } from './plateLook';

const copy = strings.common.loadedBar;
const emptyBarText = strings.liftDetail.emptyBar;

// Bumpers share one diameter, as on the floor; change plates get smaller with the weight.
const CHANGE_PLATE_HEIGHTS: Record<number, number> = { 2.5: 28, 1.25: 22, 1: 18, 0.5: 18 };
const BUMPER_HEIGHT = 56;

/** One side's plates, heaviest by the collar. `side` mirrors the order for the left. */
const Plates = ({ platesPerSide, side }: { platesPerSide: number[]; side: 'left' | 'right' }) => {
  const { toBorderColor } = useBorderColors();
  return (
    <View style={[styles.plates, side === 'left' && styles.platesLeft]}>
      {platesPerSide.map((plate, index) => (
        <View
          key={index}
          style={[
            isBumper(plate)
              ? styles.bumper
              : [styles.changePlate, { height: CHANGE_PLATE_HEIGHTS[plate] }],
            buildPlateStyle(plate, toBorderColor),
          ]}
        />
      ))}
    </View>
  );
};

/**
 * A load drawn on the bar, then its plates written out: Lift detail's 1RM, the PR sheet's
 * new one. One VoiceOver stop. When the plates can't make the load (21.5 kg: 0.75 per
 * side), only the bar's name: it's the one place Lift detail says which bar the % table
 * loads (section 7).
 */
export const LoadedBar = ({ totalKg, barKg }: { totalKg: number; barKg: BarKg }) => {
  const platesPerSide = findPlateBreakdown(totalKg, barKg);
  if (!platesPerSide)
    return (
      <Text style={textStyles.label} testID="loaded-bar">
        {copy.barOnly(barKg)}
      </Text>
    );
  const isEmpty = platesPerSide.length === 0;
  return (
    <View
      style={styles.block}
      accessible
      accessibilityLabel={
        isEmpty
          ? copy.emptyBarLabel(barKg)
          : copy.label(formatLoadWithUnit(totalKg), barKg, platesPerSide.map(formatKg).join(', '))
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
        <Text style={styles.captionLabel}>{copy.perSide(barKg)}</Text>
        <Text style={styles.platesText}>
          {isEmpty ? emptyBarText : platesPerSide.map(formatKg).join(strings.common.separator)}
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
  // With large text the plates drop under the label, right-aligned, instead of being
  // squeezed beside it.
  caption: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    columnGap: space.m,
    rowGap: space.xs,
  },
  captionLabel: { ...textStyles.label, flexShrink: 1 },
  platesText: {
    ...textStyles.label,
    color: colors.ink,
    flexGrow: 1,
    flexShrink: 1,
    textAlign: 'right',
  },
});
