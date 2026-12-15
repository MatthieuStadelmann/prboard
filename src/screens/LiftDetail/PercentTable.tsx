import {
  type StyleProp,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
  type ViewStyle,
} from 'react-native';
import { Card } from '@/components/Card';
import {
  mergeSameWeightRows,
  type PercentRange,
  type PercentTableRow,
} from '@/domain/percentTable';
import { isBodyweightOnly, type Equipment } from '@/domain/lifts';
import { formatKg, formatLoad, formatLoadWithUnit } from '@/format';
import { strings } from '@/strings';
import {
  borderWidths,
  colors,
  divider,
  radius,
  space,
  STACKED_LAYOUT_FONT_SCALE,
  textStyles,
} from '@/theme';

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

// Bumper colours as on the box floor (IWF), bright like new bumpers: you read "blue,
// green" and know what to load. Change plates (2.5 and under) are metal, so they stay
// ink: a red 2.5 would also clash with the PR red. The light ones (yellow 15s, white
// 5s) get an ink edge to show on the grey card.
const PLATE_COLORS: Record<number, string> = {
  20: '#0052FF',
  15: '#FFE500',
  10: '#00B140',
  5: colors.paper,
};

/** The plates on one side, drawn as bars, then written out: "20 · 10 · 2.5". */
const PlateBreakdown = ({
  platesPerSide,
  style,
}: {
  platesPerSide: number[];
  style?: StyleProp<ViewStyle>;
}) => (
  <View style={[styles.plates, style]}>
    <View style={styles.plateBars}>
      {platesPerSide.map((plate, index) => (
        <View
          key={index}
          style={[
            styles.plateBar,
            { height: PLATE_HEIGHTS[plate], backgroundColor: PLATE_COLORS[plate] ?? colors.ink },
            (plate === 5 || plate === 15) && styles.lightPlate,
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

/** What VoiceOver reads for a row, as one stop instead of three. */
const describeRow = (
  { fromPercent, toPercent, kg, platesPerSide }: PercentRange,
  equipment: Equipment,
) => {
  const labels = copy.percentTable.rowLabel;
  const range = labels.range(fromPercent, toPercent);
  const load = formatLoadWithUnit(kg, equipment);
  if (platesPerSide === null) {
    return isBodyweightOnly(kg, equipment) ? labels.bodyweight(range) : labels.onBelt(range, load);
  }
  return platesPerSide.length > 0
    ? labels.plates(range, load, platesPerSide.map(formatKg).join(', '))
    : labels.emptyBar(range, load);
};

/**
 * 60 to 95 % of the 1RM with the plates per side. Pull-ups have no bar: the load is
 * the weight on the belt, and there's no plates column. Rows on the same weight are one
 * row with a range, "60–85%  20  Empty bar" (section 3).
 */
export const PercentTable = ({
  rows,
  equipment,
}: {
  rows: PercentTableRow[];
  equipment: Equipment;
}) => {
  // The columns grow with the text size, so "142.5" never breaks mid-number; from
  // xxxLarge the plates move under the kg instead of squeezing beside it.
  const { fontScale } = useWindowDimensions();
  const ranges = mergeSameWeightRows(rows);
  // "60–85%" needs more room than "60%".
  const hasRange = ranges.some((range) => range.fromPercent !== range.toPercent);
  const percentColumn = { width: (hasRange ? 72 : 48) * fontScale };
  const kgColumn = { width: 72 * fontScale };
  const isStacked = fontScale > STACKED_LAYOUT_FONT_SCALE;
  return (
    <Card style={styles.card} testID="percent-table">
      {/* Each row says its own columns to VoiceOver, so the header would only repeat them. */}
      <View
        style={[isStacked ? styles.rowStacked : styles.row, styles.headerRow, styles.divider]}
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
      >
        <View style={styles.loadLine}>
          <Text style={[styles.headerCell, percentColumn]}>{copy.percentTable.percent}</Text>
          {equipment === 'barbell' ? (
            <Text style={[styles.headerCell, kgColumn]}>{copy.percentTable.kg}</Text>
          ) : (
            <Text style={styles.headerCell}>{copy.percentTable.onBelt}</Text>
          )}
        </View>
        {equipment === 'barbell' && (
          <Text style={[styles.headerCell, isStacked && { paddingLeft: percentColumn.width }]}>
            {copy.percentTable.perSide}
          </Text>
        )}
      </View>
      {ranges.map((row, index) => (
        <View
          key={row.fromPercent}
          style={[
            isStacked ? styles.rowStacked : styles.row,
            index < ranges.length - 1 && styles.divider,
          ]}
          testID={`percent-row-${row.fromPercent}`}
          accessible
          accessibilityLabel={describeRow(row, equipment)}
        >
          <View style={styles.loadLine}>
            <Text style={[styles.percent, percentColumn]}>
              {copy.percentTable.range(row.fromPercent, row.toPercent)}
            </Text>
            <Text
              style={[styles.kg, row.platesPerSide && kgColumn]}
              testID={`percent-row-${row.fromPercent}-kg`}
            >
              {formatLoad(row.kg, equipment)}
            </Text>
          </View>
          {row.platesPerSide && (
            <PlateBreakdown
              platesPerSide={row.platesPerSide}
              style={isStacked && [styles.platesStacked, { paddingLeft: percentColumn.width }]}
            />
          )}
        </View>
      ))}
    </Card>
  );
};

const styles = StyleSheet.create({
  card: { paddingVertical: space.xs },
  // minHeight, not height: a long plate list or a large text size wraps instead of
  // being cut off.
  row: { flexDirection: 'row', alignItems: 'center', minHeight: 34, paddingVertical: space.xs },
  // From xxxLarge: the load line, then the plates under it, indented to the kg.
  rowStacked: { gap: space.xs, paddingVertical: space.s },
  loadLine: { flexDirection: 'row', alignItems: 'center' },
  headerRow: { minHeight: 32 },
  divider,
  headerCell: textStyles.labelSmall,
  percent: textStyles.labelLarge,
  kg: textStyles.value,
  plates: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: space.s },
  // `flex: 1` would collapse the plates to no height in a column.
  platesStacked: { flex: 0 },
  plateBars: { flexDirection: 'row', alignItems: 'center', gap: space.xxs, minWidth: 40 },
  // Wide enough for the colour to read; the edge keeps the white and yellow visible.
  plateBar: { width: 7, borderRadius: radius.plate },
  lightPlate: { borderWidth: borderWidths.hairline, borderColor: colors.ink },
  // The most glanced-at text in the app, read mid-class: larger than a footnote.
  plateLabel: { ...textStyles.bodySmall, flexShrink: 1, color: colors.ink },
});
