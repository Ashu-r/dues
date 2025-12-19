import { useThemeColors } from '@/components/useThemeColor';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import { DrawerActions } from '@react-navigation/native';
import { Tabs, useNavigation } from 'expo-router';
import { Pressable } from 'react-native';

function DrawerToggle() {
  const navigation = useNavigation();
  const colors = useThemeColors();

  return (
    <Pressable
      onPress={() => navigation.dispatch(DrawerActions.toggleDrawer())}
      className="mx-3"
    >
      <FontAwesome name="bars" size={24} color={colors.headerTint} />
    </Pressable>
  );
}

export default function TabLayout() {
  const colors = useThemeColors();

  return (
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
        headerLeft: () => <DrawerToggle />,
        sceneStyle: { backgroundColor: colors.screenBackground },
        animation: 'shift',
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
          title: 'History',
          tabBarIcon: ({ color }) => (
            <FontAwesome size={28} name="exchange" color={color} />
          ),
        }}
      />
      {/* <Tabs.Screen
          name="settings"
          options={{
            title: 'Settings',
            tabBarIcon: ({ color }) => (
              <FontAwesome size={28} name="cog" color={color} />
            ),
          }}
        /> */}
    </Tabs>
  );
}
