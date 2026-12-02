import { useWindowDimensions } from 'react-native';

/** Icons grow with the text size (HIG), but no more than 1.5× so they fit their 44 px button. */
const MAX_ICON_SCALE = 1.5;

/** An icon size that follows the user's text size: 18 at default, up to 27. */
export const useScaledIconSize = (baseSize: number) => {
  const { fontScale } = useWindowDimensions();
  return { iconSize: Math.round(baseSize * Math.min(Math.max(fontScale, 1), MAX_ICON_SCALE)) };
};
