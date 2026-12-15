import { Pressable, StyleSheet, Text, View } from 'react-native';
import { CheckIcon } from '@/components/icons';
import { LiftKey, LIFTS } from '@/domain/lifts';
import { strings } from '@/strings';
import { borderWidths, colors, layout, radius, space, textStyles } from '@/theme';

/**
 * A lift to tick or untick: an outlined pill, filled ink with a check when picked. The
 * locked one takes the disabled look of `PrimaryButton`, so it doesn't read as tappable.
 */
const LiftChip = ({
  name,
  isPicked,
  isLocked,
  onToggle,
  testID,
}: {
  name: string;
  isPicked: boolean;
  /** The last ticked lift: it can't come off. */
  isLocked: boolean;
  onToggle: () => void;
  testID?: string;
}) => (
  <Pressable
    accessibilityRole="checkbox"
    accessibilityState={{ checked: isPicked, disabled: isLocked }}
    disabled={isLocked}
    testID={testID}
    onPress={onToggle}
    style={({ pressed }) => [
      styles.chip,
      isPicked && styles.chipPicked,
      isLocked && styles.chipLocked,
      pressed && styles.pressed,
    ]}
  >
    {isPicked && <CheckIcon size={16} color={isLocked ? colors.muted : colors.board} />}
    <Text style={[styles.name, isPicked && styles.namePicked, isLocked && styles.nameLocked]}>
      {name}
    </Text>
  </Pressable>
);

/** The six lifts as chips: ticked ones show on the Lifts list. */
export const LiftPicker = ({
  pickedKeys,
  onToggle,
}: {
  pickedKeys: readonly LiftKey[];
  onToggle: (key: LiftKey) => void;
}) => (
  <View style={styles.chips}>
    {LIFTS.map(({ key }) => (
      <LiftChip
        key={key}
        name={strings.lifts.names[key]}
        isPicked={pickedKeys.includes(key)}
        isLocked={pickedKeys.length === 1 && pickedKeys.includes(key)}
        onToggle={() => onToggle(key)}
        testID={`lift-chip-${key}`}
      />
    ))}
  </View>
);

const styles = StyleSheet.create({
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: space.s },
  chip: {
    minHeight: layout.tapTarget,
    paddingVertical: space.s,
    paddingHorizontal: space.l,
    borderRadius: radius.pill,
    borderWidth: borderWidths.outline,
    borderColor: colors.line,
    backgroundColor: colors.board,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.s,
  },
  chipPicked: { backgroundColor: colors.ink, borderColor: colors.ink },
  pressed: { opacity: 0.7 },
  name: textStyles.strongSmall,
  namePicked: { color: colors.board },
  chipLocked: { backgroundColor: colors.surface, borderColor: colors.surface },
  nameLocked: { color: colors.muted },
});
