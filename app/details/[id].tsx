import { Text, View } from '@/components/Themed';
import {
  BalanceDisplay,
  Button,
  Card,
  DueItem,
  LoadingState,
} from '@/components/ui';
import { useThemeColors } from '@/components/useThemeColor';
import { usersTable } from '@/db/schema';
import {
  Transaction,
  UserDueRelationship,
  getDuesBetweenUsers,
  getNetBalance,
} from '@/utils/data/dues';
import { getUser } from '@/utils/data/user';
import {
  Stack,
  router,
  useFocusEffect,
  useLocalSearchParams,
} from 'expo-router';
import { useCallback, useState } from 'react';
import { Alert, Pressable, RefreshControl, ScrollView } from 'react-native';

// For now, using a mock current user ID - in real app this would come from auth
const CURRENT_USER_ID = 1;

export default function DetailsScreen() {
  const { id } = useLocalSearchParams();
  const userId = parseInt(id as string);
  const colors = useThemeColors();

  const [user, setUser] = useState<typeof usersTable.$inferSelect | null>(null);
  const [relationship, setRelationship] = useState<UserDueRelationship | null>(
    null,
  );
  const [dues, setDues] = useState<Transaction[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadData = useCallback(async () => {
    try {
      setIsLoading(true);

      // Load user info
      const userData = await getUser(userId);
      setUser(userData);

      // Load relationship data
      const relationshipData = await getNetBalance(CURRENT_USER_ID, userId);
      setRelationship(relationshipData);

      // Load dues between users
      const duesData = await getDuesBetweenUsers(CURRENT_USER_ID, userId);
      setDues(duesData);
    } catch {
      // Alert.alert('Error', 'Failed to load user details');
    } finally {
      setIsLoading(false);
    }
  }, [userId]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  }, [loadData]);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [loadData]),
  );

  const handleAddDue = () => {
    router.push(`/add?userId=${userId}`);
  };

  const handleSettleUp = () => {
    if (relationship?.netBalance === 0) {
      Alert.alert('Info', 'No dues to settle');
      return;
    }

    Alert.alert(
      'Settle Up',
      `Are you sure you want to settle all dues with ${user?.name}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Settle',
          onPress: async () => {
            // TODO: Implement settlement logic
            Alert.alert('Success', 'Dues settled successfully');
            await loadData();
          },
        },
      ],
    );
  };

  const getBalanceText = () => {
    if (!relationship) return 'No dues';

    if (relationship.netBalance > 0) {
      return `${user?.name} owes you`;
    } else if (relationship.netBalance < 0) {
      return `You owe ${user?.name}`;
    } else {
      return 'All settled up! 🎉';
    }
  };

  if (isLoading) {
    return (
      <View className="flex-1">
        <Stack.Screen
          options={{
            title: 'Loading...',
            headerStyle: { backgroundColor: colors.headerBackground },
            headerTintColor: colors.headerTint,
          }}
        />
        <LoadingState message="Loading user details..." size="large" />
      </View>
    );
  }

  if (!user) {
    return (
      <View className="flex-1">
        <Stack.Screen
          options={{
            title: 'User Not Found',
            headerStyle: { backgroundColor: colors.headerBackground },
            headerTintColor: colors.headerTint,
          }}
        />
        <LoadingState message="User not found" size="large" />
      </View>
    );
  }

  return (
    <View className="flex-1">
      <Stack.Screen
        options={{
          title: user.name,
          headerStyle: { backgroundColor: colors.headerBackground },
          headerTintColor: colors.headerTint,
        }}
      />

      <ScrollView
        className="flex-1 px-4"
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {/* User Info Card */}
        <Card>
          <Text className="mb-2 text-center text-2xl font-bold">
            {user.name}
          </Text>
          {user.email && (
            <Text className="text-center text-gray-600">{user.email}</Text>
          )}
          {user.mobile && (
            <Text className="text-center text-gray-600">{user.mobile}</Text>
          )}
        </Card>

        {/* Balance Summary Card */}
        <Card>
          <Text className="mb-3 text-center text-lg font-semibold">
            Balance Summary
          </Text>

          {relationship && (
            <View>
              {/* Net Balance Display */}
              <View className="mb-4 items-center">
                <Text className="mb-1 text-sm text-gray-600">
                  {getBalanceText()}
                </Text>
                {relationship.netBalance !== 0 && (
                  <BalanceDisplay
                    amount={relationship.netBalance}
                    isPositive={relationship.netBalance > 0}
                    size="large"
                  />
                )}
              </View>

              {/* Detailed Breakdown */}
              <View className="flex-row justify-between">
                <View className="flex-1">
                  <BalanceDisplay
                    amount={relationship.youOwe}
                    label={`You owe ${user.name}`}
                    isPositive={false}
                    size="small"
                  />
                </View>
                <View className="flex-1 items-end">
                  <BalanceDisplay
                    amount={relationship.theyOwe}
                    label={`${user.name} owes you`}
                    isPositive={true}
                    size="small"
                  />
                </View>
              </View>
            </View>
          )}
        </Card>

        {/* Action Buttons */}
        <View className="my-4">
          <View className="flex-row gap-3">
            <Button
              title="Add Due"
              variant="primary"
              fullWidth
              onPress={handleAddDue}
            />

            <Button
              title="Settle Up"
              variant="success"
              fullWidth
              onPress={handleSettleUp}
            />
          </View>
        </View>

        {/* Recent Dues */}
        <Card>
          <Text className="mb-3 text-lg font-semibold">Recent Dues</Text>
          {dues.length === 0 ? (
            <Text className="py-4 text-center text-gray-500">
              No dues between you and {user.name}
            </Text>
          ) : (
            dues
              .slice(0, 5)
              .map((due) => (
                <DueItem
                  key={due.id}
                  due={due}
                  currentUserId={CURRENT_USER_ID}
                  otherUserName={user.name}
                />
              ))
          )}

          {dues.length > 5 && (
            <Pressable className="mt-3">
              <Text className="text-center text-blue-500">View All Dues</Text>
            </Pressable>
          )}
        </Card>
      </ScrollView>
    </View>
  );
}
