import Svg, { Path } from 'react-native-svg';

type Props = { size?: number; color?: string };

export default function RupeeIcon({ size = 20, color = '#8B1E2D' }: Props) {
  return (
    <Svg width={size} height={size} viewBox="0 0 20 20" fill="none">
      <Path
        d="M6 3H16M6 3H10C12.5 3 14 4.5 14 7C14 9.5 12.5 11 10 11H6M6 3V17M6 11H14M6 14H16"
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}
