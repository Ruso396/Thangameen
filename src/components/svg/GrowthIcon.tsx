import Svg, { Path } from 'react-native-svg';

type Props = { size?: number; color?: string; isActive?: boolean };

export default function GrowthIcon({ size = 20, color = '#8B1E2D' }: Props) {
  return (
    <Svg width={size} height={size} viewBox="0 0 20 20" fill="none">
      <Path
        d="M2 16L7 10L11 13L18 4"
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M13 4H18V9"
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}
