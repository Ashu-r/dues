import { useThemeColors } from '@/components/useThemeColor';
import { Ionicons } from '@expo/vector-icons';
import { Drawer } from 'expo-router/drawer';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { useSettings } from '@/components/SettingsContext';
import { Redirect } from 'expo-router';

export default function DrawerLayout() {
  const colors = useThemeColors();

  const { hasLanguageBeenSelected, hasCurrencyBeenSelected, isLoading } =
    useSettings();

  if (!isLoading && (!hasLanguageBeenSelected || !hasCurrencyBeenSelected)) {
    return <Redirect href="/setup" />;
  }

  return (
    <GestureHandlerRootView
      style={{ flex: 1, backgroundColor: colors.screenBackground }}
    >
      <Drawer
        screenOptions={{
          headerStyle: {
            backgroundColor: colors.headerBackground,
          },
          headerTintColor: colors.headerTint,
          headerTitleStyle: {
            fontWeight: 'bold',
          },
          drawerActiveTintColor: colors.tint,
          drawerInactiveTintColor: colors.text,
          drawerStyle: {
            backgroundColor: colors.background,
            width: 240,
          },
          sceneStyle: {
            backgroundColor: colors.screenBackground,
          },
        }}
      >
        <Drawer.Screen
          name="(tabs)"
          options={{
            drawerLabel: 'Home',
            headerShown: false,
            drawerIcon: ({ color, size }) => (
              <Ionicons name="home-outline" size={size} color={color} />
            ),
          }}
        />
        <Drawer.Screen
          name="settings/index"
          options={{
            drawerLabel: 'Settings',
            headerTitle: 'Settings',
            drawerIcon: ({ color, size }) => (
              <Ionicons name="settings-outline" size={size} color={color} />
            ),
          }}
        />
      </Drawer>
    </GestureHandlerRootView>
  );
}
