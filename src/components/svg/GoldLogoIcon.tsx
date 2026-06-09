import Svg, { Path, Rect } from 'react-native-svg';

type Props = { size?: number };

export default function GoldLogoIcon({ size = 36 }: Props) {
  const h = size;
  const w = size * 0.85;
  return (
    <Svg width={w} height={h} viewBox="0 0 34 40" fill="none">
      <Rect x="4" y="28" width="26" height="8" rx="1.5" fill="#E3B12A" stroke="#D9A520" strokeWidth={0.5} />
      <Rect x="6" y="20" width="22" height="7" rx="1.5" fill="#F4C430" stroke="#E3B12A" strokeWidth={0.5} />
      <Rect x="8" y="12" width="18" height="7" rx="1.5" fill="#F4C430" stroke="#E3B12A" strokeWidth={0.5} />
      <Path d="M10 12L17 6L24 12" fill="#F4C430" stroke="#E3B12A" strokeWidth={0.5} />
      <Path d="M12 10L17 7L22 10" fill="#FFF8DC" opacity={0.4} />
    </Svg>
  );
}
