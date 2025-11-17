import { Ionicons, MaterialCommunityIcons, MaterialIcons } from "@expo/vector-icons";

export type IoniconName = keyof typeof Ionicons.glyphMap;
export type MaterialCommunityIconName = keyof typeof MaterialCommunityIcons.glyphMap;
export type MaterialIconName = keyof typeof MaterialIcons.glyphMap;

export interface IconBaseProps {
  size?: number;
  color?: string;
}

export interface IoniconProps extends IconBaseProps {
  name?: IoniconName;
}

export interface MaterialCommunityIconProps extends IconBaseProps {
  name?: MaterialCommunityIconName;
}

export interface MaterialIconProps extends IconBaseProps {
  name?: MaterialIconName;
}
