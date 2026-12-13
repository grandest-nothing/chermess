import { useEffect } from 'react';
import { Image, StyleSheet } from 'react-native';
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
import type { ImageSourcePropType } from 'react-native';
import { learnImages } from '@/content/learnImages';
import {
  Bishop,
  BigCrown,
  Bulb,
  Cloud,
  CoinStack,
  Fork,
  Herm,
  King,
  Knight,
  Ladder,
  Moon,
  Pawn,
  Queen,
  Rook,
  Shield,
  Spark,
  T,
  Tower,
  Trophy,
} from './Herm';

const board = Array.from({ length: 36 }, (_, i) => {
  const r = Math.floor(i / 6);
  const c = i % 6;
  return <Rect key={i} x={104 + c * 20} y={64 + r * 20} width={20} height={20} fill={(r + c) % 2 ? T.l : T.m} />;
});

const CONFETTI: [number, number, number, number][] = [
  [20, 30, 20, 0],
  [64, 14, -30, 1],
  [110, 36, 50, 0],
  [150, 12, 10, 1],
  [206, 26, -40, 0],
  [226, 70, 25, 1],
  [12, 90, -15, 1],
  [96, 80, 35, 0],
  [196, 110, -25, 1],
  [30, 150, 40, 0],
];

const SCENES: (() => React.JSX.Element)[][] = [
  // 1 Meet the board
  [
    () => (
      <>
        <Cloud x={120} y={10} s={0.7} />
        <Rect x={104} y={184} width={120} height={8} rx={3} fill={T.d} />
        {board}
        <Herm x={2} y={50} s={0.95} rh={[108, 92]} lh={[4, 40]} face="excited" />
        <Spark x={60} y={26} />
        <Spark x={226} y={40} s={0.7} />
      </>
    ),
    () => (
      <>
        <Moon x={44} y={40} s={1.2} />
        <Rect x={96} y={172} width={130} height={20} rx={4} fill={T.l} />
        <Rect x={106} y={152} width={110} height={20} rx={4} fill={T.m} />
        <Rect x={116} y={132} width={90} height={20} rx={4} fill={T.l} />
        <Line x1={205} y1={40} x2={205} y2={100} stroke={T.m} strokeWidth={4} strokeLinecap="round" />
        <Path d="M205 40 L235 50 L205 60 Z" fill={T.l} />
        <Herm x={116} y={26} s={0.8} rh={[112, 70]} face="proud" />
        <Spark x={30} y={110} />
        <Spark x={80} y={20} s={0.6} />
      </>
    ),
  ],
  // 2 Rooks and bishops
  [
    () => (
      <>
        <Cloud x={150} y={4} s={0.8} />
        <Rook x={112} y={44} s={1.5} />
        <Bishop x={176} y={66} s={1.4} />
        <Herm x={0} y={36} s={0.95} rh={[100, 74]} lh={[10, 100]} face="wink" />
        <Spark x={30} y={24} />
      </>
    ),
    () => (
      <>
        <Moon x={40} y={36} />
        <Tower x={150} y={24} s={1.05} />
        <Line x1={181} y1={24} x2={181} y2={2} stroke={T.m} strokeWidth={3} strokeLinecap="round" />
        <Path d="M181 2 L205 8 L181 14 Z" fill={T.l} />
        <Ladder x1={104} y1={184} x2={128} y2={56} n={7} />
        <Herm x={80} y={74} s={0.5} r={-8} rh={[112, 70]} lh={[8, 70]} face="determined" />
        <Spark x={90} y={24} s={0.7} />
        <Spark x={226} y={110} s={0.8} />
      </>
    ),
  ],
  // 3 Queen and king
  [
    () => (
      <>
        <Spark x={90} y={20} />
        <Queen x={108} y={36} s={1.3} />
        <King x={170} y={48} s={1.15} />
        <Herm x={0} y={46} s={0.9} rh={[98, 84]} face="surprised" />
      </>
    ),
    () => (
      <>
        <Herm x={71} y={10} s={0.9} lh={[-2, 50]} rh={[111, 50]} face="excited" />
        <BigCrown x={48} y={104} s={1.2} />
        <Spark x={30} y={50} s={1.2} />
        <Spark x={214} y={40} s={1.2} />
        <Spark x={200} y={150} s={0.7} />
        <Spark x={26} y={150} s={0.7} />
      </>
    ),
  ],
  // 4 Knights and pawns
  [
    () => (
      <>
        <Cloud x={20} y={10} s={0.8} />
        <Knight x={140} y={58} s={1.7} />
        <Pawn x={98} y={118} s={1} />
        <Herm x={0} y={50} s={0.95} rh={[96, 96]} face="happy" />
      </>
    ),
    () => (
      <G transform="rotate(-6 120 120)">
        <Line x1={14} y1={96} x2={70} y2={96} stroke={T.l} strokeWidth={4} strokeLinecap="round" />
        <Line x1={30} y1={118} x2={80} y2={118} stroke={T.m} strokeWidth={4} strokeLinecap="round" />
        <Line x1={10} y1={140} x2={66} y2={140} stroke={T.l} strokeWidth={4} strokeLinecap="round" />
        <Knight x={96} y={70} s={2} />
        <Herm x={120} y={14} s={0.55} lh={[2, 80]} rh={[108, 60]} face="shout" />
        <Spark x={30} y={50} />
        <Spark x={216} y={40} s={0.8} />
      </G>
    ),
  ],
  // 5 Capturing and value
  [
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
        <Herm x={-12} y={62} s={0.85} rh={[96, 72]} face="smug" />
        <Spark x={150} y={30} />
      </>
    ),
    () => (
      <>
        <Cloud x={14} y={14} s={0.8} />
        <CoinStack x={140} y={176} n={6} />
        <Herm x={100} y={12} s={0.7} lh={[-4, 40]} rh={[113, 40]} face="smug" />
        <Pawn x={72} y={20} s={0.5} />
        <Knight x={176} y={22} s={0.5} />
        <Spark x={40} y={110} />
        <Spark x={214} y={130} s={0.8} />
      </>
    ),
  ],
  // 6 Check and mate
  [
    () => (
      <>
        <King x={140} y={60} s={1.5} />
        <Line x1={150} y1={50} x2={140} y2={34} stroke={T.l} strokeWidth={4} strokeLinecap="round" />
        <Line x1={173} y1={44} x2={173} y2={26} stroke={T.l} strokeWidth={4} strokeLinecap="round" />
        <Line x1={196} y1={50} x2={206} y2={34} stroke={T.l} strokeWidth={4} strokeLinecap="round" />
        <Rect x={112} y={22} width={7} height={20} rx={3.5} fill={T.l} />
        <Circle cx={115.5} cy={50} r={4} fill={T.l} />
        <Herm x={8} y={52} lh={[6, 64]} rh={[94, 64]} face="worried" />
      </>
    ),
    () => (
      <>
        <King x={118} y={4} s={2.6} />
        <Rect x={30} y={30} width={7} height={20} rx={3.5} fill={T.l} />
        <Circle cx={33.5} cy={58} r={4} fill={T.l} />
        <Herm x={16} y={78} s={0.8} rh={[112, 80]} lh={[6, 90]} face="worried" />
        <Shield x={98} y={100} s={0.9} />
        <Cloud x={150} y={150} s={0.7} />
      </>
    ),
  ],
  // 7 Special moves
  [
    () => (
      <>
        <King x={100} y={72} s={1.1} />
        <Rook x={180} y={74} s={1.1} />
        <Path d="M122 66 C134 28 174 28 190 58" stroke={T.l} strokeWidth={4} fill="none" strokeLinecap="round" />
        <Path d="M190 64 L180 55 L194 52 Z" fill={T.l} />
        <Path d="M196 152 C180 184 138 184 122 156" stroke={T.l} strokeWidth={4} fill="none" strokeLinecap="round" />
        <Path d="M117 150 L130 152 L123 164 Z" fill={T.l} />
        <Herm x={0} y={52} s={0.95} rh={[92, 92]} face="happy" />
      </>
    ),
    () => (
      <>
        {[0, 1, 2, 3].map((i) => (
          <Rect key={i} x={40 + i * 40} y={170 - (i + 1) * 26} width={40} height={(i + 1) * 26 + 6} fill={i % 2 ? T.m : T.l} />
        ))}
        <Pawn x={46} y={106} s={0.6} />
        <Herm x={100} y={20} s={0.6} r={-14} lh={[-2, 40]} rh={[111, 40]} face="excited" />
        <BigCrown x={184} y={8} s={0.5} />
        <Spark x={170} y={14} />
        <Spark x={226} y={60} s={0.8} />
        <Spark x={90} y={20} s={0.6} />
      </>
    ),
  ],
  // 8 First checkmates
  [
    () => (
      <>
        <G transform="translate(140 172) rotate(70)">
          <King x={-28} y={-91} s={1.3} />
        </G>
        <Line x1={83} y1={30} x2={83} y2={122} stroke={T.m} strokeWidth={4} strokeLinecap="round" />
        <Path d="M85 32 L125 44 L85 58 Z" fill={T.l} />
        <Herm x={-5} y={40} s={0.95} rh={[90, 52]} face="proud" />
      </>
    ),
    () => (
      <>
        {CONFETTI.map(([x, y, r, k], i) => (
          <G key={i} transform={`translate(${x} ${y}) rotate(${r})`}>
            {k ? <Circle cx={0} cy={0} r={4} fill={T.x} /> : <Rect x={-6} y={-3} width={12} height={6} rx={2} fill={T.l} />}
          </G>
        ))}
        <Ellipse2 />
        <Herm x={36} y={40} s={0.95} lh={[-4, 40]} rh={[113, 40]} face="excited" />
        <Trophy x={158} y={96} s={1.3} />
      </>
    ),
  ],
  // 9 Tactics starter
  [
    () => (
      <>
        <Line x1={184} y1={126} x2={224} y2={170} stroke={T.l} strokeWidth={12} strokeLinecap="round" />
        <Circle cx={150} cy={90} r={48} fill={T.m} />
        <Circle cx={150} cy={90} r={48} stroke={T.l} strokeWidth={9} fill="none" />
        <Path d="M130 68 V94 Q130 104 150 104 Q170 104 170 94 V68 M150 68 V132" stroke={T.x} strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <Herm x={-6} y={52} s={0.95} rh={[100, 62]} face="surprised" />
      </>
    ),
    () => (
      <>
        <King x={140} y={20} s={0.6} />
        <Rook x={190} y={24} s={0.6} />
        <Fork x={172} y={104} s={1.5} />
        <Herm x={56} y={72} s={0.9} rh={[112, 84]} face="wink" />
        <Bulb x={92} y={44} s={1.1} />
        <Spark x={30} y={40} />
      </>
    ),
  ],
  // 10 Your first match
  [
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
        <Herm x={0} y={42} rh={[98, 100]} face="determined" />
      </>
    ),
    () => (
      <>
        <Line x1={0} y1={18} x2={240} y2={18} stroke={T.m} strokeWidth={3} />
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <Path key={i} d={`M${14 + i * 38} 18 L${36 + i * 38} 18 L${25 + i * 38} 42 Z`} fill={i % 2 ? T.m : T.l} />
        ))}
        <Knight x={134} y={62} s={1.7} />
        <Herm x={6} y={60} s={0.9} rh={[120, 70]} face="happy" />
        <Spark x={128} y={108} s={1.8} />
      </>
    ),
  ],
];

function Ellipse2() {
  return <Path d="M20 190 Q120 176 220 190 Q120 200 20 190 Z" fill={T.m} />;
}

type ArtProps = {
  Scene: () => React.JSX.Element;
  image?: ImageSourcePropType;
  width: number;
  left: boolean;
  top: number;
  delay: number;
  unitOffset: number;
  scrollY: SharedValue<number>;
};

function Art({ Scene, image, width, left, top, delay, unitOffset, scrollY }: ArtProps) {
  const float = useSharedValue(0);
  useEffect(() => {
    float.value = withDelay(
      delay,
      withRepeat(withTiming(1, { duration: 3200, easing: Easing.inOut(Easing.quad) }), -1, true),
    );
  }, [delay, float]);
  const a = useAnimatedStyle(() => {
    const par = Math.max(-50, Math.min(50, (scrollY.value - unitOffset - top) * 0.08));
    return { transform: [{ translateY: (float.value - 0.5) * 10 + par }] };
  });
  const size = Math.min(250, width * 0.72);
  const height = image ? size * 0.75 : (size * 200) / 240;
  return (
    <Animated.View
      pointerEvents="none"
      style={[styles.art, { width: size, height, top }, left ? { left: -6 } : { right: -6 }, a]}
    >
      {image ? (
        <Image source={image} resizeMode="contain" style={{ width: size, height, borderRadius: 24 }} />
      ) : (
        <Svg width={size} height={height} viewBox="0 0 240 200">
          <Scene />
        </Svg>
      )}
    </Animated.View>
  );
}

type Props = { unit: number; width: number; unitOffset: number; scrollY: SharedValue<number> };

export function UnitArt({ unit, width, unitOffset, scrollY }: Props) {
  const pair = SCENES[unit];
  if (!pair) return null;
  const left = unit % 2 === 0;
  return (
    <>
      <Art
        Scene={pair[0]}
        image={learnImages[`${unit}a`]}
        width={width}
        left={left}
        top={120}
        delay={unit * 280}
        unitOffset={unitOffset}
        scrollY={scrollY}
      />
      <Art
        Scene={pair[1]}
        image={learnImages[`${unit}b`]}
        width={width}
        left={!left}
        top={580}
        delay={unit * 280 + 900}
        unitOffset={unitOffset}
        scrollY={scrollY}
      />
    </>
  );
}

const styles = StyleSheet.create({ art: { position: 'absolute' } });
