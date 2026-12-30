import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Card } from '@/components/Card';
import { PauseIcon, PlayIcon } from '@/components/icons';
import { LiftFigure } from '@/components/LiftFigure';
import type { LiftKey } from '@/domain/lifts';
import { MOVEMENTS } from '@/domain/movements';
import { useScaledIconSize } from '@/hooks/useScaledIconSize';
import { strings } from '@/strings';
import { colors, space, textStyles } from '@/theme';
import { useMovementLoop } from './hooks/useMovementLoop';

const copy = strings.liftDetail.movement;
const FIGURE_HEIGHT = 300;

/** How the lift goes (section 7): a figure doing it on a loop, a tap to pause, one line. */
export const MovementTab = ({ liftKey, isOnScreen }: { liftKey: LiftKey; isOnScreen: boolean }) => {
  const movement = MOVEMENTS[liftKey];
  const { seconds, isPlaying, togglePlaying } = useMovementLoop(movement, isOnScreen);
  const { iconSize } = useScaledIconSize(20);
  const PlayingIcon = isPlaying ? PauseIcon : PlayIcon;
  return (
    <View style={styles.tab}>
      <Card style={styles.card}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={isPlaying ? copy.pause : copy.play}
          testID="movement-figure"
          onPress={togglePlaying}
        >
          <LiftFigure
            movement={movement}
            seconds={seconds}
            isMoving={isPlaying}
            height={FIGURE_HEIGHT}
          />
          <View style={styles.playing}>
            <PlayingIcon size={iconSize} color={colors.muted} />
          </View>
        </Pressable>
      </Card>
      <Text style={textStyles.body} testID="movement-description">
        {strings.lifts.movements[liftKey]}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  tab: { gap: space.m },
  card: { paddingVertical: space.l },
  playing: { position: 'absolute', top: 0, right: 0 },
});
