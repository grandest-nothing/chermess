import { Circle, Ellipse, G, Line, Path, Rect } from 'react-native-svg';

// Tones of one violet hue so the artwork stays monochrome on the deep purple background.
// w is a small highlight tone used only for eye glints.
export const T = { d: '#1F1240', m: '#2B1A57', l: '#3A2573', x: '#4C3590', w: '#7A63C6' } as const;

type XY = [number, number];
export type At = { x?: number; y?: number; s?: number };
export const at = ({ x = 0, y = 0, s = 1 }: At) => `translate(${x} ${y}) scale(${s})`;

export type Face =
  | 'happy'
  | 'excited'
  | 'smug'
  | 'worried'
  | 'shout'
  | 'sleepy'
  | 'surprised'
  | 'determined'
  | 'wink'
  | 'proud';

const L = 43;
const R = 67;
const EY = 60;

const eye = (cx: number, r = 9, pr = 4.5) => (
  <G>
    <Circle cx={cx} cy={EY} r={r} fill={T.x} />
    <Circle cx={cx + 1} cy={EY + 1} r={pr} fill={T.d} />
    <Circle cx={cx + 2.5} cy={EY - 1.5} r={1.8} fill={T.w} />
  </G>
);
const arcUp = (cx: number) => (
  <Path d={`M${cx - 8} ${EY + 3} Q${cx} ${EY - 7} ${cx + 8} ${EY + 3}`} stroke={T.x} strokeWidth={3.5} fill="none" strokeLinecap="round" />
);
const arcDown = (cx: number) => (
  <Path d={`M${cx - 8} ${EY - 2} Q${cx} ${EY + 6} ${cx + 8} ${EY - 2}`} stroke={T.x} strokeWidth={3.5} fill="none" strokeLinecap="round" />
);
const brow = (x1: number, y1: number, x2: number, y2: number) => (
  <Line x1={x1} y1={y1} x2={x2} y2={y2} stroke={T.x} strokeWidth={3.5} strokeLinecap="round" />
);
const smile = (
  <Path d="M45 76 Q55 86 65 76" stroke={T.x} strokeWidth={3.5} fill="none" strokeLinecap="round" />
);

function FaceMarks({ face }: { face: Face }) {
  switch (face) {
    case 'excited':
      return (
        <>
          {eye(L, 10, 5)}
          {eye(R, 10, 5)}
          <Path d="M44 74 Q55 96 66 74 Z" fill={T.x} />
        </>
      );
    case 'smug':
      return (
        <>
          {eye(L)}
          {eye(R)}
          <Rect x={L - 10} y={EY - 10} width={20} height={10} fill={T.d} />
          <Rect x={R - 10} y={EY - 10} width={20} height={10} fill={T.d} />
          {brow(33, 49, 48, 47)}
          {brow(62, 47, 77, 49)}
          <Path d="M46 79 Q57 82 66 72" stroke={T.x} strokeWidth={3.5} fill="none" strokeLinecap="round" />
        </>
      );
    case 'worried':
      return (
        <>
          {eye(L, 9, 3.6)}
          {eye(R, 9, 3.6)}
          {brow(33, 52, 47, 45)}
          {brow(77, 52, 63, 45)}
          <Path d="M46 80 Q50 76 55 80 Q60 84 64 80" stroke={T.x} strokeWidth={3.5} fill="none" strokeLinecap="round" />
          <Path d="M88 32 Q94 42 88 46 Q82 42 88 32 Z" fill={T.x} />
        </>
      );
    case 'shout':
      return (
        <>
          {eye(L, 8, 4)}
          {eye(R, 8, 4)}
          {brow(33, 46, 47, 52)}
          {brow(77, 46, 63, 52)}
          <Ellipse cx={55} cy={80} rx={9} ry={8} fill={T.x} />
          <Ellipse cx={55} cy={83} rx={5} ry={4} fill={T.d} />
        </>
      );
    case 'sleepy':
      return (
        <>
          {arcDown(L)}
          {arcDown(R)}
          <Ellipse cx={55} cy={78} rx={3} ry={2.5} fill={T.x} />
        </>
      );
    case 'surprised':
      return (
        <>
          {eye(L, 11, 3)}
          {eye(R, 11, 3)}
          {brow(34, 44, 47, 42)}
          {brow(63, 42, 76, 44)}
          <Ellipse cx={55} cy={81} rx={4} ry={6} fill={T.x} />
        </>
      );
    case 'determined':
      return (
        <>
          {eye(L, 8.5, 4.5)}
          {eye(R, 8.5, 4.5)}
          {brow(33, 47, 47, 52)}
          {brow(77, 47, 63, 52)}
          <Path d="M47 79 H63" stroke={T.x} strokeWidth={3.5} strokeLinecap="round" />
        </>
      );
    case 'wink':
      return (
        <>
          {eye(L)}
          {arcUp(R)}
          {smile}
        </>
      );
    case 'proud':
      return (
        <>
          {arcUp(L)}
          {arcUp(R)}
          <Path d="M43 74 Q55 90 67 74" stroke={T.x} strokeWidth={3.5} fill="none" strokeLinecap="round" />
        </>
      );
    default:
      return (
        <>
          {eye(L)}
          {eye(R)}
          {smile}
        </>
      );
  }
}

// Herm: a round helmet head with a face opening, side panel line, ear crest and flame plume,
// on a small round body. Local size about 110 wide and 130 tall. r tilts him, flip mirrors him.
export function Herm({
  lh = [8, 106],
  rh = [102, 106],
  r = 0,
  flip = false,
  face = 'happy',
  ...p
}: At & { lh?: XY; rh?: XY; r?: number; flip?: boolean; face?: Face }) {
  const { x = 0, y = 0, s = 1 } = p;
  return (
    <G transform={`translate(${x} ${y}) scale(${s}) translate(55 65) rotate(${r}) scale(${flip ? -1 : 1} 1) translate(-55 -65)`}>
      <Path d="M76 112 C90 112 98 102 96 90 C106 100 104 118 84 124 Z" fill={T.l} />
      <Rect x={34} y={116} width={18} height={14} rx={7} fill={T.l} />
      <Rect x={58} y={116} width={18} height={14} rx={7} fill={T.l} />
      <Ellipse cx={55} cy={108} rx={25} ry={17} fill={T.m} />
      <Line x1={34} y1={102} x2={lh[0]} y2={lh[1]} stroke={T.m} strokeWidth={9} strokeLinecap="round" />
      <Line x1={76} y1={102} x2={rh[0]} y2={rh[1]} stroke={T.m} strokeWidth={9} strokeLinecap="round" />
      <Circle cx={lh[0]} cy={lh[1]} r={7} fill={T.l} />
      <Circle cx={rh[0]} cy={rh[1]} r={7} fill={T.l} />
      <Path d="M40 24 C30 10 44 6 38 -8 C54 -2 62 10 56 22 C64 12 76 14 70 28 Z" fill={T.l} />
      <Path d="M46 22 C42 14 48 10 46 2 C54 6 56 14 54 22 Z" fill={T.x} />
      <Path d="M18 42 L6 20 L32 30 Z" fill={T.m} />
      <Ellipse cx={55} cy={63} rx={41} ry={43} fill={T.m} />
      <Ellipse cx={55} cy={58} rx={40} ry={42} fill={T.l} />
      <Path d="M24 34 C16 52 16 70 22 86" stroke={T.m} strokeWidth={3} fill="none" strokeLinecap="round" />
      <Path d="M26 56 C26 40 40 34 55 34 C70 34 84 40 84 56 C84 76 72 90 55 90 C38 90 26 76 26 56 Z" fill={T.d} stroke={T.m} strokeWidth={3} />
      <FaceMarks face={face} />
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

export function Spark(p: At) {
  return <Path d="M0 -8 L2 -2 L8 0 L2 2 L0 8 L-2 2 L-8 0 L-2 -2 Z" fill={T.x} transform={at(p)} />;
}

export function Cloud(p: At) {
  return (
    <Path d="M10 30 Q0 30 0 22 Q0 14 10 14 Q12 4 24 4 Q34 4 36 14 Q48 12 50 22 Q50 30 40 30 Z" fill={T.m} transform={at(p)} />
  );
}

export function Moon(p: At) {
  return <Path d="M12 -16 A18 18 0 1 0 12 16 A14 14 0 1 1 12 -16 Z" fill={T.l} transform={at(p)} />;
}

export function Tower(p: At) {
  return (
    <G transform={at(p)}>
      <Rect x={8} y={30} width={44} height={120} fill={T.m} />
      <Rect x={0} y={10} width={60} height={24} rx={3} fill={T.l} />
      <Rect x={0} y={0} width={14} height={16} rx={2} fill={T.l} />
      <Rect x={23} y={0} width={14} height={16} rx={2} fill={T.l} />
      <Rect x={46} y={0} width={14} height={16} rx={2} fill={T.l} />
      <Rect x={24} y={60} width={12} height={24} rx={6} fill={T.d} />
      <Rect x={20} y={118} width={20} height={32} rx={10} fill={T.d} />
    </G>
  );
}

export function Ladder({ x1, y1, x2, y2, n = 6 }: { x1: number; y1: number; x2: number; y2: number; n?: number }) {
  const w = 14;
  return (
    <G>
      <Line x1={x1} y1={y1} x2={x2} y2={y2} stroke={T.l} strokeWidth={4} strokeLinecap="round" />
      <Line x1={x1 + w} y1={y1} x2={x2 + w} y2={y2} stroke={T.l} strokeWidth={4} strokeLinecap="round" />
      {Array.from({ length: n }, (_, i) => {
        const t = (i + 1) / (n + 1);
        const px = x1 + (x2 - x1) * t;
        const py = y1 + (y2 - y1) * t;
        return <Line key={i} x1={px} y1={py} x2={px + w} y2={py} stroke={T.m} strokeWidth={3} strokeLinecap="round" />;
      })}
    </G>
  );
}

export function BigCrown(p: At) {
  return (
    <G transform={at(p)}>
      <Path d="M0 70 L8 12 L36 40 L60 0 L84 40 L112 12 L120 70 Z" fill={T.l} />
      <Rect x={0} y={58} width={120} height={12} rx={4} fill={T.m} />
      <Circle cx={8} cy={10} r={7} fill={T.l} />
      <Circle cx={60} cy={-2} r={7} fill={T.l} />
      <Circle cx={112} cy={10} r={7} fill={T.l} />
    </G>
  );
}

export function Shield(p: At) {
  return (
    <G transform={at(p)}>
      <Path d="M0 0 H44 V34 C44 56 28 66 22 70 C16 66 0 56 0 34 Z" fill={T.l} />
      <Path d="M22 8 V60 M6 28 H38" stroke={T.m} strokeWidth={4} strokeLinecap="round" fill="none" />
    </G>
  );
}

export function CoinStack({ x = 0, y = 0, n = 5 }: { x?: number; y?: number; n?: number }) {
  return (
    <G transform={`translate(${x} ${y})`}>
      <Ellipse cx={0} cy={6} rx={34} ry={10} fill={T.m} />
      {Array.from({ length: n }, (_, i) => (
        <G key={i}>
          <Rect x={-34} y={-i * 12 - 6} width={68} height={12} fill={T.m} />
          <Ellipse cx={0} cy={-i * 12 - 6} rx={34} ry={10} fill={T.l} />
        </G>
      ))}
      <Ellipse cx={0} cy={-(n - 1) * 12 - 6} rx={20} ry={5} fill={T.m} />
    </G>
  );
}

export function Trophy(p: At) {
  return (
    <G transform={at(p)}>
      <Path d="M10 0 H50 V26 C50 40 38 48 30 48 C22 48 10 40 10 26 Z" fill={T.l} />
      <Path d="M10 6 H0 V16 C0 24 6 28 12 28 M50 6 H60 V16 C60 24 54 28 48 28" stroke={T.l} strokeWidth={4} fill="none" />
      <Rect x={24} y={48} width={12} height={12} fill={T.m} />
      <Rect x={14} y={60} width={32} height={8} rx={3} fill={T.l} />
    </G>
  );
}

export function Bulb(p: At) {
  return (
    <G transform={at(p)}>
      <Circle cx={0} cy={0} r={12} fill={T.l} />
      <Rect x={-5} y={10} width={10} height={8} rx={2} fill={T.m} />
      <Line x1={-18} y1={-10} x2={-25} y2={-15} stroke={T.l} strokeWidth={3} strokeLinecap="round" />
      <Line x1={0} y1={-18} x2={0} y2={-27} stroke={T.l} strokeWidth={3} strokeLinecap="round" />
      <Line x1={18} y1={-10} x2={25} y2={-15} stroke={T.l} strokeWidth={3} strokeLinecap="round" />
    </G>
  );
}

export function Fork(p: At) {
  return (
    <Path
      d="M-16 -30 V0 Q-16 8 0 8 Q16 8 16 0 V-30 M0 -34 V8 M0 8 V60"
      stroke={T.l}
      strokeWidth={4}
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
      transform={at(p)}
    />
  );
}
