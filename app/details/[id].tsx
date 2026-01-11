import { ScreenView, Text, View } from '@/components/Themed';
import {
  BalanceDisplay,
  BottomSheet,
  Button,
  Card,
  ConfirmationDialog,
  DueItem,
  InputDialog,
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
import {
  CURRENT_USER_ID,
  deleteUser,
  getUser,
  updateUser,
} from '@/utils/data/user';
import AntDesign from '@expo/vector-icons/AntDesign';
import Entypo from '@expo/vector-icons/Entypo';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useLayoutEffect, useState } from 'react';
import { Pressable, RefreshControl, ScrollView } from 'react-native';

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
  const [showDeleteDueDialog, setShowDeleteDueDialog] = useState(false);
  const [dueToDelete, setDueToDelete] = useState<number | null>(null);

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

  const handleDeleteDue = (dueId: number) => {
    setDueToDelete(dueId);
    setShowDeleteDueDialog(true);
  };

  const confirmDeleteDue = async () => {
    if (!dueToDelete) return;

    try {
      const deleted = await deleteDue(dueToDelete);
      if (deleted) {
        await loadData();
        showToast('Transaction deleted', 'success');
      } else {
        showToast('Failed to delete transaction', 'error');
      }
    } catch {
      showToast('Failed to delete transaction', 'error');
    } finally {
      setDueToDelete(null);
    }
  };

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

      {/* Delete Transaction Confirmation */}
      <ConfirmationDialog
        visible={showDeleteDueDialog}
        onClose={() => {
          setShowDeleteDueDialog(false);
          setDueToDelete(null);
        }}
        onConfirm={confirmDeleteDue}
        title="Delete Transaction"
        message="Are you sure you want to delete this transaction? This action cannot be undone."
        confirmText="Delete"
        cancelText="Cancel"
        variant="destructive"
      />
    </ScreenView>
  );
}
