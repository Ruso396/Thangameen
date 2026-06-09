import Svg, { Circle, Path } from 'react-native-svg';

type Props = { size?: number; color?: string };

export default function ShoppingCartIcon({ size = 20, color = '#8B1E2D' }: Props) {
  return (
    <Svg width={size} height={size} viewBox="0 0 20 20" fill="none">
      <Path
        d="M2 2H4L6.5 13H15L17 6H5.5"
        stroke={color}
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Circle cx="7.5" cy="16" r="1.5" fill={color} />
      <Circle cx="14" cy="16" r="1.5" fill={color} />
    </Svg>
  );
}
