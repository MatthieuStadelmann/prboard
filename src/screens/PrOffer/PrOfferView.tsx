import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { LoadedBar } from '@/components/LoadedBar';
import { PrimaryButton } from '@/components/PrimaryButton';
import { isBodyweightOnly, type Equipment } from '@/domain/lifts';
import type { BarKg } from '@/domain/plates';
import { formatLoad, formatLoadUnit } from '@/format';
import { colors, layout, MAX_DISPLAY_FONT_SCALE, space, textStyles } from '@/theme';
import { hasRoomForLoadedBar } from './utils/prSheetLayout';

/**
 * The PR sheet as drawn: the new 1RM, what it says about it, the 1RM on
 * the bar and the button that saves it. Props in, callbacks out: the app's screen and the
 * website both render it.
 */
export const PrOfferView = ({
  kg,
  eyebrow,
  body,
  cta,
  equipment,
  barKg,
  isSaving,
  onAccept,
}: {
  /** The 1RM on offer. */
  kg: number;
  /** "New PR", "First 1RM"… */
  eyebrow: string;
  /** "Your 1RM was 140 kg.", or `''` for no sentence. */
  body: string;
  cta: string;
  equipment: Equipment;
  /** The bar the new 1RM is drawn on; `null` for pull-ups. */
  barKg: BarKg | null;
  isSaving: boolean;
  onAccept: () => void;
}) => {
  const { fontScale } = useWindowDimensions();
  const hasLoadedBar = hasRoomForLoadedBar(fontScale);

  return (
    <View style={styles.sheet} testID="pr-offer">
      <View style={styles.content}>
        <Text style={[textStyles.label, styles.eyebrow]} accessibilityRole="header">
          {eyebrow}
        </Text>
        <View style={styles.load}>
          <Text
            style={[styles.kg, isBodyweightOnly(kg, equipment) && styles.bodyweight]}
            maxFontSizeMultiplier={MAX_DISPLAY_FONT_SCALE}
            adjustsFontSizeToFit
            numberOfLines={1}
            testID="pr-offer-kg"
          >
            {formatLoad(kg, equipment)}
          </Text>
          <Text style={styles.unit} maxFontSizeMultiplier={MAX_DISPLAY_FONT_SCALE}>
            {formatLoadUnit(kg, equipment)}
          </Text>
        </View>
        {body !== '' && <Text style={textStyles.body}>{body}</Text>}
        {hasLoadedBar && barKg !== null && (
          <View style={styles.loadedBar}>
            <LoadedBar totalKg={kg} barKg={barKg} />
          </View>
        )}
        <View style={styles.action}>
          <PrimaryButton
            label={cta}
            disabled={isSaving}
            testID="pr-offer-accept"
            onPress={onAccept}
          />
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  sheet: { paddingTop: space.xxl, backgroundColor: colors.paper },
  content: {
    gap: space.s,
    paddingTop: space.s,
    paddingBottom: space.xxxl,
    paddingHorizontal: layout.screenPadding,
  },
  eyebrow: { color: colors.pr },
  load: { flexDirection: 'row', alignItems: 'baseline', gap: space.xs },
  kg: { ...textStyles.prNumber, flexShrink: 1 },
  // The word "Bodyweight" (+0) at the lift detail's big-number size: at 88 it fills the sheet.
  bodyweight: {
    fontSize: textStyles.bigNumber.fontSize,
    letterSpacing: textStyles.bigNumber.letterSpacing,
  },
  unit: textStyles.prNumberUnit,
  loadedBar: { paddingTop: space.m },
  action: { paddingTop: space.l },
});
