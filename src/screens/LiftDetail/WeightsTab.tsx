import { StyleSheet, Text, View } from 'react-native';
import { Card } from '@/components/Card';
import { LoadedBar } from '@/components/LoadedBar';
import { OutlineButton } from '@/components/OutlineButton';
import type { BeltTableRow } from '@/domain/beltTable';
import type { LiftKind } from '@/domain/lifts';
import type { PercentTableRow } from '@/domain/percentTable';
import type { BarKg } from '@/domain/plates';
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
  percentRows,
  beltRows,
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
  /** `null` when there are no percentages: see `findPercentBase`. */
  percentRows: PercentTableRow[] | null;
  /** A small pull-up 1RM only, instead of `percentRows`. */
  beltRows: BeltTableRow[] | null;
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

    {percentRows || beltRows ? (
      <View style={styles.table}>
        {percentRows && <PercentTable rows={percentRows} equipment={lift.equipment} />}
        {beltRows && <BeltTable rows={beltRows} />}
        {lift.equipment === 'bodyweight' && bodyweightKg !== null && (
          <Text style={textStyles.footnote} testID="counts-bodyweight">
            {copy.countsBodyweight(formatLoadWithUnit(bodyweightKg))}
          </Text>
        )}
      </View>
    ) : oneRepMaxKg !== null ? (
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
    ) : (
      <Card style={styles.emptyCard} testID="no-one-rep-max">
        <Text style={textStyles.strong}>{copy.noOneRepMax.title}</Text>
        <Text style={textStyles.body}>
          {lift.group === 'olympic' ? copy.noOneRepMax.bodyOlympic : copy.noOneRepMax.body}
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
