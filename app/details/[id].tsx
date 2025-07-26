import { ScreenView, Text, View } from '@/components/Themed';
import {
  BalanceDisplay,
  Button,
  Card,
  DueItem,
  LoadingState,
} from '@/components/ui';
import { useThemeColors } from '@/components/useThemeColor';
import { useThemeHeader } from '@/components/useThemeHeader';
import { usersTable } from '@/db/schema';
import {
  Transaction,
  UserDueRelationship,
  getDuesBetweenUsers,
  getNetBalance,
} from '@/utils/data/dues';
import { deleteUser, getUser } from '@/utils/data/user';
import AntDesign from '@expo/vector-icons/AntDesign';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useLayoutEffect, useState } from 'react';
import { Alert, Pressable, RefreshControl, ScrollView } from 'react-native';

// For now, using a mock current user ID - in real app this would come from auth
const CURRENT_USER_ID = 1;

export default function DetailsScreen() {
  const { id } = useLocalSearchParams();
  const userId = parseInt(id as string);
  const { setTitle } = useThemeHeader();
  const colors = useThemeColors();

  const [user, setUser] = useState<typeof usersTable.$inferSelect | null>(null);
  const [relationship, setRelationship] = useState<UserDueRelationship | null>(
    null,
  );
  const [dues, setDues] = useState<Transaction[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Update title when user data changes
  useLayoutEffect(() => {
    if (user) {
      setTitle(user.name);
    } else if (isLoading) {
      setTitle('Loading...');
    } else {
      setTitle('User Not Found');
    }
  }, [user, isLoading, setTitle]);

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
    router.push(`/add?type=due&userId=${userId}`);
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

  const handleDeleteUser = () => {
    Alert.alert(
      'Delete User',
      `Are you sure you want to delete ${user?.name}? This action cannot be undone.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteUser(userId);
              Alert.alert('Success', 'User deleted successfully');
              router.replace('/'); // Redirect to user list or home
            } catch {
              Alert.alert('Error', 'Failed to delete user');
            }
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
      return '🎉 All settled up!';
    }
  };

  if (isLoading) {
    return (
      <ScreenView className="flex-1">
        <LoadingState message="Loading user details..." size="large" />
      </ScreenView>
    );
  }

  if (!user) {
    return (
      <ScreenView className="flex-1">
        <LoadingState message="User not found" size="large" />
      </ScreenView>
    );
  }

  return (
    <ScreenView className="flex-1">
      <ScrollView
        className="flex-1 p-4"
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {/* User Info Card */}
        <Card>
          <View className="flex-row items-center justify-between">
            <View className="flex-1">
              <Text
                className="mb-2 text-2xl font-bold"
                style={{ color: colors.textPrimary }}
              >
                {user.name}
              </Text>
            </View>
            <Pressable onPress={handleDeleteUser} hitSlop={8}>
              <AntDesign
                name="delete"
                size={20}
                color={colors.textSecondary}
                style={{ marginLeft: 8 }}
                accessibilityLabel="Delete user"
              />
            </Pressable>
          </View>
          <View className="mt-1 items-center space-y-1">
            {user.email && (
              <Text className="text-sm" style={{ color: colors.textSecondary }}>
                {user.email}
              </Text>
            )}
            {user.mobile && (
              <Text className="text-sm" style={{ color: colors.textSecondary }}>
                {user.mobile}
              </Text>
            )}
          </View>
        </Card>

        {/* Balance Summary Card */}
        <Card>
          <Text
            className="mb-3 text-center text-lg font-semibold"
            style={{ color: colors.textPrimary }}
          >
            Balance Summary
          </Text>

          {relationship && (
            <View>
              {/* Net Balance Display */}
              <View className="mb-4 items-center">
                <Text
                  className="mb-2 text-base font-medium"
                  style={{
                    color:
                      relationship.netBalance === 0
                        ? colors.balancePositive
                        : colors.textSecondary,
                  }}
                >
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
              {relationship.netBalance !== 0 && (
                <View>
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
            </View>
          )}
        </Card>

        {/* Action Buttons */}
        <View className="my-4 space-y-4">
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

        {/* Recent Dues */}
        <Card>
          <Text
            className="mb-3 text-lg font-semibold"
            style={{ color: colors.textPrimary }}
          >
            Recent Dues
          </Text>
          {dues.length === 0 ? (
            <Text
              className="py-4 text-center"
              style={{ color: colors.textMuted }}
            >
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
              <Text className="text-center" style={{ color: colors.textLink }}>
                View All Dues
              </Text>
            </Pressable>
          )}
        </Card>
      </ScrollView>
    </ScreenView>
  );
}
