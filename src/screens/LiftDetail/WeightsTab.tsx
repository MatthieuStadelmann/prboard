import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Card } from '@/components/Card';
import { LoadedBar } from '@/components/LoadedBar';
import { OutlineButton } from '@/components/OutlineButton';
import type { Equipment } from '@/domain/lifts';
import { isEveryRowBodyweight, type PercentTableRow } from '@/domain/percentTable';
import type { BarKg } from '@/domain/plates';
import { strings } from '@/strings';
import { layout, space, textStyles } from '@/theme';
import { PercentTable } from './PercentTable';

const copy = strings.liftDetail;

/**
 * What you load from at the box (sections 3, 7): the 1RM on the bar, the % table with
 * plates, or the card that says why there's no table. Then the visible way to hide the
 * lift.
 */
export const WeightsTab = ({
  oneRepMaxKg,
  barKg,
  percentRows,
  equipment,
  canHide,
  onSetOneRepMax,
  onLogSession,
  onHide,
}: {
  /** `null` without a 1RM: no bar, no table. */
  oneRepMaxKg: number | null;
  /** `null` for pull-ups, which have no bar. */
  barKg: BarKg | null;
  percentRows: PercentTableRow[] | null;
  equipment: Equipment;
  /** False on the last lift on the list: one lift always stays. */
  canHide: boolean;
  onSetOneRepMax: () => void;
  onLogSession: () => void;
  onHide: () => void;
}) => (
  <View style={styles.tab}>
    {oneRepMaxKg !== null && barKg !== null && <LoadedBar totalKg={oneRepMaxKg} barKg={barKg} />}

    {percentRows && isEveryRowBodyweight(percentRows) ? (
      // A pull-up 1RM of +0: one card instead of eight "Bodyweight" rows (section 3).
      <Card style={styles.emptyCard} testID="bodyweight-only">
        <Text style={textStyles.strong}>{copy.bodyweightOnly.title}</Text>
        <Text style={textStyles.body}>{copy.bodyweightOnly.body}</Text>
      </Card>
    ) : percentRows ? (
      <PercentTable rows={percentRows} equipment={equipment} />
    ) : (
      <Card style={styles.emptyCard} testID="no-one-rep-max">
        <Text style={textStyles.strong}>{copy.noOneRepMax.title}</Text>
        <Text style={textStyles.body}>{copy.noOneRepMax.body}</Text>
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

    {/* The visible way to hide (section 7); none on the last lift on the list. */}
    {canHide && (
      <View style={styles.hide}>
        <Pressable
          accessibilityRole="button"
          accessibilityHint={copy.hideNote}
          testID="hide-from-list"
          hitSlop={layout.linkHitSlop}
          onPress={onHide}
        >
          <Text style={textStyles.link}>{copy.hideFromList}</Text>
        </Pressable>
        <Text style={textStyles.label}>{copy.hideNote}</Text>
      </View>
    )}
  </View>
);

const styles = StyleSheet.create({
  tab: { gap: space.l },
  emptyCard: { gap: space.s, paddingVertical: space.l },
  // Side by side; under each other when large text makes them too wide.
  emptyActions: { flexDirection: 'row', flexWrap: 'wrap', gap: space.m, paddingTop: space.s },
  hide: { alignItems: 'center', gap: space.xs, paddingTop: space.l },
});
