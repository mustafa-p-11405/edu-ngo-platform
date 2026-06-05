import type { LucideIcon } from "lucide-react-native";
import { colors } from "../constants/tokens";

interface IconProps {
  icon: LucideIcon;
  size?: number;
  color?: string;
  strokeWidth?: number;
}

export function Icon({
  icon: LucideIconComponent,
  size = 24,
  color = colors.text.primary,
  strokeWidth = 1.5,
}: IconProps) {
  return <LucideIconComponent size={size} color={color} strokeWidth={strokeWidth} />;
}
