import FontAwesome from '@expo/vector-icons/FontAwesome';
import {
  DarkTheme,
  DefaultTheme,
  ThemeProvider,
} from '@react-navigation/native';
import { useMigrations } from 'drizzle-orm/expo-sqlite/migrator';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { View } from 'react-native';
import 'react-native-reanimated';

import { AnimatedSplashScreen } from '@/components/AnimatedSplashScreen';

import migrations from '../drizzle/migrations';

import { ToastProvider } from '@/components/ui';
import { useColorScheme } from '@/components/useColorScheme';
import { useThemeColors } from '@/components/useThemeColor';
import db from '@/drizzle/db';

import { SettingsProvider, useSettings } from '@/components/SettingsContext';
import Colors from '@/constants/Colors';
import logger from '@/utils/logger';
import SpaceMono from '../assets/fonts/SpaceMono-Regular.ttf';

export {
  // Catch any errors thrown by the Layout component.
  ErrorBoundary,
} from 'expo-router';

export const unstable_settings = {
  // Ensure that reloading on `/modal` keeps a back button present.
  // initialRouteName: '(drawer)',
};

// Prevent the splash screen from auto-hiding before asset loading is complete.
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [appIsReady, setAppIsReady] = useState(false);
  const [splashAnimationComplete, setSplashAnimationComplete] = useState(false);

  const [fontsLoaded, fontError] = useFonts({
    SpaceMono,
    ...FontAwesome.font,
  });

  const { success: migrationSuccess, error: migrationError } = useMigrations(
    db,
    migrations,
  );

  useEffect(() => {
    if (fontError) throw fontError;
  }, [fontError]);

  // Determine when app is ready
  useEffect(() => {
    if (fontsLoaded && migrationSuccess) {
      setAppIsReady(true);
    }
  }, [fontsLoaded, migrationSuccess]);

  // Hide native splash when our custom animated splash is visible
  useEffect(() => {
    if (appIsReady) {
      SplashScreen.hideAsync();
    }
  }, [appIsReady]);

  const onSplashAnimationComplete = useCallback(() => {
    setSplashAnimationComplete(true);
  }, []);

  if (migrationError) {
    logger.error(migrationError);
    return null;
  }

  if (!fontsLoaded) {
    return null;
  }

  return (
    <SettingsProvider>
      <ToastProvider>
        <RootLayoutNav />
        {!splashAnimationComplete && (
          <AnimatedSplashScreen
            isReady={appIsReady}
            onAnimationComplete={onSplashAnimationComplete}
          />
        )}
      </ToastProvider>
    </SettingsProvider>
  );
}

function RootLayoutNav() {
  const colorScheme = useColorScheme();
  const colors = useThemeColors();
  const { isLoading, hasLanguageBeenSelected, hasCurrencyBeenSelected } =
    useSettings();

  const needsSetup = !hasLanguageBeenSelected || !hasCurrencyBeenSelected;

  // Custom theme with proper background colors to prevent white flash during navigation
  const navigationTheme = useMemo(
    () => ({
      ...(colorScheme === 'dark' ? DarkTheme : DefaultTheme),
      colors: {
        ...(colorScheme === 'dark' ? DarkTheme.colors : DefaultTheme.colors),
        background:
          colorScheme === 'dark'
            ? Colors.dark.screenBackground
            : Colors.light.screenBackground,
        card:
          colorScheme === 'dark'
            ? Colors.dark.screenBackground
            : Colors.light.screenBackground,
      },
    }),
    [colorScheme],
  );

  // Wait for settings to load before rendering to prevent theme flash
  if (isLoading) {
    return null;
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.screenBackground }}>
      <ThemeProvider value={navigationTheme}>
        <StatusBar
          style="light"
          translucent={false}
          backgroundColor={colors.headerBackground}
        />
        <Stack
          screenOptions={{
            headerStyle: { backgroundColor: colors.headerBackground },
            headerTintColor: colors.headerTint,
            headerTitleStyle: {
              fontWeight: 'bold',
            },
            contentStyle: { backgroundColor: colors.screenBackground },
            animation: 'slide_from_right',
          }}
          initialRouteName={!needsSetup ? 'setup' : '(drawer)'}
        >
          <Stack.Screen name="setup" options={{ headerShown: false }} />
          <Stack.Screen
            name="language-select"
            options={{ headerShown: false }}
          />
          <Stack.Screen name="(drawer)" options={{ headerShown: false }} />
          <Stack.Screen name="modal" options={{ presentation: 'modal' }} />
          <Stack.Screen
            name="add/index"
            options={({ route }) => {
              const params = (route.params ?? {}) as {
                type?: string;
                editId?: string;
              };
              const type = params.type;
              const editId = params.editId;

              if (type === 'due') {
                return {
                  title: editId ? 'Update Transaction' : 'Create Transaction',
                };
              }

              if (type === 'user') {
                return { title: editId ? 'Edit User' : 'Add User' };
              }

              return { title: editId ? 'Edit' : 'Add' };
            }}
          />
          <Stack.Screen name="details/[id]" options={{ title: 'Details' }} />
        </Stack>
      </ThemeProvider>
    </View>
  );
}
