import { Path } from 'react-native-svg';
import type { Station } from '@/domain/movements';
import { colors } from '@/theme';

const POST_WIDTH = 0.045;

const Line = ({ d, width = POST_WIDTH }: { d: string; width?: number }) => (
  <Path
    d={d}
    fill="none"
    stroke={colors.inactive}
    strokeWidth={width}
    strokeLinecap="round"
    strokeLinejoin="round"
  />
);

const Rack = () => (
  <>
    <Line d="M.62 -.02V-1.56" />
    <Line d="M.5 -.02H.7" />
    <Line d="M.62 -1.34H.53V-1.4" width={0.03} />
  </>
);

const Bench = () => (
  <>
    <Line d="M-.62 -.02V-1.18" />
    <Line d="M-.7 -.02H-.54" />
    <Line d="M-.62 -.96H-.53V-1.02" width={0.03} />
    <Line d="M-.6 -.4H.2" width={0.07} />
    <Line d="M-.45 -.4V-.02M.1 -.4V-.02" />
  </>
);

const PullUpBar = () => <Line d="M.62 -.02V-2.02H.03" />;

/** What the bar comes from, behind the lifter: grey, it doesn't move. */
export const StationDrawing = ({ station }: { station: Station }) => {
  if (station === 'rack') return <Rack />;
  if (station === 'bench') return <Bench />;
  return <PullUpBar />;
};
