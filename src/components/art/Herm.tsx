import { Circle, Ellipse, G, Line, Path, Rect } from 'react-native-svg';

// Tones of one violet hue for scenery, so the artwork stays monochrome on the deep purple background.
export const T = { d: '#1F1240', m: '#2B1A57', l: '#3A2573', x: '#4C3590', w: '#7A63C6' } as const;

// Herm and the chess pieces, from docs/HERM_STYLE.md. Same violet hue, brighter than the scenery so they stand out.
const H = {
  o: '#2A2170',
  sh: '#4F44A8',
  body: '#3B3187',
  base: '#6B5FCB',
  lt: '#8E83E3',
  rim: '#A79BEF',
  bl: '#B8ADF0',
  pale: '#D3CDF6',
  eye: '#1D1850',
  glint: '#F6F4FF',
} as const;

const OUT = { stroke: H.o, strokeWidth: 2, strokeLinejoin: 'round' } as const;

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

const L = 46;
const R = 70;
const EY = 60;

const eye = (cx: number, r = 10) => (
  <G>
    <Circle cx={cx} cy={EY} r={r} fill={H.eye} />
    <Circle cx={cx - 3} cy={EY - 3.5} r={r * 0.36} fill={H.glint} />
    <Circle cx={cx + 3.5} cy={EY + 3.5} r={r * 0.17} fill={H.glint} />
  </G>
);
const arcUp = (cx: number) => (
  <Path d={`M${cx - 8} ${EY + 3} Q${cx} ${EY - 7} ${cx + 8} ${EY + 3}`} stroke={H.eye} strokeWidth={3.4} fill="none" strokeLinecap="round" />
);
const arcDown = (cx: number) => (
  <Path d={`M${cx - 8} ${EY - 2} Q${cx} ${EY + 6} ${cx + 8} ${EY - 2}`} stroke={H.eye} strokeWidth={3.4} fill="none" strokeLinecap="round" />
);
const brow = (x1: number, y1: number, x2: number, y2: number) => (
  <Line x1={x1} y1={y1} x2={x2} y2={y2} stroke={H.eye} strokeWidth={3.4} strokeLinecap="round" />
);
const blush = (
  <>
    <Ellipse cx={37} cy={72} rx={5.5} ry={3.2} fill={H.bl} opacity={0.75} />
    <Ellipse cx={79} cy={72} rx={5.5} ry={3.2} fill={H.bl} opacity={0.75} />
  </>
);
const smile = (
  <Path d="M53 73 Q58 79 63 73" stroke={H.eye} strokeWidth={3} fill="none" strokeLinecap="round" />
);

function FaceMarks({ face }: { face: Face }) {
  switch (face) {
    case 'excited':
      return (
        <>
          {blush}
          {eye(L, 11)}
          {eye(R, 11)}
          <Path d="M50 71 Q58 91 66 71 Z" fill={H.eye} />
          <Ellipse cx={58} cy={80} rx={4.5} ry={2.6} fill={H.bl} />
        </>
      );
    case 'smug':
      return (
        <>
          {blush}
          {eye(L)}
          {eye(R)}
          <Rect x={L - 12} y={EY - 12} width={24} height={12} fill={H.pale} />
          <Rect x={R - 12} y={EY - 12} width={24} height={12} fill={H.pale} />
          <Line x1={L - 10} y1={EY - 0.5} x2={L + 10} y2={EY - 0.5} stroke={H.eye} strokeWidth={3} strokeLinecap="round" />
          <Line x1={R - 10} y1={EY - 0.5} x2={R + 10} y2={EY - 0.5} stroke={H.eye} strokeWidth={3} strokeLinecap="round" />
          <Path d="M52 75 Q59 78 66 70" stroke={H.eye} strokeWidth={3} fill="none" strokeLinecap="round" />
        </>
      );
    case 'worried':
      return (
        <>
          {eye(L, 10)}
          {eye(R, 10)}
          {brow(36, 50, 49, 45)}
          {brow(80, 50, 67, 45)}
          <Path d="M51 76 Q54.5 73 58 76 Q61.5 79 65 76" stroke={H.eye} strokeWidth={3} fill="none" strokeLinecap="round" />
          <Path d="M96 36 Q102 46 96 50 Q90 46 96 36 Z" fill={H.lt} stroke={H.o} strokeWidth={1.5} />
        </>
      );
    case 'shout':
      return (
        <>
          {eye(L, 8.5)}
          {eye(R, 8.5)}
          {brow(36, 45, 49, 51)}
          {brow(80, 45, 67, 51)}
          <Ellipse cx={58} cy={76} rx={8} ry={7} fill={H.eye} />
          <Ellipse cx={58} cy={79} rx={4.8} ry={3} fill={H.bl} />
        </>
      );
    case 'sleepy':
      return (
        <>
          {blush}
          {arcDown(L)}
          {arcDown(R)}
          <Ellipse cx={58} cy={75} rx={3} ry={2.6} fill={H.eye} />
        </>
      );
    case 'surprised':
      return (
        <>
          {eye(L, 12)}
          {eye(R, 12)}
          {brow(36, 42, 49, 41)}
          {brow(80, 41, 67, 42)}
          <Ellipse cx={58} cy={78} rx={4} ry={5.5} fill={H.eye} />
        </>
      );
    case 'determined':
      return (
        <>
          {eye(L, 9.5)}
          {eye(R, 9.5)}
          {brow(35, 48, 50, 53)}
          {brow(81, 48, 66, 53)}
          <Path d="M53 76 H63" stroke={H.eye} strokeWidth={3} strokeLinecap="round" />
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
          <Path d="M49 70 Q58 85 67 70" stroke={H.eye} strokeWidth={3} fill="none" strokeLinecap="round" />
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
  [36, 98, -32],
  [44, 102, -16],
  [53, 104, -5],
  [63, 104, 5],
  [72, 102, 16],
  [80, 98, 32],
];

const boot = (cx: number) =>
  `M${cx - 13} 128 C${cx - 13} 120 ${cx - 7} 117 ${cx} 117 H${cx + 7} C${cx + 13} 117 ${cx + 13} 123 ${cx + 13} 128 C${cx + 13} 131 ${cx + 11} 131 ${cx + 9} 131 H${cx - 10} C${cx - 12} 131 ${cx - 13} 130 ${cx - 13} 128 Z`;

// Herm, drawn to docs/HERM_STYLE.md and the reference sheet: a huge glossy round helmet (about 70 percent of his height)
// with a horse-head crest and a swooshing plume, a cream face opening with a lighter stripe, big glossy eyes,
// a tiny round body with a scalloped collar and two buttons, mitten hands, chunky boots and a curled tail plume.
// Local size about 115 wide and 131 tall. r tilts him, flip mirrors him, shadow adds the soft ground oval.
export function Herm({
  lh = [10, 108],
  rh = [106, 108],
  r = 0,
  flip = false,
  face = 'happy',
  shadow = false,
  ...p
}: At & { lh?: XY; rh?: XY; r?: number; flip?: boolean; face?: Face; shadow?: boolean }) {
  const { x = 0, y = 0, s = 1 } = p;
  return (
    <G transform={`translate(${x} ${y}) scale(${s}) translate(58 65) rotate(${r}) scale(${flip ? -1 : 1} 1) translate(-58 -65)`}>
      {shadow ? <Ellipse cx={58} cy={131} rx={38} ry={5} fill={T.d} opacity={0.55} /> : null}
      {/* curled tail plume */}
      <Path d="M78 112 C96 116 110 104 102 88 C100 98 92 102 84 102 Z" fill={H.base} {...OUT} />
      <Path d="M84 108 C94 108 100 102 99 96 C98 102 92 104 86 104 Z" fill={H.lt} />
      {/* legs and chunky boots */}
      <Rect x={41} y={110} width={9} height={10} rx={4} fill={H.body} />
      <Rect x={66} y={110} width={9} height={10} rx={4} fill={H.body} />
      <Path d={boot(44)} fill={H.lt} {...OUT} />
      <Path d={boot(72)} fill={H.lt} {...OUT} />
      <Rect x={37} y={116} width={14} height={4} rx={2} fill={H.sh} stroke={H.o} strokeWidth={1.2} />
      <Rect x={65} y={116} width={14} height={4} rx={2} fill={H.sh} stroke={H.o} strokeWidth={1.2} />
      {/* tiny round body */}
      <Ellipse cx={58} cy={107} rx={21} ry={14} fill={H.body} {...OUT} />
      {/* short arms with mitten hands */}
      <Line x1={39} y1={106} x2={lh[0]} y2={lh[1]} stroke={H.o} strokeWidth={11} strokeLinecap="round" />
      <Line x1={77} y1={106} x2={rh[0]} y2={rh[1]} stroke={H.o} strokeWidth={11} strokeLinecap="round" />
      <Line x1={39} y1={106} x2={lh[0]} y2={lh[1]} stroke={H.body} strokeWidth={7.5} strokeLinecap="round" />
      <Line x1={77} y1={106} x2={rh[0]} y2={rh[1]} stroke={H.body} strokeWidth={7.5} strokeLinecap="round" />
      <Circle cx={lh[0]} cy={lh[1]} r={7.5} fill={H.lt} {...OUT} />
      <Circle cx={rh[0]} cy={rh[1]} r={7.5} fill={H.lt} {...OUT} />
      <Ellipse cx={lh[0] - 1.5} cy={lh[1] - 4.5} rx={2.6} ry={4} fill={H.lt} stroke={H.o} strokeWidth={1.5} />
      <Ellipse cx={rh[0] + 1.5} cy={rh[1] - 4.5} rx={2.6} ry={4} fill={H.lt} stroke={H.o} strokeWidth={1.5} />
      {/* scalloped leaf collar with two buttons */}
      {PETALS.map(([cx, cy, a], i) => (
        <Ellipse key={i} cx={cx} cy={cy} rx={9} ry={5.2} fill={H.bl} stroke={H.o} strokeWidth={1.6} transform={`rotate(${a} ${cx} ${cy})`} />
      ))}
      <Circle cx={50} cy={110} r={3} fill={H.pale} stroke={H.o} strokeWidth={1.3} />
      <Circle cx={66} cy={110} r={3} fill={H.pale} stroke={H.o} strokeWidth={1.3} />
      {/* swooshing plume that curls up and back */}
      <Path d="M52 18 C42 6 32 12 24 4 C16 -4 4 -2 -6 -10 C0 -15 10 -16 18 -10 C14 -14 21 -15 27 -9 C35 -1 43 -6 51 -3 C62 1 60 12 56 24 Z" fill={H.base} {...OUT} />
      <Path d="M50 14 C44 8 37 10 31 4 C39 6 45 2 53 7 C55 10 53 13 52 16 Z" fill={H.lt} />
      {/* horse-head crest */}
      <Path d="M47 26 C47 16 49 10 53 7 L52 -1 L57 3 C61 2 66 5 69 10 C71 13 70 16 67 16 L62 16 C62 19 60 22 60 26 Z" fill={H.sh} {...OUT} />
      <Path d="M47 26 C41 24 41 17 46 15 C43 11 47 8 50 9" fill={H.lt} {...OUT} strokeWidth={1.6} />
      <Circle cx={62} cy={9} r={1.4} fill={H.glint} />
      {/* big glossy helmet */}
      <Circle cx={62} cy={62} r={44} fill={H.sh} />
      <Circle cx={58} cy={58} r={44} fill={H.base} stroke={H.o} strokeWidth={2.8} />
      <Ellipse cx={36} cy={30} rx={8} ry={4.2} fill={H.rim} transform="rotate(-38 36 30)" />
      {/* face opening, lighter outline stripe, cream face */}
      <Path d="M25 56 C25 40 40 33 58 33 C76 33 91 40 91 56 C91 75 76 87 58 87 C40 87 25 75 25 56 Z" fill={H.o} />
      <Path d="M29 56 C29 43 42 37 58 37 C74 37 87 43 87 56 C87 72 74 83 58 83 C42 83 29 72 29 56 Z" fill={H.pale} stroke={H.rim} strokeWidth={3} />
      <FaceMarks face={face} />
    </G>
  );
}

const P = { stroke: H.o, strokeWidth: 1.8, strokeLinejoin: 'round' } as const;

export function Rook(p: At) {
  return (
    <G transform={at(p)}>
      <Rect x={0} y={52} width={40} height={8} rx={4} fill={H.sh} {...P} />
      <Path d="M6 52 L9 22 H31 L34 52 Z" fill={H.base} {...P} />
      <Rect x={3} y={8} width={34} height={16} rx={3} fill={H.base} {...P} />
      <Rect x={3} y={0} width={8} height={12} rx={2} fill={H.base} {...P} />
      <Rect x={16} y={0} width={8} height={12} rx={2} fill={H.base} {...P} />
      <Rect x={29} y={0} width={8} height={12} rx={2} fill={H.base} {...P} />
      <Rect x={12} y={27} width={4} height={20} rx={2} fill={H.rim} opacity={0.7} />
      <Rect x={15} y={30} width={10} height={14} rx={5} fill={H.eye} />
    </G>
  );
}

export function Bishop(p: At) {
  return (
    <G transform={at(p)}>
      <Rect x={2} y={52} width={36} height={8} rx={4} fill={H.sh} {...P} />
      <Ellipse cx={20} cy={32} rx={13} ry={20} fill={H.base} {...P} />
      <Circle cx={20} cy={8} r={5.5} fill={H.base} {...P} />
      <Ellipse cx={14.5} cy={28} rx={2.6} ry={8} fill={H.rim} opacity={0.7} />
      <Line x1={14} y1={24} x2={27} y2={14} stroke={H.eye} strokeWidth={3} strokeLinecap="round" />
    </G>
  );
}

export function Knight(p: At) {
  return (
    <G transform={at(p)}>
      <Rect x={2} y={54} width={44} height={6} rx={3} fill={H.sh} {...P} />
      <Path d="M6 56 L10 38 C10 22 22 10 38 8 L34 16 L46 20 C50 28 44 34 36 34 L32 38 C34 46 40 50 42 56 Z" fill={H.base} {...P} />
      <Path d="M14 40 C14 28 20 20 30 14" stroke={H.rim} strokeWidth={4} fill="none" strokeLinecap="round" opacity={0.8} />
      <Circle cx={34} cy={21} r={2.5} fill={H.eye} />
    </G>
  );
}

export function Pawn(p: At) {
  return (
    <G transform={at(p)}>
      <Rect x={4} y={52} width={32} height={8} rx={4} fill={H.sh} {...P} />
      <Path d="M11 54 C11 42 15 34 20 28 C25 34 29 42 29 54 Z" fill={H.base} {...P} />
      <Ellipse cx={20} cy={26} rx={11} ry={3.8} fill={H.lt} {...P} />
      <Circle cx={20} cy={13} r={9.5} fill={H.base} {...P} />
      <Ellipse cx={16.5} cy={10.5} rx={2.2} ry={3.6} fill={H.rim} opacity={0.8} transform="rotate(30 16.5 10.5)" />
    </G>
  );
}

export function Queen(p: At) {
  return (
    <G transform={at(p)}>
      <Rect x={2} y={62} width={40} height={8} rx={4} fill={H.sh} {...P} />
      <Path d="M8 62 L12 26 H32 L36 62 Z" fill={H.base} {...P} />
      <Path d="M6 28 L4 10 L14 20 L22 6 L30 20 L40 10 L38 28 Z" fill={H.lt} {...P} />
      <Circle cx={4} cy={8} r={3.8} fill={H.base} {...P} />
      <Circle cx={22} cy={4} r={3.8} fill={H.base} {...P} />
      <Circle cx={40} cy={8} r={3.8} fill={H.base} {...P} />
      <Rect x={14} y={32} width={4} height={24} rx={2} fill={H.rim} opacity={0.7} />
    </G>
  );
}

export function King(p: At) {
  return (
    <G transform={at(p)}>
      <Rect x={2} y={62} width={40} height={8} rx={4} fill={H.sh} {...P} />
      <Path d="M8 62 L12 30 H32 L36 62 Z" fill={H.base} {...P} />
      <Rect x={8} y={20} width={28} height={12} rx={5} fill={H.lt} {...P} />
      <Rect x={19} y={0} width={6} height={20} rx={2.5} fill={H.base} {...P} />
      <Rect x={14} y={5} width={16} height={6} rx={2.5} fill={H.base} {...P} />
      <Rect x={15} y={35} width={4} height={22} rx={2} fill={H.rim} opacity={0.7} />
    </G>
  );
}

export function Spark(p: At) {
  return <Path d="M0 -8 L2 -2 L8 0 L2 2 L0 8 L-2 2 L-8 0 L-2 -2 Z" fill={T.w} transform={at(p)} />;
}

export function Cloud(p: At) {
  return (
    <Path d="M10 30 Q0 30 0 22 Q0 14 10 14 Q12 4 24 4 Q34 4 36 14 Q48 12 50 22 Q50 30 40 30 Z" fill={T.l} transform={at(p)} />
  );
}

export function Moon(p: At) {
  return <Path d="M12 -16 A18 18 0 1 0 12 16 A14 14 0 1 1 12 -16 Z" fill={H.lt} transform={at(p)} />;
}

export function Tower(p: At) {
  return (
    <G transform={at(p)}>
      <Rect x={8} y={30} width={44} height={120} fill={H.sh} {...P} />
      <Rect x={0} y={10} width={60} height={24} rx={4} fill={H.base} {...P} />
      <Rect x={0} y={0} width={14} height={16} rx={2} fill={H.base} {...P} />
      <Rect x={23} y={0} width={14} height={16} rx={2} fill={H.base} {...P} />
      <Rect x={46} y={0} width={14} height={16} rx={2} fill={H.base} {...P} />
      <Rect x={24} y={60} width={12} height={24} rx={6} fill={H.eye} />
      <Rect x={20} y={118} width={20} height={32} rx={10} fill={H.eye} />
    </G>
  );
}

export function Ladder({ x1, y1, x2, y2, n = 6 }: { x1: number; y1: number; x2: number; y2: number; n?: number }) {
  const w = 14;
  return (
    <G>
      <Line x1={x1} y1={y1} x2={x2} y2={y2} stroke={H.lt} strokeWidth={4} strokeLinecap="round" />
      <Line x1={x1 + w} y1={y1} x2={x2 + w} y2={y2} stroke={H.lt} strokeWidth={4} strokeLinecap="round" />
      {Array.from({ length: n }, (_, i) => {
        const t = (i + 1) / (n + 1);
        const px = x1 + (x2 - x1) * t;
        const py = y1 + (y2 - y1) * t;
        return <Line key={i} x1={px} y1={py} x2={px + w} y2={py} stroke={H.sh} strokeWidth={3} strokeLinecap="round" />;
      })}
    </G>
  );
}

export function BigCrown(p: At) {
  return (
    <G transform={at(p)}>
      <Path d="M0 70 L8 12 L36 40 L60 0 L84 40 L112 12 L120 70 Z" fill={H.lt} {...P} />
      <Rect x={0} y={58} width={120} height={12} rx={5} fill={H.sh} {...P} />
      <Circle cx={8} cy={10} r={7} fill={H.base} {...P} />
      <Circle cx={60} cy={-2} r={7} fill={H.base} {...P} />
      <Circle cx={112} cy={10} r={7} fill={H.base} {...P} />
    </G>
  );
}

export function Shield(p: At) {
  return (
    <G transform={at(p)}>
      <Path d="M0 0 H44 V34 C44 56 28 66 22 70 C16 66 0 56 0 34 Z" fill={H.lt} {...P} />
      <Path d="M22 8 V60 M6 28 H38" stroke={H.sh} strokeWidth={4} strokeLinecap="round" fill="none" />
    </G>
  );
}

export function CoinStack({ x = 0, y = 0, n = 5 }: { x?: number; y?: number; n?: number }) {
  return (
    <G transform={`translate(${x} ${y})`}>
      <Ellipse cx={0} cy={6} rx={34} ry={10} fill={H.sh} />
      {Array.from({ length: n }, (_, i) => (
        <G key={i}>
          <Rect x={-34} y={-i * 12 - 6} width={68} height={12} fill={H.sh} />
          <Ellipse cx={0} cy={-i * 12 - 6} rx={34} ry={10} fill={H.lt} stroke={H.o} strokeWidth={1.5} />
        </G>
      ))}
      <Ellipse cx={0} cy={-(n - 1) * 12 - 6} rx={20} ry={5} fill={H.base} />
    </G>
  );
}

export function Trophy(p: At) {
  return (
    <G transform={at(p)}>
      <Path d="M10 0 H50 V26 C50 40 38 48 30 48 C22 48 10 40 10 26 Z" fill={H.lt} {...P} />
      <Path d="M10 6 H0 V16 C0 24 6 28 12 28 M50 6 H60 V16 C60 24 54 28 48 28" stroke={H.lt} strokeWidth={4} fill="none" />
      <Rect x={24} y={48} width={12} height={12} fill={H.sh} {...P} />
      <Rect x={14} y={60} width={32} height={8} rx={4} fill={H.base} {...P} />
    </G>
  );
}

export function Bulb(p: At) {
  return (
    <G transform={at(p)}>
      <Circle cx={0} cy={0} r={12} fill={H.lt} {...P} />
      <Rect x={-5} y={10} width={10} height={8} rx={2} fill={H.sh} {...P} />
      <Line x1={-18} y1={-10} x2={-25} y2={-15} stroke={H.lt} strokeWidth={3} strokeLinecap="round" />
      <Line x1={0} y1={-18} x2={0} y2={-27} stroke={H.lt} strokeWidth={3} strokeLinecap="round" />
      <Line x1={18} y1={-10} x2={25} y2={-15} stroke={H.lt} strokeWidth={3} strokeLinecap="round" />
    </G>
  );
}

export function Fork(p: At) {
  return (
    <Path
      d="M-16 -30 V0 Q-16 8 0 8 Q16 8 16 0 V-30 M0 -34 V8 M0 8 V60"
      stroke={H.lt}
      strokeWidth={4.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
      transform={at(p)}
    />
  );
}
