import { StyleSheet, Text, View } from 'react-native';
import { Card } from '@/components/Card';
import { LoadedBar } from '@/components/LoadedBar';
import { OutlineButton } from '@/components/OutlineButton';
import { countsOnlySingles, type LiftKind } from '@/domain/lifts';
import type { BarKg } from '@/domain/plates';
import type { WeightsTable } from '@/domain/weightsTable';
import { formatLoadWithUnit } from '@/format';
import { strings } from '@/strings';
import { space, textStyles } from '@/theme';
import { BeltTable } from './BeltTable';
import { PercentTable } from './PercentTable';

const copy = strings.liftDetail;

/**
 * What you load from at the box (sections 3, 7): the 1RM on the bar, the % table with
 * plates (for a small pull-up 1RM the weights for the belt), or the card that says why there's no table.
 */
export const WeightsTab = ({
  oneRepMaxKg,
  barKg,
  table,
  bodyweightKg,
  lift,
  onSetOneRepMax,
  onAddBodyweight,
  onLogSession,
}: {
  /** `null` without a 1RM: no bar, no table. */
  oneRepMaxKg: number | null;
  /** `null` for pull-ups, which have no bar. */
  barKg: BarKg | null;
  table: WeightsTable;
  /** What the pull-ups' percentages count; `null` = not known. */
  bodyweightKg: number | null;
  lift: LiftKind;
  onSetOneRepMax: () => void;
  /** Opens the lift settings, where the bodyweight is typed. */
  onAddBodyweight: () => void;
  onLogSession: () => void;
}) => (
  <View style={styles.tab}>
    {oneRepMaxKg !== null && barKg !== null && <LoadedBar totalKg={oneRepMaxKg} barKg={barKg} />}

    {(table.kind === 'percentTable' || table.kind === 'beltTable') && (
      <View style={styles.table}>
        {table.kind === 'percentTable' ? (
          <PercentTable rows={table.rows} equipment={lift.equipment} />
        ) : (
          <BeltTable rows={table.rows} />
        )}
        {lift.equipment === 'bodyweight' && bodyweightKg !== null && (
          <Text style={textStyles.footnote} testID="counts-bodyweight">
            {copy.countsBodyweight(formatLoadWithUnit(bodyweightKg))}
          </Text>
        )}
      </View>
    )}

    {table.kind === 'needsBodyweight' && (
      <Card style={styles.emptyCard} testID="needs-bodyweight">
        <Text style={textStyles.strong}>{copy.needsBodyweight.title}</Text>
        <Text style={textStyles.body}>{copy.needsBodyweight.body}</Text>
        <View style={styles.emptyActions}>
          <OutlineButton
            label={copy.needsBodyweight.cta}
            testID="add-bodyweight"
            onPress={onAddBodyweight}
          />
        </View>
      </Card>
    )}

    {table.kind === 'needsOneRepMax' && (
      <Card style={styles.emptyCard} testID="no-one-rep-max">
        <Text style={textStyles.strong}>{copy.noOneRepMax.title}</Text>
        <Text style={textStyles.body}>
          {countsOnlySingles(lift) ? copy.noOneRepMax.bodyOlympic : copy.noOneRepMax.body}
        </Text>
        {/* Both ways to a 1RM, under the sentence that names them (section 6). */}
        <View style={styles.emptyActions}>
          <OutlineButton
            label={copy.noOneRepMax.cta}
            testID="set-one-rep-max"
            onPress={onSetOneRepMax}
          />
          <OutlineButton label={copy.logSession} testID="log-session" onPress={onLogSession} />
        </View>
      </Card>
    )}
  </View>
);

const styles = StyleSheet.create({
  tab: { gap: space.l },
  table: { gap: space.m },
  emptyCard: { gap: space.s, paddingVertical: space.l },
  // Side by side; under each other when large text makes them too wide.
  emptyActions: { flexDirection: 'row', flexWrap: 'wrap', gap: space.m, paddingTop: space.s },
});
