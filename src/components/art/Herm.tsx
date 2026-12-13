import { Circle, Ellipse, G, Line, Path, Rect } from 'react-native-svg';

// Tones of one violet hue for scenery, so the artwork stays monochrome on the deep purple background.
export const T = { d: '#1F1240', m: '#2B1A57', l: '#3A2573', x: '#4C3590', w: '#7A63C6' } as const;

// Colors taken from the reference sheet (docs/HERM_STYLE.md). Herm and the chess pieces use these.
const H = {
  o: '#20184D',
  sh: '#584E94',
  body: '#453C7A',
  base: '#8075C1',
  lt: '#978FC8',
  rim: '#B0A9DF',
  bl: '#B0A9DF',
  pale: '#D0CBEF',
  eye: '#2D255B',
  glint: '#FBF9FE',
} as const;

const OUT = { stroke: H.o, strokeWidth: 4, strokeLinejoin: 'round' } as const;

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

// Herm's head, body, plume, crest and tail, traced from the reference sheet (cheering panel).
// Coordinates are in the trace's own pixel space (about 360 by 342). The face is left blank so each expression can draw its own.
const PARTS: [string, string][] = [
  ['#20184D', 'M171 338l-73 0l-2 -6l1 -2l3 1l-4 -10l0 -7l2 -13l0 -3l-8 -6l6 -4l9 2l9 6l4 8l5 -6l7 8l9 2l-3 -18l-8 0l-7 -2l-6 -6l-8 -2l-10 -4l-9 -8l-8 2l-10 -13l-7 -3l-7 -8l-4 -6l2 -8l3 -4l4 -2l5 0l7 4l3 -4l4 0l4 4l0 9l14 9l0 4l2 2l9 4l7 0l2 -1l-13 -9l-11 -9l-10 -19l-6 -23l0 -22l2 -13l4 -15l8 -16l19 -21l13 -10l10 -6l12 -4l14 -3l0 -6l-4 -2l4 -6l-2 -7l-6 0l-8 4l-31 34l-12 8l-10 2l-13 0l-6 -2l-2 -1l2 -3l8 -2l-16 -2l-9 -6l-5 -4l-4 -12l0 -18l-2 -2l-5 0l-4 2l-12 10l-3 -1l0 -4l4 -13l11 -12l10 -4l14 0l5 2l6 6l4 10l0 8l5 4l8 0l9 -9l12 -17l-6 0l-2 -1l2 -5l4 -6l15 -12l13 -6l20 0l16 4l11 10l-1 -5l-6 -3l-4 -5l1 -3l5 0l17 6l9 9l4 8l2 17l-6 13l-6 6l4 7l-4 3l0 5l24 8l10 4l14 10l12 12l8 11l6 13l6 14l2 16l0 24l-4 18l-12 22l-24 19l2 1l7 0l11 -4l0 -6l14 -9l0 -8l4 -5l5 0l3 4l7 -4l8 0l3 4l2 8l-4 9l-4 5l-8 4l-12 16l-7 -4l-11 8l-17 6l-1 4l-7 4l-12 0l-1 11l-4 7l-12 14l1 6l-33 0z'],
  ['#453C7A', 'M221 210l-9 0l-4 -2l0 -3l12 -5l0 3l-2 2l4 4zM145 210l-8 0l-5 -2l0 -4l4 -2l9 0l-1 3l4 4zM189 228l-10 -4l-12 4l-3 -5l0 -5l16 2l11 -2l1 1l0 5zM113 274l-6 -2l-10 -4l-3 -4l4 -8l6 4l2 5zM246 274l-2 -1l6 -6l2 -7l7 -4l5 8zM185 326l-13 0l-15 -4l-11 -11l-4 -7l12 -2l10 -8l4 8l7 8l4 0l9 -8l5 -8l4 6l6 2l11 2l-2 6l-8 8l-11 6zM165 338l-12 0l1 -9l11 5z'],
  ['#584E94', 'M89 112l-8 0l-3 -2l7 -2l3 -4l0 -2l-22 -2l-8 -4l-6 -5l-4 -10l2 -15l0 -4l-3 -2l-9 -2l-6 4l-7 6l-1 -1l10 -9l6 -4l8 0l4 3l2 4l0 13l4 8l9 6l16 2l14 -8l7 -7l16 -26l13 -9l7 -2l12 0l7 2l9 7l4 4l-3 5l-7 -2l-5 8l-12 4l-9 6l-12 17l-14 13l-10 6zM169 86l-3 -3l-1 -5l3 3zM188 86l-2 -1l2 -5l2 0l2 1zM167 118l-3 -6l1 -10l1 1l0 10l2 3zM181 122l-7 0l-5 -2l-1 -2l1 -2l6 4l10 0l-1 -2l4 -3l2 -3l-2 6zM137 258l-5 0l-1 -2l-2 2l-14 -6l-6 -6l-1 0l-2 -2l-2 0l-12 -14l-6 -11l2 -3l-2 0l-2 -2l2 -2l-2 -2l0 -1l-2 -6l0 -5l-2 -2l0 -21l2 0l0 -7l2 0l0 4l2 23l2 12l0 4l2 1l-2 2l2 1l8 15l9 10l7 4l-1 2l1 -2l12 6l12 4l-2 1l2 2zM184 266l-13 0l-1 -2l-16 0l-6 -2l-2 -2l-3 2l-1 -2l-4 0l2 -2l-2 -1l0 -2l9 -1l1 4l14 2l23 2l20 -4l4 -2l9 -2l21 -8l13 -10l8 -11l6 -12l4 -19l2 -23l2 -3l2 8l0 20l-2 12l-8 19l-8 10l-5 5l-1 0l0 1l-5 5l-19 10l-5 0l-1 2l-3 -2l-1 2l-2 0l-2 2l-4 -2l-1 2l-3 0l-3 2zM276 266l-2 0l2 -3l-2 -3l4 -5l5 -5l4 0l6 -4l6 -6l1 2l-2 4l-6 4l-7 4zM83 268l-5 -4l-8 -12l-10 -6l2 -2l3 4l9 2l12 12l-2 1l2 0l-1 3l-1 -1zM125 270l-5 -7l0 -3l8 8zM200 274l0 -4l-3 -2l15 -2l20 -6l-8 6l-1 0l-22 6zM157 270l-11 0l-12 -4l-1 0l-7 -5l33 7zM235 268l-3 -2l0 -3l4 -3l2 2zM166 286l-2 -1l2 -2l3 -1l3 -5l3 -9l5 0l2 3l0 3l7 8l3 1l-1 1l-2 0l-5 -3l-3 -5l-4 0l-7 8zM188 276l-2 -3l-1 -5l5 1zM224 274l-4 0l4 -4l4 2l-2 2l-1 -2zM142 280l-10 -6l6 -2l1 2l5 2zM214 280l-2 -1l2 -3l5 -2l1 3zM162 288l-16 -6l-2 -1l2 -3l7 2l1 2l2 0l1 2l5 0zM197 286l-3 0l0 -2l16 -6l0 4zM145 338l-21 0l8 -4l2 -3l-13 -3l-5 -6l12 2l16 -10l8 8l-2 11z'],
  ['#6E66A6', 'M176 60l-2 -1l2 -3l4 1l-1 3l-2 -2zM191 112l-1 -1l0 -4l0 -7l3 -4l1 2l0 12l-2 -2zM179 116l-6 -2l-3 -2l1 -8l1 7l1 1l8 2l5 -2l-3 2zM182 232l-8 0l1 -2l7 0zM273 266l-3 0l-2 -3l2 1l4 -4l2 3zM232 274l-4 -6l4 -4l0 2l4 2l-1 2l-1 -1l0 1zM155 278l-21 -11l4 -1l8 4l10 0l2 7zM168 278l-2 -1l2 -6l2 -3l0 5zM132 274l-2 -2l1 -2l7 3zM202 276l-2 -1l1 -3l11 -2l-3 4z'],
  ['#8075C1', 'M81 90l-12 -2l-9 -5l-6 -10l0 -13l-5 -6l-10 0l-6 4l-8 8l1 -7l6 -7l6 -6l10 -4l9 0l7 4l4 3l2 5l0 14l6 6l11 0l4 -2l7 -8l12 -17l8 -8l-2 -3l-2 0l-8 4l2 -5l11 -11l1 2l1 -2l6 -4l10 -2l14 -2l10 2l13 8l6 5l3 5l3 0l2 -3l-6 -11l-6 -6l2 0l10 2l6 4l8 10l2 10l0 10l-4 10l-6 -8l-3 0l-4 2l-1 -3l-3 -3l-11 2l-9 -10l-6 -4l-8 -2l-11 2l-12 6l-8 7l-12 22l-11 11zM181 114l-6 0l-3 -3l-2 -11l-4 -7l0 -1l-2 -1l2 -1l0 -6l4 1l-3 -7l-3 2l0 -9l-2 -6l3 -5l5 6l3 0l1 -6l2 0l1 -2l2 2l2 -4l1 2l1 8l7 -6l2 2l0 16l-4 2l-2 3l0 3l4 0l-2 6l2 0l0 1l-4 5l-2 13zM182 196l-8 0l-7 -4l-15 -18l-13 -8l-12 -4l-10 0l-13 4l-4 -14l-6 -10l10 -16l21 -18l18 -10l15 -4l-6 28l2 5l4 8l10 9l7 2l6 0l8 -4l9 -9l4 -7l0 -8l-4 -20l0 -3l2 -1l18 6l8 4l2 4l3 0l21 18l8 13l2 4l-6 10l-4 13l-14 -4l-15 2l-8 2l-5 4l-10 10l-8 10zM181 142l-6 0l-2 -2l-1 2l-10 -9l0 -1l-2 -6l0 -7l3 -17l1 12l2 4l6 4l11 0l4 -2l3 -5l2 -7l1 2l1 0l2 16l-6 11zM240 140l4 -2l2 -5l-2 -7l-2 -5l-8 -7l-7 -4l-10 2l-3 4l0 5l4 9l6 6l7 4zM215 246l-5 0l6 -12l8 -6l4 0l4 -2l1 0l3 -2l1 0l13 -12l6 -19l2 -16l0 -12l2 -3l0 -2l2 -1l-2 -2l2 -1l0 -1l2 -1l0 -3l3 -3l3 3l2 8l-4 5l-2 6l-2 29l-6 19l-6 8l-9 10l-1 -2l-2 4l-1 -2l-1 2l-8 4zM144 246l-12 -2l-14 -6l-1 -2l-1 2l-12 -11l-6 -9l-6 -18l-2 -30l-2 -8l-4 -3l2 -6l3 -3l3 1l4 7l-2 2l2 1l0 6l2 2l0 14l2 5l0 11l4 6l-2 1l2 1l6 9l7 6l5 2l1 2l1 0l4 2l1 0l2 2l1 -2l6 4l6 9l2 4zM215 254l-4 0l-1 -3l2 -1l11 -2l11 -4l9 -6l1 2l8 -9l8 -10l6 -21l2 -23l2 -5l-2 -1l5 -5l-3 8l-2 30l-2 10l-8 15l-15 15l-17 8zM145 254l-11 -2l-14 -4l-11 -8l-7 -7l-12 -18l-2 -11l-2 -22l2 -1l0 -3l2 18l-2 3l2 3l0 7l2 1l0 4l2 1l0 1l6 10l15 16l1 -2l3 4l21 6l4 0zM184 232l-2 -2l-10 2l-4 -3l7 -3l6 0l7 3zM89 264l-4 -2l-10 -12l-12 -4l-5 -7l-2 -6l6 -5l3 0l3 4l1 -2l1 3l0 1l2 0l-2 8l3 2l-1 -4l4 -6l0 -4l4 0l2 11l5 5l7 2l2 3l-4 7l0 1l-4 3zM268 264l-6 -11l3 -5l9 -6l2 -12l2 -2l2 1l2 7l2 2l0 5l1 1l1 -2l0 -4l-2 -2l2 -4l5 -2l1 -2l4 0l4 5l0 3l-4 7l-8 5l-6 2zM123 272l-8 -2l-5 -5l2 -1l-4 -1l10 -1l6 9zM235 272l-1 -1l5 -9l9 0l-6 8zM211 274l-1 -1l1 -3l1 1l0 -1l6 -1zM195 274l-3 0l1 -4l5 2zM136 286l-12 0l-4 -2l8 -6l2 -4l-2 -1l2 -1l12 8l0 3zM229 288l-10 -2l-5 -5l7 -5l1 2l4 -4l6 5l-1 1l1 0l2 2l2 0l-3 4l-2 0zM179 304l-4 -2l-7 -6l2 -1l-4 -5l0 -4l6 -4l6 -6l2 0l8 8l4 2l-4 10zM151 298l-11 -1l4 -8l1 -7l17 7l-3 5zM215 298l-12 -2l-4 -2l-5 -6l17 -6l1 8l4 6zM121 338l-14 0l3 -3l-8 -6l-4 -11l4 -16l-4 -10l9 2l5 5l4 9l5 6l1 -1l0 -8l1 -3l4 6l8 4l6 -2l3 3l-14 9l-14 -1l2 4l4 5l12 1l-7 5z'],
  ['#978FC8', 'M163 80l-1 -3l2 -7zM165 90l-3 -1l0 -7l2 -2l2 4zM191 90l-1 -1l0 -4l3 -5l1 5l-4 3zM87 182l-1 -1l-2 -17l4 8zM147 180l-9 -6l-11 -4l-15 2l-10 4l0 -3l6 -5l7 -2l14 0l7 2l6 4l1 2l1 -2l4 6zM204 184l-2 -2l9 -8l16 -8l13 0l14 6l0 4l-2 -1l1 -3l-3 2l-1 -2l-2 2l-9 -4l-14 2l-8 2zM182 204l-7 0l-9 -4l-6 -5l-4 -7l-8 -8l1 -2l4 4l1 2l2 2l0 2l6 6l5 4l1 -2l7 4l6 0l5 -2l1 0l1 -2l3 0l8 -8l1 0l-7 10zM191 258l-25 0l-15 -4l-1 -2l19 2l17 0l20 -2l-3 4zM163 276l-2 0l-1 -1l4 -3z'],
  ['#B0A9DF', 'M182 56l-8 -1l2 -1l4 0l2 1zM193 72l1 -9l-3 -5l2 0l1 3l0 8zM163 74l-1 -4l0 -10zM93 142l-1 -2l2 -1l-2 -1l8 -11l19 -19l21 -12l18 -5l0 3l-8 2l-13 4l-18 12l-17 17zM263 142l-13 -19l-13 -11l-20 -12l-18 -6l-3 -3l11 1l11 4l19 12l19 18l8 14zM192 134l0 -1l4 -8l-2 -21l2 4l2 18zM159 128l-1 -1l0 -1l-2 -2l0 -3l4 -15zM239 140l-6 0l-7 -2l-8 -9l-4 -6l0 -8l4 -3l11 0l11 8l4 7l0 8zM257 166l-1 -3l4 -10l6 -9l2 3l-6 5l0 1zM99 168l-3 -11l-6 -8l-1 -3l5 2l-2 1l2 1l0 1l4 5l2 7z'],
  ['#D0CBEF', 'M192 254l-27 0l-15 -4l-2 -11l-6 -9l-5 -4l-18 -6l-9 -10l-6 -15l-2 -18l12 -5l20 0l13 8l18 20l7 4l12 0l7 -4l18 -20l10 -6l7 -2l15 0l13 4l-2 20l-6 14l-9 10l-21 8l-6 9l-4 13z'],
];

const LX = 140;
const RX = 216;
const EY = 198;
const U = 14.5;

const eye = (cx: number, r = U) => (
  <G>
    <Circle cx={cx} cy={EY} r={r} fill={H.eye} />
    <Circle cx={cx - r * 0.33} cy={EY - r * 0.38} r={r * 0.36} fill={H.glint} />
    <Circle cx={cx + r * 0.38} cy={EY + r * 0.42} r={r * 0.18} fill={H.glint} />
  </G>
);
const arcUp = (cx: number) => (
  <Path d={`M${cx - 15} ${EY + 6} Q${cx} ${EY - 14} ${cx + 15} ${EY + 6}`} stroke={H.eye} strokeWidth={6} fill="none" strokeLinecap="round" />
);
const arcDown = (cx: number) => (
  <Path d={`M${cx - 15} ${EY - 4} Q${cx} ${EY + 12} ${cx + 15} ${EY - 4}`} stroke={H.eye} strokeWidth={6} fill="none" strokeLinecap="round" />
);
const brow = (x1: number, y1: number, x2: number, y2: number) => (
  <Line x1={x1} y1={y1} x2={x2} y2={y2} stroke={H.eye} strokeWidth={6} strokeLinecap="round" />
);
const blush = (
  <>
    <Ellipse cx={120} cy={232} rx={11} ry={6} fill={H.bl} opacity={0.7} />
    <Ellipse cx={236} cy={232} rx={11} ry={6} fill={H.bl} opacity={0.7} />
  </>
);
const smile = (
  <Path d="M164 222 Q178 236 192 222" stroke={H.eye} strokeWidth={5} fill="none" strokeLinecap="round" />
);

function FaceMarks({ face }: { face: Face }) {
  switch (face) {
    case 'excited':
      return (
        <>
          {blush}
          {eye(LX, 16)}
          {eye(RX, 16)}
          <Path d="M156 218 H200 Q200 250 178 250 Q156 250 156 218 Z" fill={H.eye} />
          <Ellipse cx={178} cy={243} rx={11} ry={5} fill={H.rim} />
        </>
      );
    case 'smug':
      return (
        <>
          {blush}
          {eye(LX)}
          {eye(RX)}
          <Rect x={LX - U - 1} y={EY - U - 1} width={2 * U + 2} height={U + 1} fill={H.pale} />
          <Rect x={RX - U - 1} y={EY - U - 1} width={2 * U + 2} height={U + 1} fill={H.pale} />
          <Line x1={LX - U} y1={EY} x2={LX + U} y2={EY} stroke={H.eye} strokeWidth={5} strokeLinecap="round" />
          <Line x1={RX - U} y1={EY} x2={RX + U} y2={EY} stroke={H.eye} strokeWidth={5} strokeLinecap="round" />
          <Path d="M162 230 Q180 236 196 220" stroke={H.eye} strokeWidth={5} fill="none" strokeLinecap="round" />
        </>
      );
    case 'worried':
      return (
        <>
          {eye(LX)}
          {eye(RX)}
          {brow(LX - 18, EY - 14, LX + 10, EY - 24)}
          {brow(RX + 18, EY - 14, RX - 10, EY - 24)}
          <Path d="M164 236 Q171 228 178 236 Q185 244 192 236" stroke={H.eye} strokeWidth={5} fill="none" strokeLinecap="round" />
          <Path d="M296 140 Q306 158 296 166 Q286 158 296 140 Z" fill={H.lt} stroke={H.o} strokeWidth={3} />
        </>
      );
    case 'shout':
      return (
        <>
          {eye(LX, 12)}
          {eye(RX, 12)}
          {brow(LX - 18, EY - 24, LX + 10, EY - 14)}
          {brow(RX + 18, EY - 24, RX - 10, EY - 14)}
          <Ellipse cx={178} cy={232} rx={18} ry={15} fill={H.eye} />
          <Ellipse cx={178} cy={240} rx={10} ry={6} fill={H.rim} />
        </>
      );
    case 'sleepy':
      return (
        <>
          {blush}
          {arcDown(LX)}
          {arcDown(RX)}
          <Ellipse cx={178} cy={232} rx={6} ry={5} fill={H.eye} />
        </>
      );
    case 'surprised':
      return (
        <>
          {eye(LX, 17)}
          {eye(RX, 17)}
          {brow(LX - 14, EY - 26, LX + 8, EY - 27)}
          {brow(RX + 14, EY - 26, RX - 8, EY - 27)}
          <Ellipse cx={178} cy={236} rx={8} ry={11} fill={H.eye} />
        </>
      );
    case 'determined':
      return (
        <>
          {eye(LX, 13.5)}
          {eye(RX, 13.5)}
          {brow(LX - 18, EY - 24, LX + 10, EY - 14)}
          {brow(RX + 18, EY - 24, RX - 10, EY - 14)}
          <Path d="M164 234 H192" stroke={H.eye} strokeWidth={5} strokeLinecap="round" />
        </>
      );
    case 'wink':
      return (
        <>
          {blush}
          {eye(LX)}
          {arcUp(RX)}
          {smile}
        </>
      );
    case 'proud':
      return (
        <>
          {blush}
          {arcUp(LX)}
          {arcUp(RX)}
          <Path d="M158 218 Q178 250 198 218" stroke={H.eye} strokeWidth={5} fill="none" strokeLinecap="round" />
        </>
      );
    default:
      return (
        <>
          {blush}
          {eye(LX)}
          {eye(RX)}
          {smile}
        </>
      );
  }
}

const boot = (cx: number) =>
  `M${cx - 27} 380 C${cx - 29} 366 ${cx - 22} 350 ${cx - 10} 348 H${cx + 12} C${cx + 26} 348 ${cx + 30} 366 ${cx + 28} 380 Q${cx + 28} 386 ${cx + 22} 386 H${cx - 21} Q${cx - 27} 386 ${cx - 27} 380 Z`;

const SC = 0.352;
const PIVOT: XY = [181 * SC, 200 * SC];

// Herm, traced from the reference sheet so he matches it: glossy helmet, horse-head crest, swooshing plume,
// collar, mitten hands, curled tail plume. Expressions are drawn on top. Boots and legs are drawn to match.
// Local size about 100 wide and 136 tall. r tilts him, flip mirrors him, shadow adds the soft ground oval.
// His arms are always raised, as in the reference cheering pose.
export function Herm({
  r = 0,
  flip = false,
  face = 'happy',
  shadow = false,
  ...p
}: At & { lh?: XY; rh?: XY; r?: number; flip?: boolean; face?: Face; shadow?: boolean }) {
  const { x = 0, y = 0, s = 1 } = p;
  return (
    <G
      transform={`translate(${x} ${y}) scale(${s}) translate(${PIVOT[0]} ${PIVOT[1]}) rotate(${r}) scale(${flip ? -1 : 1} 1) translate(${-PIVOT[0]} ${-PIVOT[1]}) scale(${SC})`}
    >
      {shadow ? <Ellipse cx={181} cy={390} rx={100} ry={13} fill={T.d} opacity={0.55} /> : null}
      <Rect x={142} y={318} width={18} height={34} rx={8} fill={H.body} />
      <Rect x={199} y={318} width={18} height={34} rx={8} fill={H.body} />
      <Path d={boot(151)} fill={H.base} {...OUT} />
      <Path d={boot(208)} fill={H.base} {...OUT} />
      <Rect x={133} y={338} width={36} height={13} rx={6} fill={H.sh} stroke={H.o} strokeWidth={3} />
      <Rect x={190} y={338} width={36} height={13} rx={6} fill={H.sh} stroke={H.o} strokeWidth={3} />
      {PARTS.map(([fill, d], i) => (
        <Path key={i} d={d} fill={fill} fillRule="evenodd" />
      ))}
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
