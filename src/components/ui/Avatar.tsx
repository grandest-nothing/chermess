import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Defs, Ellipse, Line, LinearGradient, Path, Rect, Stop } from 'react-native-svg';
import { Herm } from '@/components/art/Herm';

export type AvatarKind = 'herm' | 'pawn' | 'knight' | 'bishop' | 'rook' | 'queen' | 'king';
export const AVATAR_KINDS: AvatarKind[] = ['herm', 'pawn', 'knight', 'bishop', 'rook', 'queen', 'king'];

const OUT = '#20184D';
const FILL = 'url(#avg)';
const S = { stroke: OUT, strokeWidth: 2.2, strokeLinejoin: 'round' } as const;

function Piece({ kind }: { kind: Exclude<AvatarKind, 'herm'> }) {
  return (
    <Svg width="100%" height="100%" viewBox="0 0 100 100">
      <Defs>
        <LinearGradient id="avg" x1="0" y1="0" x2="1" y2="0.35">
          <Stop offset="0" stopColor="#D4CBFA" />
          <Stop offset="0.45" stopColor="#8075C1" />
          <Stop offset="1" stopColor="#463C93" />
        </LinearGradient>
      </Defs>
      <Ellipse cx={50} cy={91} rx={31} ry={4.5} fill="#0B0620" opacity={0.45} />
      {kind === 'pawn' ? (
        <>
          <Path d="M38 80 Q43 58 44 48 H56 Q57 58 62 80 Z" fill={FILL} {...S} />
          <Ellipse cx={50} cy={48} rx={15} ry={5} fill={FILL} {...S} />
          <Circle cx={50} cy={32} r={14} fill={FILL} {...S} />
          <Ellipse cx={44} cy={27} rx={3.5} ry={5.5} fill="#FFFFFF" opacity={0.35} />
        </>
      ) : null}
      {kind === 'rook' ? (
        <>
          <Path d="M33 80 L37 44 H63 L67 80 Z" fill={FILL} {...S} />
          <Rect x={29} y={28} width={42} height={18} rx={3} fill={FILL} {...S} />
          <Rect x={29} y={15} width={11} height={15} rx={2} fill={FILL} {...S} />
          <Rect x={44.5} y={15} width={11} height={15} rx={2} fill={FILL} {...S} />
          <Rect x={60} y={15} width={11} height={15} rx={2} fill={FILL} {...S} />
          <Rect x={37} y={50} width={4} height={22} rx={2} fill="#FFFFFF" opacity={0.3} />
        </>
      ) : null}
      {kind === 'bishop' ? (
        <>
          <Path d="M37 80 Q42 62 43 52 H57 Q58 62 63 80 Z" fill={FILL} {...S} />
          <Ellipse cx={50} cy={36} rx={14} ry={21} fill={FILL} {...S} />
          <Circle cx={50} cy={12} r={5} fill={FILL} {...S} />
          <Line x1={44} y1={36} x2={56} y2={22} stroke={OUT} strokeWidth={3} strokeLinecap="round" />
          <Ellipse cx={43} cy={34} rx={3} ry={9} fill="#FFFFFF" opacity={0.3} />
        </>
      ) : null}
      {kind === 'knight' ? (
        <>
          <Path d="M30 80 L34 56 C31 38 42 22 62 17 L58 27 L72 33 C77 43 67 50 58 50 L54 57 C58 67 66 71 68 80 Z" fill={FILL} {...S} />
          <Path d="M41 56 C38 42 46 31 56 25" stroke="#FFFFFF" strokeWidth={3} strokeLinecap="round" fill="none" opacity={0.35} />
          <Circle cx={59} cy={32} r={2.8} fill={OUT} />
        </>
      ) : null}
      {kind === 'queen' ? (
        <>
          <Path d="M36 80 L40 46 H60 L64 80 Z" fill={FILL} {...S} />
          <Path d="M31 48 L27 24 L40 36 L50 16 L60 36 L73 24 L69 48 Z" fill={FILL} {...S} />
          <Circle cx={27} cy={21} r={4} fill={FILL} {...S} />
          <Circle cx={50} cy={13} r={4} fill={FILL} {...S} />
          <Circle cx={73} cy={21} r={4} fill={FILL} {...S} />
          <Rect x={41} y={52} width={4} height={20} rx={2} fill="#FFFFFF" opacity={0.3} />
        </>
      ) : null}
      {kind === 'king' ? (
        <>
          <Path d="M36 80 L40 48 H60 L64 80 Z" fill={FILL} {...S} />
          <Rect x={34} y={32} width={32} height={17} rx={7} fill={FILL} {...S} />
          <Rect x={47} y={7} width={6} height={25} rx={2.5} fill={FILL} {...S} />
          <Rect x={40} y={14} width={20} height={6} rx={2.5} fill={FILL} {...S} />
          <Rect x={41} y={53} width={4} height={20} rx={2} fill="#FFFFFF" opacity={0.3} />
        </>
      ) : null}
      <Path d="M22 91 Q22 80 32 78 H68 Q78 80 78 91 Z" fill={FILL} {...S} />
    </Svg>
  );
}

export const avatarKind = (i: number): AvatarKind => AVATAR_KINDS[((i % AVATAR_KINDS.length) + AVATAR_KINDS.length) % AVATAR_KINDS.length];

// The player's picture: Herm's head or a chess piece, on a rounded tile.
export function Avatar({ index, size = 56 }: { index: number; size?: number }) {
  const kind = avatarKind(index);
  return (
    <View style={[s.tile, { width: size, height: size, borderRadius: size * 0.28 }]}>
      {kind === 'herm' ? (
        <Svg width="100%" height="100%" viewBox="10 6 100 100">
          <Herm face="happy" />
        </Svg>
      ) : (
        <View style={{ width: '88%', height: '88%' }}>
          <Piece kind={kind} />
        </View>
      )}
    </View>
  );
}

const s = StyleSheet.create({
  tile: { backgroundColor: '#2F2659', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
});
