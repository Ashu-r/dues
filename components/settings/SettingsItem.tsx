import { View } from '@/components/Themed';
import { useThemeColors } from '@/components/useThemeColor';
import { Ionicons } from '@expo/vector-icons';
import { Pressable, Text } from 'react-native';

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
        <Text
          className="text-base font-medium"
          style={{ color: colors.textPrimary }}
        >
          {title}
        </Text>
        {subtitle && (
          <Text
            className="mt-0.5 text-sm"
            style={{ color: colors.textSecondary }}
          >
            {subtitle}
          </Text>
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
