import Svg, { Ellipse, Rect } from 'react-native-svg';

type Props = { size?: number };

export default function GoldCoinStackIcon({ size = 32 }: Props) {
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32" fill="none">
      <Ellipse cx="16" cy="24" rx="10" ry="3" fill="#D9A520" />
      <Rect x="6" y="18" width="20" height="5" rx="2.5" fill="#E3B12A" />
      <Rect x="8" y="13" width="16" height="5" rx="2.5" fill="#F4C430" />
      <Rect x="10" y="8" width="12" height="5" rx="2.5" fill="#F4C430" />
      <Rect x="11" y="9" width="10" height="2" rx="1" fill="#FFF8DC" opacity={0.5} />
    </Svg>
  );
}
