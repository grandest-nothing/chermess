import { useEffect } from 'react';
import { View } from 'react-native';
import Animated, {
  Easing,
  cancelAnimation,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import { PieceSvg } from './PieceSvg';
import { PALETTES, type PieceColor, type PieceType } from '@/assets/pieces/pieceData';
import { colors } from '@/theme/colors';

export type PieceState = 'idle' | 'lift' | 'landed' | 'check' | 'captured';

type Props = {
  type: PieceType;
  color: PieceColor;
  size: number;
  state?: PieceState;
  onExploded?: () => void;
};

const SHARDS = Array.from({ length: 12 }, (_, i) => ({
  angle: (i / 12) * Math.PI * 2 + (i % 2) * 0.2,
  dist: 0.55 + (i % 3) * 0.18,
  size: 0.09 + (i % 2) * 0.05,
}));

function Shard({ progress, angle, dist, size, color }: { progress: SharedValue<number>; angle: number; dist: number; size: number; color: string }) {
  const style = useAnimatedStyle(() => ({
    position: 'absolute',
    left: '50%',
    top: '50%',
    width: size,
    height: size,
    marginLeft: -size / 2,
    marginTop: -size / 2,
    borderRadius: size / 4,
    backgroundColor: color,
    opacity: progress.value <= 0 ? 0 : 1 - progress.value,
    transform: [
      { translateX: Math.cos(angle) * dist * progress.value },
      { translateY: Math.sin(angle) * dist * progress.value },
      { rotate: `${progress.value * 360}deg` },
      { scale: 1 - progress.value * 0.5 },
    ],
  }));
  return <Animated.View style={style} />;
}

export function AnimatedPiece({ type, color, size, state = 'idle', onExploded }: Props) {
  const reduce = useReducedMotion();
  const sx = useSharedValue(1);
  const sy = useSharedValue(1);
  const tx = useSharedValue(0);
  const ty = useSharedValue(0);
  const rot = useSharedValue(0);
  const op = useSharedValue(1);
  const boom = useSharedValue(0);
  const pal = PALETTES[color];

  useEffect(() => {
    [sx, sy, tx, ty, rot, op, boom].forEach((v) => cancelAnimation(v));
    sx.value = 1;
    sy.value = 1;
    tx.value = 0;
    ty.value = 0;
    rot.value = 0;
    op.value = 1;
    boom.value = 0;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const out = Easing.out(Easing.quad);
    const shake = (amp: number, reps: number) =>
      withRepeat(
        withSequence(
          withTiming(-amp, { duration: 30 }),
          withTiming(amp, { duration: 60 }),
          withTiming(0, { duration: 30 }),
        ),
        reps,
      );

    if (state === 'captured') {
      if (reduce) {
        op.value = withTiming(0, { duration: 150 });
      } else {
        tx.value = shake(size * 0.04, 4);
        rot.value = shake(2.5, 4);
        sx.value = withDelay(480, withTiming(1.4, { duration: 200 }));
        sy.value = withDelay(480, withTiming(1.4, { duration: 200 }));
        op.value = withDelay(480, withTiming(0, { duration: 200 }));
        boom.value = withDelay(480, withTiming(1, { duration: 500, easing: out }));
      }
      timer = setTimeout(() => onExploded?.(), reduce ? 200 : 1000);
    } else if (reduce) {
      if (state === 'lift') ty.value = -size * 0.05;
    } else if (state === 'idle') {
      sy.value = withRepeat(withTiming(1.02, { duration: 1800, easing: Easing.inOut(Easing.sin) }), -1, true);
    } else if (state === 'lift') {
      ty.value = withTiming(-size * 0.08, { duration: 90, easing: out });
      sx.value = withTiming(1.06, { duration: 90, easing: out });
      sy.value = withTiming(1.06, { duration: 90, easing: out });
    } else if (state === 'landed') {
      ty.value = withSequence(
        withTiming(size * 0.025, { duration: 50, easing: out }),
        withTiming(0, { duration: 90, easing: out }),
      );
      sy.value = withSequence(withTiming(0.95, { duration: 50, easing: out }), withTiming(1, { duration: 90, easing: out }));
      sx.value = withSequence(withTiming(1.03, { duration: 50, easing: out }), withTiming(1, { duration: 90, easing: out }));
    } else if (state === 'check') {
      tx.value = shake(size * 0.03, -1);
      rot.value = shake(2, -1);
    }
    return () => {
      if (timer) clearTimeout(timer);
    };
  }, [state, size, reduce]);

  const pieceStyle = useAnimatedStyle(() => ({
    opacity: op.value,
    transform: [
      { translateX: tx.value },
      { translateY: ty.value },
      { rotate: `${rot.value}deg` },
      { scaleX: sx.value },
      { scaleY: sy.value },
    ],
  }));

  const shadowStyle = useAnimatedStyle(() => ({
    opacity: op.value * 0.45,
    transform: [{ scaleX: 1 + ty.value / (size * 0.8) }],
  }));

  const shardColors = [pal.fill, pal.edge, colors.flame, colors.amber, colors.magenta, colors.lavender];

  return (
    <View style={{ width: size, height: size }} pointerEvents="none">
      <Animated.View
        style={[
          {
            position: 'absolute',
            left: size * 0.27,
            top: size * 0.845,
            width: size * 0.46,
            height: size * 0.09,
            borderRadius: size,
            backgroundColor: '#0E0622',
          },
          shadowStyle,
        ]}
      />
      <Animated.View style={pieceStyle}>
        <PieceSvg type={type} color={color} size={size} showShadow={false} />
      </Animated.View>
      {state === 'captured' && !reduce
        ? SHARDS.map((s, i) => (
            <Shard
              key={i}
              progress={boom}
              angle={s.angle}
              dist={s.dist * size}
              size={s.size * size}
              color={shardColors[i % shardColors.length]}
            />
          ))
        : null}
    </View>
  );
}
