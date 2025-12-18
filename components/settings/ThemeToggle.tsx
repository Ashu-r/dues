import { useTheme } from '@/components/SettingsContext';
import { TextPrimary } from '@/components/ui';
import { useThemeColors } from '@/components/useThemeColor';
import { ThemePreference } from '@/utils/settings';
import { Ionicons } from '@expo/vector-icons';
import { Pressable, View } from 'react-native';

interface ThemeOption {
  value: ThemePreference;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
}

const THEME_OPTIONS: ThemeOption[] = [
  { value: 'light', label: 'Light', icon: 'sunny' },
  { value: 'system', label: 'System', icon: 'phone-portrait-outline' },
  { value: 'dark', label: 'Dark', icon: 'moon' },
];

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const colors = useThemeColors();

  const handleThemeChange = async (newTheme: ThemePreference) => {
    if (newTheme !== theme) {
      await setTheme(newTheme);
    }
  };

  return (
    <View
      className="flex-row overflow-hidden rounded-xl"
      style={{ backgroundColor: colors.cardBackground }}
    >
      {THEME_OPTIONS.map((option) => {
        const isActive = theme === option.value;

        return (
          <Pressable
            key={option.value}
            onPress={() => handleThemeChange(option.value)}
            className="flex-1 items-center justify-center px-3 py-3"
            style={[
              isActive && {
                backgroundColor: colors.backgroundHighlight,
                borderRadius: 10,
                margin: 3,
              },
              !isActive && { margin: 3 },
            ]}
          >
            <Ionicons
              name={option.icon}
              size={20}
              color={isActive ? '#fff' : colors.textSecondary}
              style={{ marginBottom: 4 }}
            />
            <TextPrimary
              className="text-xs font-medium"
              style={isActive && { color: '#fff' }}
            >
              {option.label}
            </TextPrimary>
          </Pressable>
        );
      })}
    </View>
  );
}
