import type { LiftKey } from '@/domain/lifts';
import { MOVEMENTS } from '@/domain/movements';
import { useMovementLoop } from './hooks/useMovementLoop';
import { MovementView } from './MovementView';

/** How the lift goes (section 7): a figure doing it on a loop, a tap to pause. */
export const MovementTab = ({ liftKey }: { liftKey: LiftKey }) => {
  const movement = MOVEMENTS[liftKey];
  const { seconds, isPlaying, isRunning, togglePlaying } = useMovementLoop(movement);
  return (
    <MovementView
      movement={movement}
      seconds={seconds}
      isPlaying={isPlaying}
      isRunning={isRunning}
      onTogglePlaying={togglePlaying}
    />
  );
};
