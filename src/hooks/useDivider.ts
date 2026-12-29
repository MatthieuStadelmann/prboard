import type { ViewStyle } from 'react-native';
import { borderWidths, colors } from '@/theme';
import { useBorderColors } from './useBorderColors';

/** The line between two rows of a card. */
export const useDivider = () => {
  const { toBorderColor } = useBorderColors();
  const divider: ViewStyle = {
    borderBottomWidth: borderWidths.hairline,
    borderBottomColor: toBorderColor(colors.cardRule),
  };
  return { divider };
};
