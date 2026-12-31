// Line icons from the canvas: 24 px grid, one colour, round caps (brand.md). The stroke
// is `currentColor`: React Native has no inherited text colour, so `color` sets it.
import type { ColorValue } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { colors } from '@/theme';

type IconProps = { size?: number; color?: ColorValue; strokeWidth?: number; testID?: string };

const Icon = ({
  size = 24,
  color = colors.ink,
  strokeWidth = 1.75,
  testID,
  paths,
}: IconProps & { paths: string[] }) => (
  <Svg
    testID={testID}
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    color={color}
    stroke="currentColor"
    strokeWidth={strokeWidth}
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    {paths.map((d) => (
      <Path key={d} d={d} />
    ))}
  </Svg>
);

export const ChevronLeftIcon = (props: IconProps) => <Icon {...props} paths={['M15 5l-7 7 7 7']} />;

export const ChevronRightIcon = (props: IconProps) => <Icon {...props} paths={['M9 5l7 7-7 7']} />;

export const ChevronDownIcon = (props: IconProps) => <Icon {...props} paths={['M6 9l6 6 6-6']} />;

export const CheckIcon = (props: IconProps) => (
  <Icon strokeWidth={2.25} {...props} paths={['M5 12.5l4.5 4.5L19 7.5']} />
);

export const CloseIcon = (props: IconProps) => (
  <Icon strokeWidth={2} {...props} paths={['M6 6l12 12', 'M18 6L6 18']} />
);

export const PlusIcon = (props: IconProps) => (
  <Icon strokeWidth={2} {...props} paths={['M12 5v14', 'M5 12h14']} />
);

/** Add lift: a lift to put back on the list. */
export const PlusCircleIcon = (props: IconProps) => (
  <Icon
    strokeWidth={2}
    {...props}
    paths={['M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18z', 'M8 12h8', 'M12 8v8']}
  />
);

/** Hide from list: the eye struck through. */
export const EyeOffIcon = (props: IconProps) => (
  <Icon
    strokeWidth={2}
    {...props}
    paths={[
      'M3 3l18 18',
      'M10.6 5.1A10 10 0 0 1 12 5c6 0 9.5 7 9.5 7a17 17 0 0 1-3 3.8M6.6 6.6C4 8.3 2.5 12 2.5 12S6 19 12 19c1.8 0 3.4-.6 4.7-1.4',
      'M9.9 9.9a3 3 0 0 0 4.2 4.2',
    ]}
  />
);

/** The lift settings, top right of Lift detail, and the app settings, top right of the Lifts list. */
export const MoreIcon = (props: IconProps) => (
  <Icon strokeWidth={3} {...props} paths={['M5 12h.01', 'M12 12h.01', 'M19 12h.01']} />
);

export const MinusIcon = (props: IconProps) => (
  <Icon strokeWidth={2} {...props} paths={['M5 12h14']} />
);

export const TrashIcon = (props: IconProps) => (
  <Icon
    strokeWidth={2}
    {...props}
    paths={[
      'M4 7h16',
      'M10 11v6',
      'M14 11v6',
      'M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12',
      'M9 7V4h6v3',
    ]}
  />
);

export const InfoCircleIcon = (props: IconProps) => (
  <Icon {...props} paths={['M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18z', 'M12 11v5.5', 'M12 7.5v.01']} />
);

export const ExclamationCircleIcon = (props: IconProps) => (
  <Icon
    strokeWidth={2}
    {...props}
    paths={['M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18z', 'M12 7.5v5.5', 'M12 16.5v.01']}
  />
);

export const PlayIcon = (props: IconProps) => (
  <Icon strokeWidth={2} {...props} paths={['M8 5l11 7-11 7z']} />
);

export const PauseIcon = (props: IconProps) => (
  <Icon strokeWidth={2} {...props} paths={['M9 5v14', 'M15 5v14']} />
);
