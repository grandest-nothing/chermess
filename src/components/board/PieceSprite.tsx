import { useEffect } from 'react';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { AnimatedPiece, type PieceState } from '@/components/pieces/AnimatedPiece';
import type { PieceInst } from '@/lib/useChessGame';

type Props = {
  piece: PieceInst;
  x: number;
  y: number;
  size: number;
  state: PieceState;
  onExploded?: (id: string) => void;
};

export function PieceSprite({ piece, x, y, size, state, onExploded }: Props) {
  const px = useSharedValue(x);
  const py = useSharedValue(y);

  useEffect(() => {
    px.value = withSpring(x, { damping: 16, stiffness: 200 });
    py.value = withSpring(y, { damping: 16, stiffness: 200 });
  }, [x, y]);

  const moveStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: px.value }, { translateY: py.value }],
  }));

  const zIndex = state === 'lift' ? 30 : state === 'captured' ? 5 : state === 'landed' ? 20 : 10;

  return (
    <Animated.View
      pointerEvents="none"
      style={[{ position: 'absolute', left: 0, top: 0, width: size, height: size, zIndex }, moveStyle]}
    >
      <AnimatedPiece
        type={piece.type}
        color={piece.color}
        size={size}
        state={state}
        onExploded={onExploded ? () => onExploded(piece.id) : undefined}
      />
    </Animated.View>
  );
}
