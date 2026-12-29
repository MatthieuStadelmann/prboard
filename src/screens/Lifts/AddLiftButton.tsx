import { StyleSheet, Text } from 'react-native';
import { PlusIcon } from '@/components/icons';
import { useScaledIconSize } from '@/hooks/useScaledIconSize';
import { strings } from '@/strings';
import { colors, space, textStyles } from '@/theme';
import { LiftsListCard } from './LiftsListCard';

/**
 * Canvas "PR Board — Edit lifts at scale", artboard B1: "+ Add lift" after the lifts, a
 * card like theirs. Shown only while a lift of the tab is hidden (section 7).
 */
export const AddLiftButton = ({ onPress }: { onPress: () => void }) => {
  const { iconSize } = useScaledIconSize(24);
  return (
    <LiftsListCard
      accessibilityRole="button"
      accessibilityHint={strings.lifts.list.addLiftHint}
      testID="add-lift"
      onPress={onPress}
      style={styles.content}
    >
      <PlusIcon size={iconSize} color={colors.ink} />
      <Text style={textStyles.strong}>{strings.lifts.list.addLift}</Text>
    </LiftsListCard>
  );
};

const styles = StyleSheet.create({
  content: { gap: space.s },
});
