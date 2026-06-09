import Svg, { Circle, Ellipse, Path, Rect } from 'react-native-svg';

type Props = { width?: number; height?: number };

export default function HeroGoldBars({ width = 110, height = 100 }: Props) {
  return (
    <Svg width={width} height={height} viewBox="0 0 110 100" fill="none">
      <Circle cx="88" cy="22" r="14" fill="#E3B12A" opacity={0.35} />
      <Circle cx="95" cy="30" r="10" fill="#F4C430" opacity={0.3} />
      <Circle cx="82" cy="32" r="8" fill="#D9A520" opacity={0.25} />
      <Rect x="8" y="62" width="52" height="14" rx="2" fill="#D9A520" />
      <Rect x="10" y="62" width="48" height="4" rx="1" fill="#F4C430" opacity={0.5} />
      <Rect x="14" y="48" width="44" height="13" rx="2" fill="#E3B12A" />
      <Rect x="16" y="48" width="40" height="4" rx="1" fill="#F4C430" opacity={0.5} />
      <Rect x="20" y="34" width="36" height="13" rx="2" fill="#F4C430" />
      <Rect x="22" y="34" width="32" height="4" rx="1" fill="#FFF8DC" opacity={0.45} />
      <Rect x="28" y="20" width="28" height="13" rx="2" fill="#F4C430" />
      <Path d="M30 20L42 10L54 20" fill="#F4C430" />
      <Path d="M32 18L42 12L50 18" fill="#FFF8DC" opacity={0.4} />
      <Ellipse cx="42" cy="78" rx="30" ry="4" fill="#000" opacity={0.12} />
    </Svg>
  );
}
