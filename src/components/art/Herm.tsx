import { Circle, Ellipse, G, Line, Path, Rect } from 'react-native-svg';

// Four tones of one violet hue so the artwork stays monochrome on the deep purple background.
export const T = { d: '#1F1240', m: '#2B1A57', l: '#3A2573', x: '#4C3590' } as const;

type XY = [number, number];
type At = { x?: number; y?: number; s?: number };
const at = ({ x = 0, y = 0, s = 1 }: At) => `translate(${x} ${y}) scale(${s})`;

// Herm in local coordinates: about 100 wide and 133 tall, plume starts near y = -6.
export function Herm({ lh = [22, 104], rh = [78, 104], ...p }: At & { lh?: XY; rh?: XY }) {
  return (
    <G transform={at(p)}>
      <Path d="M68 106 C82 108 90 100 88 88 C98 98 96 114 76 120 Z" fill={T.l} />
      <Rect x={30} y={116} width={18} height={10} rx={5} fill={T.l} />
      <Rect x={52} y={116} width={18} height={10} rx={5} fill={T.l} />
      <Path d="M30 98 C30 86 38 80 50 80 C62 80 70 86 70 98 L68 118 L32 118 Z" fill={T.m} />
      <Line x1={33} y1={92} x2={lh[0]} y2={lh[1]} stroke={T.m} strokeWidth={7} strokeLinecap="round" />
      <Line x1={67} y1={92} x2={rh[0]} y2={rh[1]} stroke={T.m} strokeWidth={7} strokeLinecap="round" />
      <Circle cx={lh[0]} cy={lh[1]} r={5.5} fill={T.l} />
      <Circle cx={rh[0]} cy={rh[1]} r={5.5} fill={T.l} />
      <Path d="M40 20 C34 10 44 6 41 -6 C52 0 58 8 54 14 C60 6 68 10 64 22 Z" fill={T.l} />
      <Path d="M24 30 L16 14 L34 22 Z" fill={T.m} />
      <Ellipse cx={50} cy={52} rx={33} ry={36} fill={T.m} />
      <Path d="M30 30 C24 46 24 62 28 76" stroke={T.d} strokeWidth={2.5} fill="none" strokeLinecap="round" />
      <Ellipse cx={55} cy={56} rx={21} ry={23} fill={T.l} />
      <Circle cx={58} cy={56} r={10} fill={T.d} />
      <Circle cx={61} cy={52} r={3.5} fill={T.x} />
      {[36, 43, 50, 57, 64].map((cx) => (
        <Circle key={cx} cx={cx} cy={89} r={6} fill={T.l} />
      ))}
    </G>
  );
}

export function Rook(p: At) {
  return (
    <G transform={at(p)}>
      <Rect x={0} y={52} width={40} height={8} rx={3} fill={T.l} />
      <Path d="M6 52 L9 22 H31 L34 52 Z" fill={T.m} />
      <Rect x={3} y={8} width={34} height={16} rx={2} fill={T.l} />
      <Rect x={3} y={0} width={8} height={12} rx={2} fill={T.l} />
      <Rect x={16} y={0} width={8} height={12} rx={2} fill={T.l} />
      <Rect x={29} y={0} width={8} height={12} rx={2} fill={T.l} />
      <Rect x={15} y={30} width={10} height={14} rx={5} fill={T.d} />
    </G>
  );
}

export function Bishop(p: At) {
  return (
    <G transform={at(p)}>
      <Rect x={2} y={52} width={36} height={8} rx={3} fill={T.l} />
      <Ellipse cx={20} cy={32} rx={13} ry={20} fill={T.m} />
      <Circle cx={20} cy={8} r={5} fill={T.l} />
      <Line x1={13} y1={24} x2={27} y2={14} stroke={T.d} strokeWidth={3} strokeLinecap="round" />
    </G>
  );
}

export function Knight(p: At) {
  return (
    <G transform={at(p)}>
      <Rect x={2} y={54} width={44} height={6} rx={3} fill={T.l} />
      <Path d="M6 56 L10 38 C10 22 22 10 38 8 L34 16 L46 20 C50 28 44 34 36 34 L32 38 C34 46 40 50 42 56 Z" fill={T.m} />
      <Path d="M14 40 C14 28 20 20 30 14" stroke={T.l} strokeWidth={4} fill="none" strokeLinecap="round" />
      <Circle cx={34} cy={21} r={2.5} fill={T.d} />
    </G>
  );
}

export function Pawn(p: At) {
  return (
    <G transform={at(p)}>
      <Rect x={4} y={52} width={32} height={8} rx={3} fill={T.l} />
      <Path d="M11 54 C11 42 15 34 20 28 C25 34 29 42 29 54 Z" fill={T.m} />
      <Ellipse cx={20} cy={26} rx={11} ry={3.5} fill={T.l} />
      <Circle cx={20} cy={13} r={9} fill={T.l} />
    </G>
  );
}

export function Queen(p: At) {
  return (
    <G transform={at(p)}>
      <Rect x={2} y={62} width={40} height={8} rx={3} fill={T.l} />
      <Path d="M8 62 L12 26 H32 L36 62 Z" fill={T.m} />
      <Path d="M6 28 L4 10 L14 20 L22 6 L30 20 L40 10 L38 28 Z" fill={T.l} />
      <Circle cx={4} cy={8} r={3.5} fill={T.l} />
      <Circle cx={22} cy={4} r={3.5} fill={T.l} />
      <Circle cx={40} cy={8} r={3.5} fill={T.l} />
    </G>
  );
}

export function King(p: At) {
  return (
    <G transform={at(p)}>
      <Rect x={2} y={62} width={40} height={8} rx={3} fill={T.l} />
      <Path d="M8 62 L12 30 H32 L36 62 Z" fill={T.m} />
      <Rect x={8} y={20} width={28} height={12} rx={4} fill={T.l} />
      <Rect x={19} y={0} width={6} height={20} rx={2} fill={T.l} />
      <Rect x={14} y={5} width={16} height={6} rx={2} fill={T.l} />
    </G>
  );
}
