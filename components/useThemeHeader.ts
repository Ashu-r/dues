import { useNavigation } from 'expo-router';
import { useLayoutEffect } from 'react';
import { useThemeColors } from './useThemeColor';

export function useThemeHeader(title?: string) {
  const navigation = useNavigation();
  const colors = useThemeColors();

  useLayoutEffect(() => {
    navigation.setOptions({
      headerStyle: { backgroundColor: colors.headerBackground },
      headerTintColor: colors.headerTint,
      ...(title && { title }),
    });
  }, [navigation, colors, title]);

  // Return a function to update title dynamically
  const setTitle = (newTitle: string) => {
    navigation.setOptions({ title: newTitle });
  };

  return { setTitle };
}
