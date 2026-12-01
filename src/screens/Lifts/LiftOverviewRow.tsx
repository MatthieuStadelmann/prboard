import { Pressable, StyleSheet, Text, View } from 'react-native';
import { formatLoad, formatLoadUnit, formatOneRepMaxSource } from '@/format';
import type { LiftOverview } from '@/services/liftService';
import { strings } from '@/strings';
import { colors, fonts, textStyles } from '@/theme';

/** One lift: its name, where its 1RM comes from, and the 1RM itself. */
export const LiftOverviewRow = ({
  lift,
  isLast,
  onPress,
}: {
  lift: LiftOverview;
  isLast: boolean;
  onPress?: () => void;
}) => {
  const { currentOneRepMax: oneRepMax, equipment, key } = lift;
  const load = oneRepMax && formatLoad(oneRepMax.kg, equipment);
  return (
    <Pressable
      accessibilityRole="button"
      testID={`lift-row-${key}`}
      onPress={onPress}
      style={({ pressed }) => [styles.row, !isLast && styles.divider, pressed && styles.pressed]}
    >
      <View style={styles.nameColumn}>
        <Text style={styles.name}>{strings.lifts.names[key]}</Text>
        <Text style={textStyles.label} testID={`lift-row-${key}-source`}>
          {oneRepMax ? formatOneRepMaxSource(oneRepMax) : strings.lifts.list.noOneRepMax}
        </Text>
      </View>
      <View style={styles.oneRepMax}>
        <Text style={[styles.kg, !load && styles.kgMissing]} testID={`lift-row-${key}-kg`}>
          {load ?? '—'}
        </Text>
        {oneRepMax && <Text style={styles.unit}>{formatLoadUnit(oneRepMax.kg, equipment)}</Text>}
      </View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 68,
    gap: 12,
  },
  divider: { borderBottomWidth: 1, borderBottomColor: colors.hairline },
  pressed: { opacity: 0.6 },
  nameColumn: { flexShrink: 1, gap: 4 },
  name: { fontFamily: fonts.semibold, fontSize: 17, color: colors.ink },
  oneRepMax: { flexDirection: 'row', alignItems: 'baseline', gap: 4 },
  kg: {
    fontFamily: fonts.semibold,
    fontSize: 26,
    letterSpacing: -0.8,
    color: colors.ink,
    fontVariant: ['tabular-nums'],
  },
  kgMissing: { color: colors.line },
  unit: { fontFamily: fonts.medium, fontSize: 14, color: colors.muted },
});
