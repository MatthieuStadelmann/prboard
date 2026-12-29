import { Pressable, StyleSheet, Text, View } from 'react-native';
import { PlusCircleIcon } from '@/components/icons';
import { useDivider } from '@/hooks/useDivider';
import { useScaledIconSize } from '@/hooks/useScaledIconSize';
import type { HiddenLift } from '@/services/liftService';
import { strings } from '@/strings';
import { colors, layout, space, textStyles } from '@/theme';
import { summarizeHiddenLift } from './utils/summarizeHiddenLift';

/**
 * A hidden lift in Add lift: its name, what it brings back ("110 kg · 9 sessions"), and
 * the add button. The whole row adds it, not just the icon: a bigger target.
 */
export const HiddenLiftChoice = ({
  lift,
  isLast,
  onAdd,
}: {
  lift: HiddenLift;
  /** No divider under the last row of the card. */
  isLast: boolean;
  onAdd: () => void;
}) => {
  const { iconSize } = useScaledIconSize(24);
  const { divider } = useDivider();
  const name = strings.lifts.names[lift.key];
  const summary = summarizeHiddenLift(lift);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={[strings.lifts.add.addLabel(name), summary].filter(Boolean).join(', ')}
      testID={`add-lift-${lift.key}`}
      onPress={onAdd}
      style={({ pressed }) => [styles.row, !isLast && divider, pressed && styles.pressed]}
    >
      <View style={styles.nameColumn}>
        <Text style={textStyles.strong}>{name}</Text>
        {summary && <Text style={textStyles.label}>{summary}</Text>}
      </View>
      <PlusCircleIcon size={iconSize} color={colors.ink} />
    </Pressable>
  );
};

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space.m,
    minHeight: layout.tapTarget,
    paddingVertical: space.s,
  },
  pressed: { opacity: 0.6 },
  nameColumn: { flexShrink: 1, gap: space.xxs },
});
