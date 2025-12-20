import { ScreenView, Text, View } from '@/components/Themed';
import {
  BalanceDisplay,
  Button,
  Card,
  DueItem,
  LoadingState,
  useToast,
} from '@/components/ui';
import {
  H1,
  TextLink,
  TextMuted,
  TextPrimary,
  TextSecondary,
} from '@/components/ui/Typography';
import { useThemeColors } from '@/components/useThemeColor';
import { useThemeHeader } from '@/components/useThemeHeader';
import { usersTable } from '@/db/schema';
import {
  Transaction,
  UserDueRelationship,
  deleteDue,
  getDuesBetweenUsers,
  getNetBalance,
} from '@/utils/data/dues';
import { CURRENT_USER_ID, deleteUser, getUser } from '@/utils/data/user';
import AntDesign from '@expo/vector-icons/AntDesign';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useLayoutEffect, useState } from 'react';
import { Alert, Pressable, RefreshControl, ScrollView } from 'react-native';

export default function DetailsScreen() {
  const { id } = useLocalSearchParams();
  const userId = parseInt(id as string);
  const { setTitle } = useThemeHeader();
  const colors = useThemeColors();
  const { showToast } = useToast();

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
      const duesData = await getDuesBetweenUsers(
        CURRENT_USER_ID,
        userId,
        false,
        6,
      );
      setDues(duesData);
    } catch {
      showToast('Failed to load user details', 'error');
    } finally {
      setIsLoading(false);
    }
  }, [userId, showToast]);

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

  const handleAddTransaction = () => {
    router.push(`/add?type=due&userId=${userId}`);
  };

  // New: delete a single due transaction with confirmation
  const handleDeleteDue = (dueId: number) => {
    Alert.alert(
      'Delete Transaction',
      'Are you sure you want to delete this transaction? This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              const deleted = await deleteDue(dueId);
              if (deleted) {
                // Refresh data
                await loadData();
                showToast('Transaction deleted', 'success');
              } else {
                showToast('Failed to delete transaction', 'error');
              }
            } catch {
              showToast('Failed to delete transaction', 'error');
            }
          },
        },
      ],
    );
  };

  const handleDeleteUser = () => {
    Alert.alert(
      'Delete User',
      `Are you sure you want to delete ${user?.name}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteUser(userId);
              showToast('User deleted successfully', 'success');
              router.replace('/'); // Redirect to user list or home
            } catch {
              showToast('Failed to delete user', 'error');
            }
          },
        },
      ],
    );
  };

  const getBalanceText = () => {
    if (!relationship) return 'No dues';

    if (relationship.netBalance < 0) {
      return `${user?.name} owes you`;
    } else if (relationship.netBalance > 0) {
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
              <H1>{user.name}</H1>
            </View>
            <Pressable
              onPress={handleDeleteUser}
              hitSlop={8}
              className="rounded-full p-2"
              style={{ backgroundColor: colors.balanceNegative + '15' }}
            >
              <AntDesign
                name="delete"
                size={20}
                color={colors.balanceNegative}
                accessibilityLabel="Delete user"
              />
            </Pressable>
          </View>
          <View className="mt-1 items-center space-y-1">
            {user.email && (
              <TextSecondary className="text-sm">{user.email}</TextSecondary>
            )}
            {user.mobile && (
              <TextSecondary className="text-sm">{user.mobile}</TextSecondary>
            )}
          </View>
        </Card>

        {/* Balance Summary Card */}
        <Card>
          <TextPrimary className="mb-3 text-center text-lg font-semibold">
            Balance Summary
          </TextPrimary>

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
            </View>
          )}
        </Card>

        {/* Action Buttons */}
        <View className="my-4 space-y-4">
          <Button
            title="Add Transaction"
            variant="primary"
            fullWidth
            onPress={handleAddTransaction}
          />
        </View>

        {/* Recent Transactions */}
        <Card className="mb-8 p-0">
          <View className="flex-row items-center justify-between p-4">
            <TextPrimary className="text-lg font-semibold">
              Recent Transactions
            </TextPrimary>
            {dues.length >= 6 && (
              <Pressable
                onPress={() =>
                  router.push(`/(drawer)/(tabs)/transactions?userId=${userId}`)
                }
                hitSlop={8}
              >
                <TextLink>View All</TextLink>
              </Pressable>
            )}
          </View>
          {dues.length === 0 ? (
            <TextMuted className="py-4 text-center">
              No dues between you and {user.name}
            </TextMuted>
          ) : (
            dues
              .slice(0, 5)
              .map((due) => (
                <DueItem
                  key={due.id}
                  due={due}
                  currentUserId={CURRENT_USER_ID}
                  otherUserName={user.name}
                  onPress={() => router.push(`/add?type=due&editId=${due.id}`)}
                  onDelete={() => handleDeleteDue(due.id)}
                />
              ))
          )}
        </Card>
      </ScrollView>
    </ScreenView>
  );
}
