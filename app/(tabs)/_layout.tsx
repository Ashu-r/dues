import { useThemeColors } from '@/components/useThemeColor';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import { Tabs } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

export default function TabLayout() {
  const colors = useThemeColors();

  return (
    <>
      <StatusBar backgroundColor={colors.statusBarBackground} style="light" />
      <Tabs
        screenOptions={{
          tabBarActiveTintColor: colors.headerTint,
          tabBarActiveBackgroundColor: colors.headerBackground,
          tabBarInactiveTintColor: colors.tabIconDefault,
          headerStyle: { backgroundColor: colors.headerBackground },
          headerTintColor: colors.headerTint,
          headerTitleStyle: {
            fontWeight: 'bold',
          },
        }}
      >
        <Tabs.Screen
          name="index"
          options={{
            title: 'Home',
            tabBarIcon: ({ color }) => (
              <FontAwesome size={28} name="home" color={color} />
            ),
          }}
        />
        <Tabs.Screen
          name="transactions"
          options={{
            title: 'All transactions',
            tabBarIcon: ({ color }) => (
              <FontAwesome size={28} name="exchange" color={color} />
            ),
          }}
        />
        <Tabs.Screen
          name="settings"
          options={{
            title: 'Settings',
            tabBarIcon: ({ color }) => (
              <FontAwesome size={28} name="cog" color={color} />
            ),
          }}
        />
      </Tabs>
    </>
  );
}
