import Svg, { Path, Rect } from 'react-native-svg';
import { LOGO_COLORS, LOGO_PATH, LOGO_RADIUS, LOGO_SIZE } from '@/assets/logo';

type Props = {
  size?: number;
  background?: boolean;
};

export function Logo({ size = 120, background = true }: Props) {
  const [w, h] = LOGO_SIZE;
  return (
    <Svg width={size} height={(size * h) / w} viewBox={`0 0 ${w} ${h}`}>
      {background ? <Rect width={w} height={h} rx={LOGO_RADIUS} ry={LOGO_RADIUS} fill={LOGO_COLORS.bg} /> : null}
      <Path d={LOGO_PATH} fill={LOGO_COLORS.fg} fillRule="evenodd" />
    </Svg>
  );
}
