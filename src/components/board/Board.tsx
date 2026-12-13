import { useState } from 'react';
import { Pressable, StyleSheet, Text, View, type LayoutChangeEvent } from 'react-native';
import type { Square } from 'chess.js';
import { colors } from '@/theme/colors';
import type { PieceState } from '@/components/pieces/AnimatedPiece';
import type { ChessGame, PromotionPiece } from '@/lib/useChessGame';
import { PieceSprite } from './PieceSprite';

const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
const PROMO: PromotionPiece[] = ['q', 'r', 'b', 'n'];

export type Pick = { square: string; ok: boolean };

type Props = {
  game: ChessGame;
  orientation?: 'w' | 'b';
  // Squares a lesson points at (soft amber ring).
  marks?: string[];
  // Squares the person tapped in a "tap" exercise, green when right, red when wrong.
  picks?: Pick[];
  // Squares shown by a hint (pulsing is left to the screen; here it's a violet fill).
  hints?: string[];
  // When set, taps go here instead of moving pieces.
  onSquarePress?: (square: string) => void;
  showCoords?: boolean;
};

export function Board({ game, orientation = 'w', marks, picks, hints, onSquarePress, showCoords = true }: Props) {
  const [width, setWidth] = useState(0);
  const sq = width / 8;
  const white = orientation === 'w';
  const targetMap = new Map(game.targets.map((m) => [m.to, m]));

  const onLayout = (e: LayoutChangeEvent) => setWidth(e.nativeEvent.layout.width);

  const toXY = (s: Square) => {
    const f = FILES.indexOf(s[0]);
    const r = Number(s[1]) - 1;
    return { x: (white ? f : 7 - f) * sq, y: (white ? 7 - r : r) * sq };
  };

  const stateFor = (id: string, square: Square, type: string, color: string): PieceState => {
    if (game.selected === square) return 'lift';
    if (game.landedId === id) return 'landed';
    if (game.checkSquare === square && type === 'K' && color === game.turn) return 'check';
    return 'idle';
  };

  return (
    <View style={styles.wrap} onLayout={onLayout}>
      <View style={styles.squares}>
        {Array.from({ length: 64 }, (_, i) => {
          const row = Math.floor(i / 8);
          const col = i % 8;
          const f = white ? col : 7 - col;
          const r = white ? 7 - row : row;
          const name = `${FILES[f]}${r + 1}` as Square;
          const dark = (f + r) % 2 === 0;
          const target = targetMap.get(name);
          const isCapture = !!target && (target.flags.includes('c') || target.flags.includes('e'));
          const isLast = game.lastMove && (game.lastMove.from === name || game.lastMove.to === name);
          return (
            <Pressable
              key={name}
              onPress={() => (onSquarePress ? onSquarePress(name) : game.pressSquare(name))}
              accessibilityRole="button"
              accessibilityLabel={`square ${name}`}
              style={{
                position: 'absolute',
                left: col * sq,
                top: row * sq,
                width: sq,
                height: sq,
                backgroundColor: dark ? colors.boardDark : colors.boardLight,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              {isLast ? <View style={[styles.fill, { backgroundColor: 'rgba(255,190,60,0.22)' }]} /> : null}
              {marks?.includes(name) ? <View style={[styles.fill, { borderWidth: sq * 0.06, borderColor: 'rgba(255,190,60,0.9)' }]} /> : null}
              {hints?.includes(name) ? <View style={[styles.fill, { backgroundColor: 'rgba(124,77,255,0.45)' }]} /> : null}
              {picks?.some((p) => p.square === name) ? (
                <View
                  style={[
                    styles.fill,
                    { backgroundColor: picks.find((p) => p.square === name)!.ok ? 'rgba(110,214,120,0.55)' : 'rgba(240,90,110,0.55)' },
                  ]}
                />
              ) : null}
              {game.selected === name ? <View style={[styles.fill, { backgroundColor: 'rgba(62,224,208,0.30)' }]} /> : null}
              {game.checkSquare === name ? <View style={[styles.fill, { backgroundColor: 'rgba(240,90,110,0.50)' }]} /> : null}
              {target && !isCapture ? (
                <View style={{ width: sq * 0.28, height: sq * 0.28, borderRadius: sq, backgroundColor: 'rgba(62,224,208,0.85)' }} />
              ) : null}
              {target && isCapture ? (
                <View style={{ width: sq * 0.86, height: sq * 0.86, borderRadius: sq, borderWidth: sq * 0.07, borderColor: 'rgba(62,224,208,0.85)' }} />
              ) : null}
              {showCoords && col === 0 ? (
                <Text style={[styles.coord, { top: 2, left: 3, fontSize: sq * 0.16 }]}>{r + 1}</Text>
              ) : null}
              {showCoords && row === 7 ? (
                <Text style={[styles.coord, { bottom: 1, right: 3, fontSize: sq * 0.16 }]}>{FILES[f]}</Text>
              ) : null}
            </Pressable>
          );
        })}
      </View>
      {width > 0 ? (
        <View style={styles.fill} pointerEvents="box-none">
          {game.dying.map((p) => {
            const { x, y } = toXY(p.square);
            return <PieceSprite key={p.id} piece={p} x={x} y={y} size={sq} state="captured" onExploded={game.onExploded} />;
          })}
          {game.pieces.map((p) => {
            const { x, y } = toXY(p.square);
            return <PieceSprite key={p.id} piece={p} x={x} y={y} size={sq} state={stateFor(p.id, p.square, p.type, p.color)} />;
          })}
        </View>
      ) : null}
      {width > 0 && game.promoting ? (
        <View style={styles.promoWrap}>
          <Text style={styles.promoTitle}>PROMOTE TO</Text>
          <View style={styles.promo}>
            {PROMO.map((p) => (
              <Pressable
                key={p}
                onPress={() => game.choosePromotion(p)}
                accessibilityRole="button"
                accessibilityLabel={`promote to ${p}`}
                style={{ width: sq * 1.3, height: sq * 1.3 }}
              >
                <PieceSprite
                  piece={{ id: `promo-${p}`, type: p.toUpperCase() as 'Q' | 'R' | 'B' | 'N', color: game.promoting!.color, square: 'a1' }}
                  x={sq * 0.15}
                  y={sq * 0.15}
                  size={sq}
                  state="idle"
                />
              </Pressable>
            ))}
          </View>
          <Pressable onPress={game.cancelPromotion} style={styles.promoCancel}>
            <Text style={styles.promoCancelText}>CANCEL</Text>
          </Pressable>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { width: '100%', aspectRatio: 1 },
  squares: { ...StyleSheet.absoluteFill, borderRadius: 16, overflow: 'hidden' },
  fill: { ...StyleSheet.absoluteFill },
  coord: { position: 'absolute', color: colors.muted, opacity: 0.8, fontWeight: '700' },
  promoWrap: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(15,8,35,0.82)',
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  promoTitle: { color: colors.parchment, fontSize: 14, letterSpacing: 1 },
  promo: { flexDirection: 'row', backgroundColor: colors.surface, borderRadius: 18, padding: 6 },
  promoCancel: { paddingVertical: 8, paddingHorizontal: 16 },
  promoCancelText: { color: colors.muted, fontSize: 12, letterSpacing: 0.8 },
});
