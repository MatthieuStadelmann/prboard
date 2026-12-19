import { strings } from '@/strings';
import { ChevronLeftIcon } from './icons';
import { RoundIconButton } from './RoundIconButton';

/** The round outlined back button of every pushed screen. */
export const BackButton = ({
  label = strings.common.back,
  onPress,
}: {
  label?: string;
  onPress: () => void;
}) => <RoundIconButton Icon={ChevronLeftIcon} label={label} testID="back" onPress={onPress} />;
