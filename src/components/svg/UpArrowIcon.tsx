import Svg, { Path } from 'react-native-svg';

type Props = { size?: number; color?: string };

export default function UpArrowIcon({ size = 10, color = '#24A148' }: Props) {
  return (
    <Svg width={size} height={size} viewBox="0 0 10 10" fill="none">
      <Path d="M5 1L9 7H1L5 1Z" fill={color} />
    </Svg>
  );
}
