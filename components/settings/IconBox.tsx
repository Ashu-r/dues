import { View } from '@/components/Themed';
import { useColorScheme } from '@/components/useColorScheme';
import { Ionicons } from '@expo/vector-icons';

/**
 * IconBox - A themed icon wrapper for consistent styling in settings
 * Provides automatic light/dark mode icon background and color switching
 */
interface IconBoxProps {
  /** Icon name from Ionicons */
  name: keyof typeof Ionicons.glyphMap;
  /** Background color for light mode */
  bgLight: string;
  /** Background color for dark mode */
  bgDark: string;
  /** Icon color for light mode */
  iconLight: string;
  /** Icon color for dark mode */
  iconDark: string;
  /** Icon size (default: 20) */
  size?: number;
}

export function IconBox({
  name,
  bgLight,
  bgDark,
  iconLight,
  iconDark,
  size = 20,
}: IconBoxProps) {
  const currentScheme = useColorScheme();
  const isDark = currentScheme === 'dark';

  return (
    <View
      className="h-9 w-9 items-center justify-center rounded-lg"
      style={{ backgroundColor: isDark ? bgDark : bgLight }}
    >
      <Ionicons name={name} size={size} color={isDark ? iconDark : iconLight} />
    </View>
  );
}
