import { Text, View } from '@/components/Themed';
import { Button } from '@/components/ui';
import { useColorScheme } from '@/components/useColorScheme';
import { useThemeColors } from '@/components/useThemeColor';
import { useEffect, useState } from 'react';
import { Alert, Appearance } from 'react-native';

export default function Tab() {
  const colors = useThemeColors();
  const currentScheme = useColorScheme();
  const [isDark, setIsDark] = useState(currentScheme === 'dark');

  useEffect(() => {
    setIsDark(currentScheme === 'dark');
  }, [currentScheme]);

  const toggleTheme = () => {
    const newScheme = isDark ? 'light' : 'dark';
    Appearance.setColorScheme(newScheme);
    setIsDark(!isDark);

    Alert.alert(
      'Theme Changed',
      `Switched to ${newScheme} mode. Note: Some changes might require an app restart to take full effect.`,
      [{ text: 'OK' }],
    );
  };

  return (
    <View className="flex-1 p-4">
      <Text className="mb-6 text-center text-2xl font-bold">Settings</Text>

      <View className="mb-4 rounded-lg bg-gray-100 p-4 dark:bg-gray-800">
        <Text className="mb-2 text-lg font-semibold">Theme</Text>
        <Text className="mb-4 text-gray-600 dark:text-gray-300">
          Current theme: {isDark ? 'Dark' : 'Light'}
        </Text>

        <Button
          title={`Switch to ${isDark ? 'Light' : 'Dark'} Mode`}
          variant="primary"
          onPress={toggleTheme}
        />
      </View>

      <View className="mb-4 rounded-lg bg-gray-100 p-4 dark:bg-gray-800">
        <Text className="mb-2 text-lg font-semibold">Color Preview</Text>
        <Text className="mb-2 text-gray-600 dark:text-gray-300">
          Header background: {colors.headerBackground}
        </Text>
        <Text className="text-gray-600 dark:text-gray-300">
          Header text: {colors.headerTint}
        </Text>

        <View
          className="mt-3 h-12 rounded"
          style={{ backgroundColor: colors.headerBackground }}
        >
          <Text
            className="leading-12 text-center text-lg font-bold"
            style={{ color: colors.headerTint }}
          >
            Header Preview
          </Text>
        </View>
      </View>
    </View>
  );
}
