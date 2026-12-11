import Svg, { ClipPath, Defs, Ellipse, Path, Rect } from 'react-native-svg';
import { PALETTES, PIECE_SHAPES, type PieceColor, type PieceType } from '@/assets/pieces/pieceData';

type Props = {
  type: PieceType;
  color: PieceColor;
  size: number;
  showShadow?: boolean;
};

export function PieceSvg({ type, color, size, showShadow = true }: Props) {
  const shape = PIECE_SHAPES[type];
  const pal = PALETTES[color];
  const clipId = `clip-${color}${type}`;
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      <Defs>
        <ClipPath id={clipId}>
          <Path d={shape.silhouette} />
        </ClipPath>
      </Defs>
      {showShadow ? <Ellipse cx={50} cy={89} rx={23} ry={4.5} fill="#0E0622" opacity={0.45} /> : null}
      <Path d={shape.silhouette} fill={pal.edge} stroke={pal.edge} strokeWidth={3} strokeLinejoin="round" />
      <Path d={shape.silhouette} fill={pal.fill} />
      <Rect x={0} y={66} width={100} height={34} fill={pal.shade} clipPath={`url(#${clipId})`} />
      {shape.details.map((d, i) =>
        d.kind === 'ellipse' ? (
          <Ellipse key={i} cx={d.cx} cy={d.cy} rx={d.rx} ry={d.ry} fill={pal[d.role]} />
        ) : (
          <Path key={i} d={d.d} fill={pal[d.role]} />
        ),
      )}
    </Svg>
  );
}
