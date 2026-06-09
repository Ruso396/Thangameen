import Svg, { Circle, Path } from 'react-native-svg';

type Props = { size?: number; color?: string; isActive?: boolean };

export default function PeopleIcon({ size = 28, color = '#8B1E2D' }: Props) {
  return (
    <Svg width={size} height={size} viewBox="0 0 28 28" fill="none">
      <Circle cx="10" cy="9" r="3.5" stroke={color} strokeWidth={1.5} />
      <Path
        d="M4 22C4 18.5 6.5 16 10 16C13.5 16 16 18.5 16 22"
        stroke={color}
        strokeWidth={1.5}
        strokeLinecap="round"
      />
      <Circle cx="19" cy="10" r="2.5" stroke={color} strokeWidth={1.4} />
      <Path
        d="M15 22C15 19.5 16.8 18 19.5 18C21.5 18 23 19 24 21"
        stroke={color}
        strokeWidth={1.4}
        strokeLinecap="round"
      />
    </Svg>
  );
}
