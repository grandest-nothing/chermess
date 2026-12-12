import { useEffect } from 'react';
import { StyleSheet } from 'react-native';
import Svg, { Circle, G, Line, Path, Rect } from 'react-native-svg';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import { Bishop, Herm, King, Knight, Pawn, Queen, Rook, T } from './Herm';

const board = Array.from({ length: 36 }, (_, i) => {
  const r = Math.floor(i / 6);
  const c = i % 6;
  return <Rect key={i} x={100 + c * 20} y={64 + r * 20} width={20} height={20} fill={(r + c) % 2 ? T.l : T.m} />;
});

const SCENES: (() => React.JSX.Element)[] = [
  // 1 Meet the board
  () => (
    <>
      <Rect x={100} y={184} width={120} height={8} rx={3} fill={T.d} />
      {board}
      <Herm x={8} y={46} rh={[94, 90]} />
    </>
  ),
  // 2 Rooks and bishops
  () => (
    <>
      <Rook x={112} y={44} s={1.5} />
      <Bishop x={176} y={66} s={1.4} />
      <Herm x={0} y={36} s={0.95} rh={[100, 74]} lh={[10, 100]} />
    </>
  ),
  // 3 Queen and king
  () => (
    <>
      <Queen x={108} y={36} s={1.3} />
      <King x={170} y={48} s={1.15} />
      <Herm x={0} y={46} s={0.9} rh={[98, 84]} />
    </>
  ),
  // 4 Knights and pawns
  () => (
    <>
      <Knight x={140} y={58} s={1.7} />
      <Pawn x={98} y={118} s={1} />
      <Herm x={0} y={50} s={0.95} rh={[96, 96]} />
    </>
  ),
  // 5 Capturing and value
  () => (
    <>
      <Rect x={148} y={62} width={8} height={108} rx={4} fill={T.m} />
      <Rect x={128} y={166} width={48} height={8} rx={4} fill={T.l} />
      <G transform="rotate(8 152 66)">
        <Rect x={96} y={62} width={112} height={7} rx={3.5} fill={T.l} />
      </G>
      <Line x1={96.5} y1={58} x2={80} y2={98} stroke={T.m} strokeWidth={2} />
      <Line x1={96.5} y1={58} x2={113} y2={98} stroke={T.m} strokeWidth={2} />
      <Path d="M78 98 H115 Q115 112 96.5 112 Q78 112 78 98 Z" fill={T.l} />
      <Pawn x={86.5} y={68} s={0.5} />
      <Line x1={207.5} y1={74} x2={191} y2={114} stroke={T.m} strokeWidth={2} />
      <Line x1={207.5} y1={74} x2={224} y2={114} stroke={T.m} strokeWidth={2} />
      <Path d="M189 114 H226 Q226 128 207.5 128 Q189 128 189 114 Z" fill={T.l} />
      <Knight x={194.5} y={81} s={0.55} />
      <Herm x={-12} y={62} s={0.85} rh={[96, 72]} />
    </>
  ),
  // 6 Check and mate
  () => (
    <>
      <King x={140} y={60} s={1.5} />
      <Line x1={150} y1={50} x2={140} y2={34} stroke={T.l} strokeWidth={4} strokeLinecap="round" />
      <Line x1={173} y1={44} x2={173} y2={26} stroke={T.l} strokeWidth={4} strokeLinecap="round" />
      <Line x1={196} y1={50} x2={206} y2={34} stroke={T.l} strokeWidth={4} strokeLinecap="round" />
      <Rect x={112} y={22} width={7} height={20} rx={3.5} fill={T.l} />
      <Circle cx={115.5} cy={50} r={4} fill={T.l} />
      <Herm x={8} y={52} lh={[6, 64]} rh={[94, 64]} />
    </>
  ),
  // 7 Special moves
  () => (
    <>
      <King x={100} y={72} s={1.1} />
      <Rook x={180} y={74} s={1.1} />
      <Path d="M122 66 C134 28 174 28 190 58" stroke={T.l} strokeWidth={4} fill="none" strokeLinecap="round" />
      <Path d="M190 64 L180 55 L194 52 Z" fill={T.l} />
      <Path d="M196 152 C180 184 138 184 122 156" stroke={T.l} strokeWidth={4} fill="none" strokeLinecap="round" />
      <Path d="M117 150 L130 152 L123 164 Z" fill={T.l} />
      <Herm x={0} y={52} s={0.95} rh={[92, 92]} />
    </>
  ),
  // 8 First checkmates
  () => (
    <>
      <G transform="translate(140 172) rotate(70)">
        <King x={-28} y={-91} s={1.3} />
      </G>
      <Line x1={83} y1={30} x2={83} y2={122} stroke={T.m} strokeWidth={4} strokeLinecap="round" />
      <Path d="M85 32 L125 44 L85 58 Z" fill={T.l} />
      <Herm x={-5} y={40} s={0.95} rh={[90, 52]} />
    </>
  ),
  // 9 Tactics starter
  () => (
    <>
      <Line x1={184} y1={126} x2={224} y2={170} stroke={T.l} strokeWidth={12} strokeLinecap="round" />
      <Circle cx={150} cy={90} r={48} fill={T.m} />
      <Circle cx={150} cy={90} r={48} stroke={T.l} strokeWidth={9} fill="none" />
      <Path d="M130 68 V94 Q130 104 150 104 Q170 104 170 94 V68 M150 68 V132" stroke={T.x} strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <Herm x={-6} y={52} s={0.95} rh={[100, 62]} />
    </>
  ),
  // 10 Your first match
  () => (
    <>
      <Rect x={104} y={156} width={126} height={10} rx={5} fill={T.m} />
      <Rect x={108} y={100} width={56} height={60} rx={10} fill={T.l} />
      <Rect x={170} y={100} width={56} height={60} rx={10} fill={T.l} />
      <Rect x={128} y={92} width={16} height={10} rx={4} fill={T.m} />
      <Rect x={190} y={92} width={16} height={10} rx={4} fill={T.m} />
      <Circle cx={136} cy={128} r={16} fill={T.d} />
      <Circle cx={198} cy={128} r={16} fill={T.d} />
      <Line x1={136} y1={128} x2={136} y2={116} stroke={T.x} strokeWidth={3} strokeLinecap="round" />
      <Line x1={198} y1={128} x2={208} y2={132} stroke={T.x} strokeWidth={3} strokeLinecap="round" />
      <Line x1={166} y1={36} x2={166} y2={96} stroke={T.m} strokeWidth={4} strokeLinecap="round" />
      <Path d="M168 36 L204 48 L168 60 Z" fill={T.l} />
      <Herm x={0} y={42} rh={[98, 100]} />
    </>
  ),
];

type Props = { unit: number; width: number; unitOffset: number; scrollY: SharedValue<number> };

export function UnitArt({ unit, width, unitOffset, scrollY }: Props) {
  const float = useSharedValue(0);
  useEffect(() => {
    float.value = withDelay(
      unit * 280,
      withRepeat(withTiming(1, { duration: 3200, easing: Easing.inOut(Easing.quad) }), -1, true),
    );
  }, [unit, float]);
  const a = useAnimatedStyle(() => {
    const par = Math.max(-50, Math.min(50, (scrollY.value - unitOffset) * 0.08));
    return { transform: [{ translateY: (float.value - 0.5) * 10 + par }] };
  });
  const Scene = SCENES[unit];
  if (!Scene) return null;
  const size = Math.min(250, width * 0.72);
  const left = unit % 2 === 0;
  return (
    <Animated.View
      pointerEvents="none"
      style={[styles.art, { width: size, height: (size * 200) / 240, top: 288 }, left ? { left: -6 } : { right: -6 }, a]}
    >
      <Svg width={size} height={(size * 200) / 240} viewBox="0 0 240 200">
        <Scene />
      </Svg>
    </Animated.View>
  );
}

const styles = StyleSheet.create({ art: { position: 'absolute' } });
