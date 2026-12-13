import Svg, { Path } from 'react-native-svg';

type P = { size?: number; color: string };

function Icon({ d, size = 26, color, stroke }: P & { d: string; stroke?: boolean }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      {stroke ? (
        <Path d={d} stroke={color} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      ) : (
        <Path d={d} fill={color} fillRule="evenodd" />
      )}
    </Svg>
  );
}

export const RookIcon = (p: P) => (
  <Icon {...p} d="M5 20h14v2H5z M7 18l1-1V10.5l-2-1.5V3h3v2h2V3h2v2h2V3h3v6l-2 1.5V17l1 1z" />
);
export const PuzzleIcon = (p: P) => (
  <Icon
    {...p}
    d="M6 5h3a2.2 2.2 0 1 1 4.4 0H17v4a2.2 2.2 0 1 1 0 4.4V19H6v-5.6a2.2 2.2 0 0 0 0-4.4z"
  />
);
export const LearnIcon = (p: P) => (
  <Icon {...p} d="M4 5.5C6.5 4.5 9.5 4.5 12 6c2.5-1.5 5.5-1.5 8-.5V18c-2.5-1-5.5-1-8 .5-2.5-1.5-5.5-1.5-8-.5z" />
);
export const PodiumIcon = (p: P) => <Icon {...p} d="M3 13h5v8H3z M9.5 4h5v17h-5z M16 9h5v12h-5z" />;
export const FlameIcon = (p: P) => (
  <Icon {...p} d="M12 2c1 4 5 6 5 11a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-4-1-6 1-10z" />
);
export const CheckIcon = (p: P) => <Icon {...p} stroke d="M5 12.5l4.5 4.5L19 7.5" />;
export const PlayIcon = (p: P) => <Icon {...p} d="M8 5.5l11 6.5-11 6.5z" />;
export const LockIcon = (p: P) => (
  <Icon {...p} d="M7 10V8a5 5 0 0 1 10 0v2h1a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1v-9a1 1 0 0 1 1-1zm2 0h6V8a3 3 0 0 0-6 0z" />
);
export const CrownIcon = (p: P) => <Icon {...p} d="M4 18h16l1-10-5 4-4-7-4 7-5-4z M4 20h16v2H4z" />;
// Eight-tooth gear, drawn symmetric around (12, 12) so the hole is exactly centered.
export const GearIcon = (p: P) => (
  <Icon
    {...p}
    d="M9.75 4.74 L10.07 1.98 L13.93 1.98 L14.25 4.74 L15.55 5.28 L17.72 3.56 L20.44 6.28 L18.72 8.45 L19.26 9.75 L22.02 10.07 L22.02 13.93 L19.26 14.25 L18.72 15.55 L20.44 17.72 L17.72 20.44 L15.55 18.72 L14.25 19.26 L13.93 22.02 L10.07 22.02 L9.75 19.26 L8.45 18.72 L6.28 20.44 L3.56 17.72 L5.28 15.55 L4.74 14.25 L1.98 13.93 L1.98 10.07 L4.74 9.75 L5.28 8.45 L3.56 6.28 L6.28 3.56 L8.45 5.28 Z M12 8.4 a3.6 3.6 0 1 0 0 7.2 a3.6 3.6 0 1 0 0 -7.2 Z"
  />
);
