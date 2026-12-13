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
export const GearIcon = (p: P) => (
  <Icon
    {...p}
    d="M10.3 2h3.4l.5 2.6c.6.2 1.2.5 1.7.9l2.5-.9 1.7 2.9-2 1.7c.1.6.1 1.2 0 1.8l2 1.7-1.7 2.9-2.5-.9c-.5.4-1.1.7-1.7.9l-.5 2.6h-3.4l-.5-2.6c-.6-.2-1.2-.5-1.7-.9l-2.5.9-1.7-2.9 2-1.7a5 5 0 0 1 0-1.8l-2-1.7 1.7-2.9 2.5.9c.5-.4 1.1-.7 1.7-.9zM12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7z"
  />
);
