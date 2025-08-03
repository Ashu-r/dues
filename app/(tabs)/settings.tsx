import { Text, View } from '@/components/Themed';
import { Button } from '@/components/ui';
import { useColorScheme } from '@/components/useColorScheme';
import { useEffect, useState } from 'react';
import { Alert, Appearance } from 'react-native';

export default function Tab() {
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
    </View>
  );
}
