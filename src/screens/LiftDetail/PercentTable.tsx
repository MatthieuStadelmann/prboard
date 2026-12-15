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
import { colors, divider, radius, space, STACKED_LAYOUT_FONT_SCALE, textStyles } from '@/theme';
import { buildPlateStyle, isBumper, plateTextColor } from '@/components/plateLook';

const copy = strings.liftDetail;

/**
 * The plates on one side as chips, heaviest first, each in its bumper colour with its
 * number on it ("20", "10", "2.5"), so colour and number say the same thing.
 */
const PlateBreakdown = ({
  platesPerSide,
  style,
}: {
  platesPerSide: number[];
  style?: StyleProp<ViewStyle>;
}) => (
  <View style={[styles.plates, style]}>
    {platesPerSide.length > 0 ? (
      platesPerSide.map((plate, index) => (
        <View
          key={index}
          style={[styles.chip, !isBumper(plate) && styles.changeChip, buildPlateStyle(plate)]}
        >
          <Text style={[styles.chipNumber, { color: plateTextColor(plate) }]}>
            {formatKg(plate)}
          </Text>
        </View>
      ))
    ) : (
      <Text style={styles.emptyBar}>{copy.emptyBar}</Text>
    )}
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
  // Wraps on a long list or a large text size instead of running off the card.
  plates: { flex: 1, flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: space.xs },
  // `flex: 1` would collapse the plates to no height in a column.
  platesStacked: { flex: 0 },
  chip: {
    minWidth: 28,
    minHeight: 22,
    paddingHorizontal: space.xs,
    borderRadius: radius.plate,
    alignItems: 'center',
    justifyContent: 'center',
  },
  // Metal change plates are thinner than bumpers: a shorter chip.
  changeChip: { minHeight: 18 },
  chipNumber: textStyles.labelSmall,
  emptyBar: { ...textStyles.bodySmall, color: colors.ink },
});
