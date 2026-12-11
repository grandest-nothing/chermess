export type PieceType = 'P' | 'N' | 'B' | 'R' | 'Q' | 'K';
export type PieceColor = 'w' | 'b';
export type PieceRole = 'hi' | 'hole';

export type PieceDetail =
  | { kind: 'ellipse'; cx: number; cy: number; rx: number; ry: number; role: PieceRole }
  | { kind: 'path'; d: string; role: PieceRole };

export type PieceShape = { silhouette: string; details: PieceDetail[] };

export type PiecePalette = {
  fill: string;
  edge: string;
  shade: string;
  hi: string;
  hole: string;
};

export const PALETTES: Record<PieceColor, PiecePalette> = {
  w: { fill: '#E4DEFC', edge: '#E4DEFC', shade: '#BAB0E8', hi: '#FFFFFF', hole: '#968AD2' },
  b: { fill: '#545064', edge: '#9E9AB4', shade: '#3E3A4E', hi: '#888498', hole: '#282436' },
};

export const PIECE_NAMES: Record<PieceType, string> = {
  P: 'pawn',
  N: 'knight',
  B: 'bishop',
  R: 'rook',
  Q: 'queen',
  K: 'king',
};

// All shapes use a 100 x 100 viewBox. The base sits at y = 87.
export const PIECE_SHAPES: Record<PieceType, PieceShape> = {
  P: {
    silhouette: 'M61.4 32.5 L60.3 28.9 L58.6 26.4 L55.8 24.0 L52.2 22.7 L48.5 22.6 L44.9 23.7 L41.9 25.9 L40.0 28.2 L38.7 31.8 L38.7 36.2 L40.4 40.4 L43.5 43.5 L37.5 45.0 L35.8 46.1 L35.0 47.2 L35.3 48.4 L36.1 49.2 L39.8 50.8 L33.2 78.0 L31.2 78.3 L30.1 79.9 L30.1 85.1 L31.2 86.7 L32.5 87.0 L67.5 87.0 L68.8 86.7 L69.7 85.8 L70.0 84.5 L69.9 79.9 L68.8 78.3 L66.8 78.0 L60.2 50.8 L63.9 49.2 L64.7 48.4 L65.0 47.2 L64.2 46.1 L62.5 45.0 L56.5 43.5 L59.1 41.0 L60.6 38.4 L61.4 35.5 Z',
    details: [{ kind: 'ellipse', cx: 50, cy: 31, rx: 4, ry: 4, role: 'hi' }],
  },
  R: {
    silhouette: 'M31.9 14.1 L30.7 14.7 L30.0 16.5 L30.1 40.1 L30.7 41.3 L31.9 41.9 L36.1 42.0 L36.1 50.1 L37.2 51.7 L39.5 52.0 L33.2 78.0 L31.2 78.3 L30.1 79.9 L30.0 84.5 L30.3 85.8 L31.2 86.7 L32.5 87.0 L67.5 87.0 L68.8 86.7 L69.9 85.1 L69.9 79.9 L68.8 78.3 L66.8 78.0 L60.5 52.0 L62.8 51.7 L63.9 50.1 L63.9 42.0 L68.1 41.9 L69.3 41.3 L69.9 40.1 L70.0 16.5 L69.7 15.2 L68.8 14.3 L67.5 14.0 L62.5 14.0 L61.2 14.3 L60.1 15.9 L60.0 22.0 L55.0 22.0 L55.0 16.5 L54.3 14.7 L52.5 14.0 L46.9 14.1 L45.7 14.7 L45.1 15.9 L45.0 22.0 L40.0 22.0 L40.0 16.5 L39.3 14.7 L37.5 14.0 Z',
    details: [{ kind: 'ellipse', cx: 50, cy: 30, rx: 12, ry: 3, role: 'hole' }],
  },
  K: {
    silhouette: 'M49.9 26.4 L47.8 24.5 L44.5 22.8 L40.9 22.0 L37.3 22.3 L33.8 23.5 L30.8 25.7 L28.4 28.7 L26.7 32.2 L26.0 36.0 L26.1 39.0 L26.7 41.8 L28.4 45.3 L30.1 47.6 L32.2 49.5 L36.8 51.6 L44.5 60.0 L42.0 60.0 L36.3 78.0 L31.9 78.1 L30.3 79.2 L30.0 80.5 L30.1 85.1 L30.7 86.3 L32.5 87.0 L68.1 86.9 L69.3 86.3 L69.9 85.1 L70.0 80.5 L69.7 79.2 L68.1 78.1 L63.7 78.0 L58.0 60.0 L55.5 60.0 L63.2 51.6 L67.8 49.5 L69.9 47.6 L71.6 45.3 L73.3 41.8 L73.9 39.0 L74.0 36.0 L73.3 32.2 L71.6 28.7 L69.2 25.7 L66.2 23.5 L62.7 22.3 L59.1 22.0 L56.4 22.5 L53.0 24.0 Z',
    details: [{ kind: 'ellipse', cx: 50, cy: 62, rx: 10, ry: 4, role: 'hole' }],
  },
  Q: {
    silhouette: 'M50.0 10.0 L42.7 32.0 L36.3 32.0 L31.0 17.0 L27.5 32.0 L27.0 32.0 L27.3 32.7 L27.0 34.0 L27.8 34.0 L38.0 58.0 L42.4 58.0 L36.3 78.0 L31.9 78.1 L30.7 78.7 L30.1 79.9 L30.1 85.1 L30.7 86.3 L31.9 86.9 L67.5 87.0 L69.3 86.3 L69.9 85.1 L70.0 80.5 L69.3 78.7 L67.5 78.0 L63.7 78.0 L57.6 58.0 L62.0 58.0 L72.2 34.0 L73.0 34.0 L72.7 32.7 L73.0 32.0 L72.5 32.0 L69.0 17.0 L63.7 32.0 L57.3 32.0 Z',
    details: [
      { kind: 'path', d: 'M 34 32 A 16 11 0 0 0 66 32 Z', role: 'hole' },
      { kind: 'ellipse', cx: 50, cy: 58, rx: 4, ry: 4, role: 'hi' },
    ],
  },
  B: {
    silhouette: 'M54.0 13.5 L53.0 11.4 L51.3 10.2 L49.2 10.1 L47.4 11.0 L46.3 12.5 L46.0 14.3 L46.5 16.0 L47.6 17.2 L43.5 18.7 L39.7 21.6 L36.5 25.8 L34.3 30.9 L33.3 35.1 L33.0 39.5 L33.9 46.7 L35.3 50.8 L37.2 54.3 L39.7 57.4 L41.7 59.1 L36.3 78.0 L31.9 78.1 L30.7 78.7 L30.1 79.9 L30.1 85.1 L30.7 86.3 L31.9 86.9 L67.5 87.0 L69.3 86.3 L69.9 85.1 L70.0 80.5 L69.3 78.7 L68.1 78.1 L63.7 78.0 L58.3 59.1 L61.2 56.4 L64.1 52.0 L65.7 48.1 L66.9 42.4 L66.0 46.0 L52.0 30.0 L63.0 25.0 L61.2 22.6 L58.5 20.0 L55.5 18.2 L52.4 17.2 L53.7 15.5 Z',
    details: [{ kind: 'ellipse', cx: 43.5, cy: 31, rx: 3.5, ry: 5, role: 'hi' }],
  },
  N: {
    silhouette: 'M70.0 60.0 L68.0 34.0 L57.0 16.0 L50.0 16.0 L44.0 11.0 L40.0 20.0 L27.0 36.0 L33.0 44.0 L43.0 46.0 L37.0 60.0 L33.2 78.0 L31.2 78.3 L30.1 79.9 L30.0 84.5 L30.3 85.8 L31.2 86.7 L32.5 87.0 L67.5 87.0 L68.8 86.7 L69.9 85.1 L69.9 79.9 L68.8 78.3 L67.2 78.0 Z',
    details: [
      { kind: 'ellipse', cx: 48, cy: 29, rx: 3.2, ry: 3.2, role: 'hole' },
      { kind: 'ellipse', cx: 60, cy: 28, rx: 3, ry: 5, role: 'hi' },
    ],
  },
};
