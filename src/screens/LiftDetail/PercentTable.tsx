import { StyleSheet, Text, View } from 'react-native';
import type { PercentTableRow } from '@/domain/percentTable';
import { formatKg, formatLoad } from '@/format';
import type { Equipment } from '@/domain/lifts';
import { strings } from '@/strings';
import { colors, fonts } from '@/theme';

const copy = strings.liftDetail;

// Plate heights from the canvas, so the bar sketch reads heavy → light at a glance.
const PLATE_HEIGHTS: Record<number, number> = {
  20: 24,
  15: 20,
  10: 17,
  5: 13,
  2.5: 10,
  1.25: 8,
  1: 7,
  0.5: 6,
};

// Bumper colours as on the box floor (IWF): you read "blue, green" and know what to
// load. Change plates (2.5 and under) are metal, so they stay ink: a red 2.5 would
// also clash with the PR red. White 5s get an outline to show on the board.
const PLATE_COLORS: Record<number, string> = {
  20: '#2F5DA8',
  15: '#E2B007',
  10: '#2F8A4E',
  5: colors.board,
};

/** The plates on one side, drawn as bars, then written out: "20 · 10 · 2.5". */
const PlateBreakdown = ({ platesPerSide }: { platesPerSide: number[] }) => (
  <View style={styles.plates}>
    <View style={styles.plateBars}>
      {platesPerSide.map((plate, index) => (
        <View
          key={index}
          style={[
            styles.plateBar,
            { height: PLATE_HEIGHTS[plate], backgroundColor: PLATE_COLORS[plate] ?? colors.ink },
            plate === 5 && styles.whitePlate,
          ]}
        />
      ))}
    </View>
    <Text style={styles.plateLabel}>
      {platesPerSide.length > 0
        ? platesPerSide.map(formatKg).join(strings.common.separator)
        : copy.emptyBar}
    </Text>
  </View>
);

/**
 * 60 to 95 % of the 1RM with the plates per side. Pull-ups have no bar: the load is
 * the weight on the belt, and there's no plates column.
 */
export const PercentTable = ({
  rows,
  equipment,
}: {
  rows: PercentTableRow[];
  equipment: Equipment;
}) => (
  <View style={styles.card} testID="percent-table">
    <View style={[styles.row, styles.headerRow, styles.divider]}>
      <Text style={[styles.headerCell, styles.percentColumn]}>{copy.percentTable.percent}</Text>
      {equipment === 'barbell' ? (
        <>
          <Text style={[styles.headerCell, styles.kgColumn]}>{copy.percentTable.kg}</Text>
          <Text style={styles.headerCell}>{copy.percentTable.perSide}</Text>
        </>
      ) : (
        <Text style={styles.headerCell}>{copy.percentTable.onBelt}</Text>
      )}
    </View>
    {rows.map((row, index) => (
      <View
        key={row.percent}
        style={[styles.row, index < rows.length - 1 && styles.divider]}
        testID={`percent-row-${row.percent}`}
      >
        <Text style={[styles.percent, styles.percentColumn]}>
          {strings.common.percent(row.percent)}
        </Text>
        <Text
          style={[styles.kg, row.platesPerSide && styles.kgColumn]}
          testID={`percent-row-${row.percent}-kg`}
        >
          {formatLoad(row.kg, equipment)}
        </Text>
        {row.platesPerSide && <PlateBreakdown platesPerSide={row.platesPerSide} />}
      </View>
    ))}
  </View>
);

const styles = StyleSheet.create({
  card: {
    borderWidth: 1.5,
    borderColor: colors.line,
    backgroundColor: colors.board,
    borderRadius: 24,
    paddingVertical: 6,
    paddingHorizontal: 18,
  },
  // minHeight, not height: a long plate list or a large text size wraps instead of
  // being cut off.
  row: { flexDirection: 'row', alignItems: 'center', minHeight: 34, paddingVertical: 3 },
  headerRow: { minHeight: 32 },
  divider: { borderBottomWidth: 1, borderBottomColor: colors.hairline },
  headerCell: { fontFamily: fonts.mono, fontSize: 12, color: colors.muted },
  percentColumn: { width: 48 },
  kgColumn: { width: 72 },
  percent: { fontFamily: fonts.mono, fontSize: 14, color: colors.muted },
  kg: {
    fontFamily: fonts.semibold,
    fontSize: 19,
    letterSpacing: -0.3,
    color: colors.ink,
    fontVariant: ['tabular-nums'],
  },
  plates: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10 },
  plateBars: { flexDirection: 'row', alignItems: 'center', gap: 2, minWidth: 40 },
  // Wide enough for the colour to read; the border keeps the white 5 kg visible.
  plateBar: { width: 7, borderRadius: 2 },
  whitePlate: { borderWidth: 1, borderColor: colors.ink },
  plateLabel: { flexShrink: 1, fontFamily: fonts.regular, fontSize: 14, color: colors.ink },
});
