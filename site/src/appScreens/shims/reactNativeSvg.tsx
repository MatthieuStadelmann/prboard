import type { ReactNode } from 'react';

// react-native-svg on the website: the icons are plain <svg> and <path>, so the DOM's own
// elements draw them. `color` feeds `currentColor`, as in the app.
type SvgProps = {
  width?: number;
  height?: number;
  viewBox?: string;
  fill?: string;
  color?: string;
  stroke?: string;
  strokeWidth?: number;
  strokeLinecap?: 'round' | 'butt' | 'square';
  strokeLinejoin?: 'round' | 'miter' | 'bevel';
  testID?: string;
  children?: ReactNode;
};

const Svg = ({ color, testID, children, ...props }: SvgProps) => (
  <svg {...props} style={{ color }} data-testid={testID} aria-hidden="true">
    {children}
  </svg>
);

export const Path = ({ d }: { d: string }) => <path d={d} />;

export default Svg;
