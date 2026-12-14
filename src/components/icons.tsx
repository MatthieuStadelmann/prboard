// Line icons from the canvas: 24 px grid, one colour, round caps (brand.md). The stroke
// is `currentColor`: React Native has no inherited text colour, so `color` sets it.
import Svg, { Path } from 'react-native-svg';
import { colors } from '@/theme';

type IconProps = { size?: number; color?: string; strokeWidth?: number; testID?: string };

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

export const ExclamationCircleIcon = (props: IconProps) => (
  <Icon
    strokeWidth={2}
    {...props}
    paths={['M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18z', 'M12 7.5v5.5', 'M12 16.5v.01']}
  />
);
