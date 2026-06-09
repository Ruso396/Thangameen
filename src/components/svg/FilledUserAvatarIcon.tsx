import Svg, { Circle, Path } from 'react-native-svg';

const AVATAR_ICON_FILL = '#7A0F24';

type Props = {
  size?: number;
  color?: string;
};

/**
 * Bold filled head-and-shoulders silhouette for premium profile avatars.
 */
export default function FilledUserAvatarIcon({
  size = 32,
  color = AVATAR_ICON_FILL,
}: Props) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx="12" cy="8.25" r="3.75" fill={color} />
      <Path
        d="M4.5 21.25C4.5 17.35 7.72 14.35 12 14.35C16.28 14.35 19.5 17.35 19.5 21.25V21.75C19.5 22.13 19.19 22.44 18.81 22.44H5.19C4.81 22.44 4.5 22.13 4.5 21.75V21.25Z"
        fill={color}
      />
    </Svg>
  );
}
