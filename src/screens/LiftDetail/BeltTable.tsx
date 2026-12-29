import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { Card } from '@/components/Card';
import type { BeltTableRow } from '@/domain/beltTable';
import { formatKg, formatLoadWithUnit } from '@/format';
import { useDivider } from '@/hooks/useDivider';
import { strings } from '@/strings';
import { space, STACKED_LAYOUT_FONT_SCALE, textStyles } from '@/theme';

const copy = strings.liftDetail.beltTable;

/** A small pull-up 1RM: "2.5  97%", the weight to pick first (section 3). */
export const BeltTable = ({ rows }: { rows: BeltTableRow[] }) => {
  const { fontScale } = useWindowDimensions();
  const { divider } = useDivider();
  // At large text sizes the kg column only takes the room the % leaves, so neither is cut off.
  const kgColumn =
    fontScale > STACKED_LAYOUT_FONT_SCALE ? styles.kgBesidePercent : { width: 96 * fontScale };
  return (
    <Card style={styles.card} testID="belt-table">
      {/* Each row says its own columns to VoiceOver, so the header would only repeat them. */}
      <View
        style={[styles.row, divider]}
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
      >
        <Text style={[textStyles.labelSmall, kgColumn]}>{copy.onBelt}</Text>
        <Text style={textStyles.labelSmall}>{copy.percent}</Text>
      </View>
      {rows.map(({ kg, percent }, index) => (
        <View
          key={kg}
          style={[styles.row, index < rows.length - 1 && divider]}
          testID={`belt-row-${index}`}
          accessible
          accessibilityLabel={copy.rowLabel(formatLoadWithUnit(kg), percent)}
        >
          <Text style={[textStyles.value, kgColumn]} testID={`belt-row-${index}-kg`}>
            {formatKg(kg)}
          </Text>
          <Text style={textStyles.labelLarge} testID={`belt-row-${index}-percent`}>
            {strings.liftDetail.percentTable.range(percent, percent)}
          </Text>
        </View>
      ))}
    </Card>
  );
};

const styles = StyleSheet.create({
  card: { paddingVertical: space.xs },
  row: { flexDirection: 'row', alignItems: 'center', minHeight: 34, paddingVertical: space.xs },
  kgBesidePercent: { flex: 1 },
});
