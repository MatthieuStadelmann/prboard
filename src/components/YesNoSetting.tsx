import { StyleSheet, Text, View } from 'react-native';
import { InfoCircleIcon } from '@/components/icons';
import { SegmentedToggle } from '@/components/SegmentedToggle';
import { SettingRow } from '@/components/SettingRow';
import { useScaledIconSize } from '@/hooks/useScaledIconSize';
import { strings } from '@/strings';
import { colors, radius, space, textStyles } from '@/theme';

/**
 * "Show on home screen" in the lift settings sheet and "Olympic lifts" in the app's: both
 * only hide, so No says what happens to the data.
 */
export const YesNoSetting = ({
  label,
  isOn,
  onPick,
  noteWhenOff,
  testID,
}: {
  label: string;
  isOn: boolean;
  onPick: (isOn: boolean) => void;
  noteWhenOff: string;
  /** `${testID}-yes`, `${testID}-no` and `${testID}-note`. */
  testID: string;
}) => {
  const { iconSize } = useScaledIconSize(18);
  return (
    <View style={styles.setting}>
      <SettingRow label={label}>
        <SegmentedToggle
          options={[
            { value: true, label: strings.common.yes, testID: `${testID}-yes` },
            { value: false, label: strings.common.no, testID: `${testID}-no` },
          ]}
          value={isOn}
          onPick={onPick}
          accessibilityLabel={label}
        />
      </SettingRow>
      {!isOn && (
        <View style={styles.note}>
          <InfoCircleIcon size={iconSize} color={colors.muted} />
          <Text style={styles.noteText} testID={`${testID}-note`}>
            {noteWhenOff}
          </Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  setting: { gap: space.m },
  note: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.s,
    padding: space.m,
    borderRadius: radius.field,
    backgroundColor: colors.control,
  },
  noteText: { ...textStyles.footnote, flexShrink: 1 },
});
