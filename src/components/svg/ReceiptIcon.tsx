import Svg, { Path } from 'react-native-svg';

type Props = {
  size?: number;
  color?: string;
  isActive?: boolean;
};

export default function ReceiptIcon({
  size = 24,
  color = '#AAAAAA',
  isActive = false,
}: Props) {
  if (isActive) {
    return (
      <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <Path
          d="M6 3H18L20 5V21L18 19L16 21L14 19L12 21L10 19L8 21L6 19V3Z"
          fill={color}
        />
        <Path
          d="M9 8H15M9 12H15M9 16H12"
          stroke="#FFFFFF"
          strokeWidth={1.5}
          strokeLinecap="round"
          fill="none"
        />
      </Svg>
    );
  }

  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M6 3H18L20 5V21L18 19L16 21L14 19L12 21L10 19L8 21L6 19V3Z"
        stroke={color}
        strokeWidth={1.8}
        strokeLinejoin="round"
        fill="none"
      />
      <Path
        d="M9 8H15M9 12H15M9 16H12"
        stroke={color}
        strokeWidth={1.5}
        strokeLinecap="round"
        fill="none"
      />
    </Svg>
  );
}
