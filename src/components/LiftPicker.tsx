import { Pressable, StyleSheet, Text, View } from 'react-native';
import { CheckIcon } from '@/components/icons';
import { LiftKey, LIFTS } from '@/domain/lifts';
import { strings } from '@/strings';
import { colors, fonts, layout } from '@/theme';

/** A lift to tick or untick: an outlined pill, filled ink with a check when picked. */
const LiftChip = ({
  name,
  isPicked,
  onToggle,
  testID,
}: {
  name: string;
  isPicked: boolean;
  onToggle: () => void;
  testID?: string;
}) => (
  <Pressable
    accessibilityRole="checkbox"
    accessibilityState={{ checked: isPicked }}
    testID={testID}
    onPress={onToggle}
    style={({ pressed }) => [styles.chip, isPicked && styles.chipPicked, pressed && styles.pressed]}
  >
    {isPicked && <CheckIcon size={16} color={colors.board} />}
    <Text style={[styles.name, isPicked && styles.namePicked]}>{name}</Text>
  </Pressable>
);

/** The six lifts as chips, for Pick lifts (onboarding) and Edit lifts. */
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
        onToggle={() => onToggle(key)}
        testID={`lift-chip-${key}`}
      />
    ))}
  </View>
);

const styles = StyleSheet.create({
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  chip: {
    minHeight: layout.tapTarget,
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: layout.tapTarget / 2,
    borderWidth: 1.5,
    borderColor: colors.line,
    backgroundColor: colors.board,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  chipPicked: { backgroundColor: colors.ink, borderColor: colors.ink },
  pressed: { opacity: 0.7 },
  name: { fontFamily: fonts.semibold, fontSize: 15, color: colors.ink },
  namePicked: { color: colors.board },
});
