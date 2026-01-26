import { ScreenView, Text, View } from '@/components/Themed';
import {
  BalanceDisplay,
  BottomSheet,
  Button,
  Card,
  ConfirmationDialog,
  InputDialog,
  LoadingState,
  TransactionListItem,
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
  getDuesBetweenUsers,
  getNetBalance,
} from '@/utils/data/dues';
import {
  CURRENT_USER_ID,
  deleteUser,
  getUser,
  updateUser,
} from '@/utils/data/user';
import AntDesign from '@expo/vector-icons/AntDesign';
import Entypo from '@expo/vector-icons/Entypo';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useLayoutEffect, useState } from 'react';
import {
  NativeScrollEvent,
  NativeSyntheticEvent,
  Pressable,
  RefreshControl,
} from 'react-native';
import Animated, {
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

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
  const [showMenu, setShowMenu] = useState(false);
  const [showRenameDialog, setShowRenameDialog] = useState(false);
  const [showDeleteUserDialog, setShowDeleteUserDialog] = useState(false);
  const [expandedId, setExpandedId] = useState<number | null>(null);

  // Layout tracking for scroll trigger
  const isNavigating = useSharedValue(false);
  const footerOpacity = useSharedValue(0);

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
        10, // Fetch more to determine if we need "View All"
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

  const navigateToAllTransactions = () => {
    if (!isNavigating.value) {
      isNavigating.value = true;
      router.push(`/(drawer)/(tabs)/transactions?userId=${userId}`);
      // Reset after a delay to allow return
      setTimeout(() => {
        isNavigating.value = false;
      }, 1000);
    }
  };

  // Scroll Handler for "Pull Up" detection (UI Thread - Animation)
  const scrollHandler = useAnimatedScrollHandler((event) => {
    const { contentOffset, contentSize, layoutMeasurement } = event;
    const distanceFromBottom =
      contentSize.height - layoutMeasurement.height - contentOffset.y;

    // Show footer visual feedback when close to bottom
    if (distanceFromBottom < 100) {
      footerOpacity.value = withTiming(1, { duration: 200 });
    } else {
      footerOpacity.value = withTiming(0, { duration: 200 });
    }
  });

  // Navigation Logic (JS Thread - Interaction)
  const handleScrollEndDrag = (
    event: NativeSyntheticEvent<NativeScrollEvent>,
  ) => {
    const { contentOffset, contentSize, layoutMeasurement } = event.nativeEvent;

    // Calculate max scrollable position
    const maxScroll = contentSize.height - layoutMeasurement.height;

    // If user drags to the very bottom (with a small buffer for footer visibility)
    // and we have more items to show
    if (
      contentOffset.y >= maxScroll - 10 &&
      dues.length > 5 &&
      !isNavigating.value
    ) {
      navigateToAllTransactions();
    }
  };

  const footerStyle = useAnimatedStyle(() => ({
    opacity: footerOpacity.value,
    transform: [
      {
        translateY: withSpring(footerOpacity.value === 1 ? 0 : 20),
      },
    ],
  }));

  const handleRenameUser = async (newName: string) => {
    try {
      const updated = await updateUser(userId, { name: newName });
      if (updated) {
        setUser(updated);
        showToast('User renamed successfully', 'success');
      } else {
        showToast('Failed to rename user', 'error');
      }
    } catch {
      showToast('Failed to rename user', 'error');
    }
  };

  const handleDeleteUser = () => {
    setShowDeleteUserDialog(true);
  };

  const confirmDeleteUser = async () => {
    try {
      await deleteUser(userId);
      showToast('User deleted successfully', 'success');
      router.replace('/');
    } catch {
      showToast('Failed to delete user', 'error');
    }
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

  const hasMoreHistory = dues.length > 5;
  const displayedDues = dues.slice(0, 5);

  return (
    <ScreenView className="flex-1">
      <Animated.ScrollView
        className="flex-1 p-4"
        onScroll={scrollHandler}
        onScrollEndDrag={handleScrollEndDrag}
        scrollEventThrottle={16}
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
              onPress={() => setShowMenu(true)}
              hitSlop={8}
              className="rounded-full p-2"
              style={{ backgroundColor: colors.cardBackground }}
            >
              <Entypo
                name="dots-three-vertical"
                size={20}
                color={colors.text}
                accessibilityLabel="User actions menu"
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
        <Card className="mb-4 p-0">
          <View className="flex-row items-center justify-between p-4">
            <TextPrimary className="text-lg font-semibold">
              Recent Transactions
            </TextPrimary>
            {hasMoreHistory && (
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
          {displayedDues.length === 0 ? (
            <TextMuted className="py-4 text-center">
              No dues between you and {user.name}
            </TextMuted>
          ) : (
            displayedDues.map((due) => (
              <TransactionListItem
                key={due.id}
                transaction={due}
                payerName={user.name}
                receiverName={user.name}
                onDataChange={loadData}
                isExpanded={expandedId === due.id}
                onToggle={() =>
                  setExpandedId(expandedId === due.id ? null : due.id)
                }
              />
            ))
          )}
        </Card>

        {/* "Load More" / "View All" Footer Hint - Only visible if more items exist */}
        {hasMoreHistory && (
          <Animated.View
            style={[footerStyle]}
            className="mb-8 h-20 items-center justify-center opacity-0"
          >
            <Pressable
              onPress={navigateToAllTransactions}
              className="flex-row items-center space-x-2 rounded-full border border-gray-200 bg-white px-4 py-2 shadow-sm dark:border-gray-800 dark:bg-gray-900"
            >
              <TextSecondary className="text-sm font-medium">
                View All Transactions
              </TextSecondary>
              <MaterialIcons
                name="arrow-forward"
                size={16}
                color={colors.textSecondary}
              />
            </Pressable>
          </Animated.View>
        )}
      </Animated.ScrollView>

      {/* Bottom Sheet Menu */}
      <BottomSheet
        visible={showMenu}
        onClose={() => setShowMenu(false)}
        title="User Actions"
        actions={[
          {
            label: 'Rename',
            onPress: () => setShowRenameDialog(true),
            icon: <AntDesign name="edit" size={20} color={colors.text} />,
          },
          {
            label: 'Delete',
            onPress: handleDeleteUser,
            variant: 'destructive' as const,
            icon: (
              <AntDesign
                name="delete"
                size={20}
                color={colors.balanceNegative}
              />
            ),
          },
        ]}
      />

      {/* Rename Dialog */}
      <InputDialog
        visible={showRenameDialog}
        onClose={() => setShowRenameDialog(false)}
        onConfirm={handleRenameUser}
        title="Rename User"
        initialValue={user?.name || ''}
        placeholder="Enter new name"
        inputLabel="User Name"
      />

      {/* Delete User Confirmation */}
      <ConfirmationDialog
        visible={showDeleteUserDialog}
        onClose={() => setShowDeleteUserDialog(false)}
        onConfirm={confirmDeleteUser}
        title="Delete User"
        message={`Are you sure you want to delete ${user?.name}? This action cannot be undone.`}
        confirmText="Delete"
        cancelText="Cancel"
        variant="destructive"
      />
    </ScreenView>
  );
}
