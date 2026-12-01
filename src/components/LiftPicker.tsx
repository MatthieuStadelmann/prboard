import { Pressable, StyleSheet, Text } from 'react-native';
import { CheckIcon } from '@/components/icons';
import { colors, fonts, layout } from '@/theme';

/** A lift to tick or untick: an outlined pill, filled ink with a check when picked. */
export const LiftChip = ({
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
    style={[styles.chip, isPicked && styles.chipPicked]}
  >
    {isPicked && <CheckIcon size={16} color={colors.paper} />}
    <Text style={[styles.name, isPicked && styles.namePicked]}>{name}</Text>
  </Pressable>
);

const styles = StyleSheet.create({
  chip: {
    height: layout.tapTarget,
    paddingHorizontal: 16,
    borderRadius: layout.tapTarget / 2,
    borderWidth: 1.5,
    borderColor: colors.line,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  chipPicked: { backgroundColor: colors.ink, borderColor: colors.ink },
  name: { fontFamily: fonts.semibold, fontSize: 15, color: colors.ink },
  namePicked: { color: colors.paper },
});
