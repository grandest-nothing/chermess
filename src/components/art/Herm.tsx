import { Circle, Ellipse, G, Line, Path, Rect } from 'react-native-svg';

// Tones of one violet hue for props and scenery, so the artwork stays monochrome on the deep purple background.
// w is a small highlight tone.
export const T = { d: '#1F1240', m: '#2B1A57', l: '#3A2573', x: '#4C3590', w: '#7A63C6' } as const;

// Herm's own tones, from docs/HERM_STYLE.md. Same violet hue, a bit brighter so he stands out from the scenery.
const H = {
  o: '#2E2470',
  sh: '#4B40A8',
  body: '#3A2F8A',
  base: '#6E62C9',
  lt: '#9488E6',
  bl: '#B4A8EE',
  pale: '#CFC8F5',
  eye: '#1E1A4A',
  glint: '#F3F0FF',
} as const;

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
const EY = 58;

const eye = (cx: number, r = 9.5) => (
  <G>
    <Circle cx={cx} cy={EY} r={r} fill={H.eye} />
    <Circle cx={cx - 2.5} cy={EY - 3} r={r * 0.34} fill={H.glint} />
    <Circle cx={cx + 3} cy={EY + 3} r={r * 0.17} fill={H.glint} />
  </G>
);
const arcUp = (cx: number) => (
  <Path d={`M${cx - 8} ${EY + 3} Q${cx} ${EY - 7} ${cx + 8} ${EY + 3}`} stroke={H.eye} strokeWidth={3.2} fill="none" strokeLinecap="round" />
);
const arcDown = (cx: number) => (
  <Path d={`M${cx - 8} ${EY - 2} Q${cx} ${EY + 6} ${cx + 8} ${EY - 2}`} stroke={H.eye} strokeWidth={3.2} fill="none" strokeLinecap="round" />
);
const brow = (x1: number, y1: number, x2: number, y2: number) => (
  <Line x1={x1} y1={y1} x2={x2} y2={y2} stroke={H.eye} strokeWidth={3.2} strokeLinecap="round" />
);
const blush = (
  <>
    <Ellipse cx={35} cy={68} rx={5} ry={3} fill={H.bl} opacity={0.8} />
    <Ellipse cx={75} cy={68} rx={5} ry={3} fill={H.bl} opacity={0.8} />
  </>
);
const smile = (
  <Path d="M49 70 Q55 76 61 70" stroke={H.eye} strokeWidth={3} fill="none" strokeLinecap="round" />
);

function FaceMarks({ face }: { face: Face }) {
  switch (face) {
    case 'excited':
      return (
        <>
          {blush}
          {eye(L, 10.5)}
          {eye(R, 10.5)}
          <Path d="M46 69 Q55 88 64 69 Z" fill={H.eye} />
          <Ellipse cx={55} cy={77} rx={4.5} ry={2.5} fill={H.bl} />
        </>
      );
    case 'smug':
      return (
        <>
          {blush}
          {eye(L)}
          {eye(R)}
          <Rect x={L - 11} y={EY - 11} width={22} height={11} fill={H.pale} />
          <Rect x={R - 11} y={EY - 11} width={22} height={11} fill={H.pale} />
          <Line x1={L - 10} y1={EY - 0.5} x2={L + 10} y2={EY - 0.5} stroke={H.eye} strokeWidth={3} strokeLinecap="round" />
          <Line x1={R - 10} y1={EY - 0.5} x2={R + 10} y2={EY - 0.5} stroke={H.eye} strokeWidth={3} strokeLinecap="round" />
          <Path d="M49 73 Q56 76 63 68" stroke={H.eye} strokeWidth={3} fill="none" strokeLinecap="round" />
        </>
      );
    case 'worried':
      return (
        <>
          {eye(L, 9.5)}
          {eye(R, 9.5)}
          {brow(34, 49, 47, 44)}
          {brow(76, 49, 63, 44)}
          <Path d="M48 74 Q51.5 71 55 74 Q58.5 77 62 74" stroke={H.eye} strokeWidth={3} fill="none" strokeLinecap="round" />
          <Path d="M90 34 Q96 44 90 48 Q84 44 90 34 Z" fill={H.lt} stroke={H.o} strokeWidth={1.5} />
        </>
      );
    case 'shout':
      return (
        <>
          {eye(L, 8.5)}
          {eye(R, 8.5)}
          {brow(34, 44, 47, 50)}
          {brow(76, 44, 63, 50)}
          <Ellipse cx={55} cy={74} rx={7.5} ry={6.5} fill={H.eye} />
          <Ellipse cx={55} cy={77} rx={4.5} ry={2.8} fill={H.bl} />
        </>
      );
    case 'sleepy':
      return (
        <>
          {blush}
          {arcDown(L)}
          {arcDown(R)}
          <Ellipse cx={55} cy={73} rx={3} ry={2.6} fill={H.eye} />
        </>
      );
    case 'surprised':
      return (
        <>
          {eye(L, 11.5)}
          {eye(R, 11.5)}
          {brow(34, 41, 47, 40)}
          {brow(76, 41, 63, 40)}
          <Ellipse cx={55} cy={76} rx={3.5} ry={5} fill={H.eye} />
        </>
      );
    case 'determined':
      return (
        <>
          {eye(L, 9)}
          {eye(R, 9)}
          {brow(33, 46, 48, 51)}
          {brow(77, 46, 62, 51)}
          <Path d="M50 74 H60" stroke={H.eye} strokeWidth={3} strokeLinecap="round" />
        </>
      );
    case 'wink':
      return (
        <>
          {blush}
          {eye(L)}
          {arcUp(R)}
          {smile}
        </>
      );
    case 'proud':
      return (
        <>
          {blush}
          {arcUp(L)}
          {arcUp(R)}
          <Path d="M46 68 Q55 82 64 68" stroke={H.eye} strokeWidth={3} fill="none" strokeLinecap="round" />
        </>
      );
    default:
      return (
        <>
          {blush}
          {eye(L)}
          {eye(R)}
          {smile}
        </>
      );
  }
}

const PETALS: [number, number, number][] = [
  [33, 96, -28],
  [41, 100, -14],
  [50, 102, -4],
  [60, 102, 4],
  [69, 100, 14],
  [77, 96, 28],
];

// Herm, drawn to docs/HERM_STYLE.md: glossy round helmet with a horse-head knight crest and a flowing plume,
// pale face opening with big glinting eyes, petal collar, shoulder studs, stubby limbs with boots and a flame tail.
// Local size about 110 wide and 130 tall. r tilts him, flip mirrors him.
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
      {/* flame tail */}
      <Path d="M76 112 C90 112 98 100 95 88 C108 98 108 118 84 124 Z" fill={H.base} stroke={H.o} strokeWidth={2} strokeLinejoin="round" />
      <Path d="M82 114 C90 112 94 106 93 98 C100 106 98 114 86 118 Z" fill={H.lt} />
      {/* legs and boots */}
      <Line x1={44} y1={110} x2={43} y2={121} stroke={H.body} strokeWidth={11} strokeLinecap="round" />
      <Line x1={66} y1={110} x2={67} y2={121} stroke={H.body} strokeWidth={11} strokeLinecap="round" />
      <Path d="M31 128 C31 119 37 116 44 116 C52 116 56 121 56 128 C56 131 54 131 52 131 H34 C32 131 31 130 31 128 Z" fill={H.lt} stroke={H.o} strokeWidth={2} strokeLinejoin="round" />
      <Path d="M54 128 C54 121 58 116 66 116 C73 116 79 119 79 128 C79 130 78 131 76 131 H58 C56 131 54 131 54 128 Z" fill={H.lt} stroke={H.o} strokeWidth={2} strokeLinejoin="round" />
      {/* torso */}
      <Ellipse cx={55} cy={104} rx={22} ry={18} fill={H.body} stroke={H.o} strokeWidth={2} />
      {/* arms */}
      <Line x1={36} y1={101} x2={lh[0]} y2={lh[1]} stroke={H.o} strokeWidth={11} strokeLinecap="round" />
      <Line x1={74} y1={101} x2={rh[0]} y2={rh[1]} stroke={H.o} strokeWidth={11} strokeLinecap="round" />
      <Line x1={36} y1={101} x2={lh[0]} y2={lh[1]} stroke={H.body} strokeWidth={8} strokeLinecap="round" />
      <Line x1={74} y1={101} x2={rh[0]} y2={rh[1]} stroke={H.body} strokeWidth={8} strokeLinecap="round" />
      <Circle cx={lh[0]} cy={lh[1]} r={7} fill={H.lt} stroke={H.o} strokeWidth={2} />
      <Circle cx={rh[0]} cy={rh[1]} r={7} fill={H.lt} stroke={H.o} strokeWidth={2} />
      <Circle cx={36} cy={101} r={3.2} fill={H.lt} stroke={H.o} strokeWidth={1.2} />
      <Circle cx={74} cy={101} r={3.2} fill={H.lt} stroke={H.o} strokeWidth={1.2} />
      {/* petal collar */}
      {PETALS.map(([cx, cy, a], i) => (
        <Ellipse key={i} cx={cx} cy={cy} rx={8.5} ry={4.8} fill={H.bl} stroke={H.o} strokeWidth={1.5} transform={`rotate(${a} ${cx} ${cy})`} />
      ))}
      {/* flowing plume */}
      <Path d="M48 18 C40 6 30 12 22 4 C14 -4 2 0 -6 -6 C6 -10 18 -12 26 -6 C34 0 42 -8 50 -4 C60 0 60 12 56 22 Z" fill={H.base} stroke={H.o} strokeWidth={2} strokeLinejoin="round" />
      <Path d="M48 14 C42 8 36 10 30 5 C38 6 44 2 52 6 C54 9 53 12 52 15 Z" fill={H.lt} />
      {/* knight crest */}
      <Path d="M45 26 C45 15 47 9 51 6 L51 0 L56 4 C63 4 67 9 67 15 L61 15 C61 18 59 21 58 26 Z" fill={H.sh} stroke={H.o} strokeWidth={2} strokeLinejoin="round" />
      <Circle cx={60} cy={9} r={1.4} fill={H.glint} />
      {/* helmet */}
      <Ellipse cx={58} cy={61} rx={41} ry={41} fill={H.sh} />
      <Ellipse cx={54} cy={57} rx={41} ry={41} fill={H.base} stroke={H.o} strokeWidth={2.5} />
      <Path d="M26 44 C28 31 38 22 50 19" stroke={H.lt} strokeWidth={5} fill="none" strokeLinecap="round" />
      <Circle cx={60} cy={18} r={2.4} fill={H.glint} opacity={0.85} />
      {/* face opening, rim and cheek guards */}
      <Path d="M27 52 C27 38 40 33 55 33 C70 33 83 38 83 52 C83 72 71 84 55 84 C39 84 27 72 27 52 Z" fill={H.o} />
      <Path d="M31 52 C31 41 42 37 55 37 C68 37 79 41 79 52 C79 69 68 80 55 80 C42 80 31 69 31 52 Z" fill={H.pale} />
      <Path d="M26 50 C20 66 27 82 41 91 C35 80 31 70 32 58 Z" fill={H.sh} stroke={H.o} strokeWidth={1.5} strokeLinejoin="round" />
      <Path d="M84 50 C90 66 83 82 69 91 C75 80 79 70 78 58 Z" fill={H.sh} stroke={H.o} strokeWidth={1.5} strokeLinejoin="round" />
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
