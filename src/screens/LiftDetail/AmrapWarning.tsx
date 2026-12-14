import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Card } from '@/components/Card';
import { CloseIcon } from '@/components/icons';
import type { Equipment } from '@/domain/lifts';
import { formatSet } from '@/format';
import { useScaledIconSize } from '@/hooks/useScaledIconSize';
import type { AmrapWarning as Warning } from '@/services/amrapService';
import { strings } from '@/strings';
import { colors, layout, space, textStyles } from '@/theme';

const copy = strings.liftDetail;

/**
 * Under the 1RM: "Your AMRAP 120 × 8 says your 1RM may be too low.", Change (the Set
 * 1RM sheet, filled with the AMRAP) and × (section 5). A warning, not an offer.
 */
export const AmrapWarning = ({
  warning,
  equipment,
  onChange,
  onDismiss,
}: {
  warning: Warning;
  equipment: Equipment;
  onChange: () => void;
  onDismiss: () => void;
}) => {
  const { iconSize } = useScaledIconSize(16);
  return (
    <Card style={styles.card} testID="amrap-warning">
      <View style={styles.row}>
        <View style={styles.message}>
          <Text style={styles.text}>
            {copy.amrapWarning.text(formatSet(warning.set, equipment))}
          </Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={copy.changeOneRepMax}
            testID="amrap-warning-change"
            hitSlop={layout.linkHitSlop}
            onPress={onChange}
            style={styles.changeButton}
          >
            <Text style={textStyles.link}>{copy.change}</Text>
          </Pressable>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={copy.amrapWarning.dismiss}
          testID="amrap-warning-dismiss"
          onPress={onDismiss}
          style={styles.dismiss}
        >
          <CloseIcon size={iconSize} color={colors.muted} />
        </Pressable>
      </View>
    </Card>
  );
};

const styles = StyleSheet.create({
  // Canvas "PR Board — AMRAP", LiftWarning; the corner is Card's 24 like the cards around it.
  card: { paddingVertical: space.xs, paddingLeft: space.l, paddingRight: space.xs },
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: space.xs },
  message: { flex: 1, gap: space.s, paddingTop: space.m, paddingBottom: space.m },
  text: { ...textStyles.bodySmall, color: colors.ink },
  changeButton: { alignSelf: 'flex-start' },
  dismiss: {
    width: layout.tapTarget,
    height: layout.tapTarget,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
