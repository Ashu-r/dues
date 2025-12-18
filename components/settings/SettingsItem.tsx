import { View } from '@/components/Themed';
import { TextPrimary, TextSecondary } from '@/components/ui/Typography';
import { useThemeColors } from '@/components/useThemeColor';
import { Ionicons } from '@expo/vector-icons';
import { Pressable } from 'react-native';

/**
 * SettingsItem - A reusable settings row component
 * Provides consistent styling for settings menu items
 */
interface SettingsItemProps {
  /** Main title text */
  title: string;
  /** Optional subtitle/description text */
  subtitle?: string;
  /** Left icon element (use IconBox component) */
  leftIcon: React.ReactNode;
  /** Optional right element (e.g., toggle, value display) */
  rightElement?: React.ReactNode;
  /** Press handler */
  onPress?: () => void;
  /** Show chevron arrow on right (default: false) */
  showChevron?: boolean;
  /** Disable the item (default: false) */
  disabled?: boolean;
  /** Is this the last item in a group (removes bottom border) */
  isLast?: boolean;
}

export function SettingsItem({
  title,
  subtitle,
  leftIcon,
  rightElement,
  onPress,
  showChevron = false,
  disabled = false,
  isLast = false,
}: SettingsItemProps) {
  const colors = useThemeColors();

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || !onPress}
      className="flex-row items-center px-4 py-3"
      style={[
        !isLast && {
          borderBottomWidth: 1,
          borderBottomColor: colors.cardBorder,
        },
      ]}
      android_ripple={{ color: colors.listItemRipple }}
    >
      <View className="mr-3 bg-transparent">{leftIcon}</View>
      <View className="flex-1 bg-transparent">
        <TextPrimary className="text-base font-medium">{title}</TextPrimary>
        {subtitle && (
          <TextSecondary className="mt-0.5 text-sm">{subtitle}</TextSecondary>
        )}
      </View>
      {rightElement && (
        <View className="ml-3 bg-transparent">{rightElement}</View>
      )}
      {showChevron && (
        <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
      )}
    </Pressable>
  );
}
