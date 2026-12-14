import { Pressable, StyleSheet, Text, View } from 'react-native';
import { CloseIcon } from '@/components/icons';
import type { Equipment } from '@/domain/lifts';
import { formatSet } from '@/format';
import type { AmrapWarning as Warning } from '@/services/amrapService';
import { strings } from '@/strings';
import { colors, fonts, layout, textStyles } from '@/theme';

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
}) => (
  <View style={styles.card} testID="amrap-warning">
    <View style={styles.message}>
      <Text style={styles.text}>{copy.amrapWarning.text(formatSet(warning.set, equipment))}</Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={copy.changeOneRepMax}
        testID="amrap-warning-change"
        hitSlop={10}
        onPress={onChange}
        style={styles.changeButton}
      >
        <Text style={styles.change}>{copy.change}</Text>
      </Pressable>
    </View>
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={copy.amrapWarning.dismiss}
      testID="amrap-warning-dismiss"
      onPress={onDismiss}
      style={styles.dismiss}
    >
      <CloseIcon size={16} color={colors.muted} />
    </Pressable>
  </View>
);

const styles = StyleSheet.create({
  // Canvas "PR Board — AMRAP", LiftWarning.
  card: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 4,
    padding: 4,
    paddingLeft: 16,
    borderWidth: 1.5,
    borderColor: colors.line,
    backgroundColor: colors.board,
    borderRadius: 20,
  },
  message: { flex: 1, gap: 6, paddingTop: 10, paddingBottom: 12 },
  text: { fontFamily: fonts.regular, fontSize: 15, lineHeight: 21, color: colors.ink },
  changeButton: { alignSelf: 'flex-start' },
  change: { ...textStyles.label, color: colors.ink, textDecorationLine: 'underline' },
  dismiss: {
    width: layout.tapTarget,
    height: layout.tapTarget,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
