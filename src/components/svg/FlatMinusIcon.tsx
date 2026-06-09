import Svg, { Path } from 'react-native-svg';

type Props = { size?: number; color?: string };

export default function FlatMinusIcon({ size = 10, color = '#999999' }: Props) {
  const height = Math.max(2, Math.round(size * 0.2));
  const y = (size - height) / 2;

  return (
    <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} fill="none">
      <Path
        d={`M1 ${y} H${size - 1}`}
        stroke={color}
        strokeWidth={height}
        strokeLinecap="round"
      />
    </Svg>
  );
}
