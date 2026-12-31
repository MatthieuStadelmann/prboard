import { Pressable, StyleSheet, View } from 'react-native';
import type { SharedValue } from 'react-native-reanimated';
import { Card } from '@/components/Card';
import { PauseIcon, PlayIcon } from '@/components/icons';
import { LiftFigure } from '@/components/LiftFigure';
import type { Movement } from '@/domain/movements';
import { useScaledIconSize } from '@/hooks/useScaledIconSize';
import { strings } from '@/strings';
import { colors, space } from '@/theme';

const copy = strings.liftDetail.movement;
const FIGURE_HEIGHT = 300;

/**
 * The figure on its card, a tap to pause (section 7). Props in, callbacks out: the app's
 * tab and the website both render it.
 */
export const MovementView = ({
  movement,
  seconds,
  isPlaying,
  isRunning,
  onTogglePlaying,
}: {
  movement: Movement;
  seconds: SharedValue<number>;
  isPlaying: boolean;
  /** Playing, and not under another screen. */
  isRunning: boolean;
  onTogglePlaying: () => void;
}) => {
  const { iconSize } = useScaledIconSize(20);
  const PlayingIcon = isPlaying ? PauseIcon : PlayIcon;
  return (
    <Card style={styles.card}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={isPlaying ? copy.pause : copy.play}
        testID="movement-figure"
        onPress={onTogglePlaying}
      >
        <LiftFigure
          movement={movement}
          seconds={seconds}
          isMoving={isRunning}
          height={FIGURE_HEIGHT}
        />
        <View style={styles.playing}>
          <PlayingIcon size={iconSize} color={colors.muted} />
        </View>
      </Pressable>
    </Card>
  );
};

const styles = StyleSheet.create({
  card: { paddingVertical: space.l },
  playing: { position: 'absolute', top: 0, right: 0 },
});
