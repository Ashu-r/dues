import { Text, View } from '@/components/Themed';
import { useThemeColors } from '@/components/useThemeColor';
import { User, getAllUsers } from '@/utils/data/user';
import logger from '@/utils/logger';
import { styled } from 'nativewind';
import React, { useCallback, useEffect, useState } from 'react';
import {
  FieldValues,
  UseControllerProps,
  useController,
} from 'react-hook-form';
import {
  ActivityIndicator,
  FlatList,
  Modal,
  Pressable,
  TextInput,
  TouchableOpacity,
} from 'react-native';

const StyledView = styled(View);
const StyledText = styled(Text);
const StyledPressable = styled(Pressable);
const StyledTouchableOpacity = styled(TouchableOpacity);

interface UserPickerControllerProps<
  T extends FieldValues,
> extends UseControllerProps<T> {
  label?: string;
  placeholder?: string;
  excludeUserId?: number; // User ID to exclude from the list (e.g., payer can't be same as receiver)
  preSelectedUserId?: number; // Pre-fill with this user ID
}

function UserPickerController<T extends FieldValues>({
  name,
  control,
  rules,
  defaultValue,
  label,
  placeholder = 'Select a user',
  excludeUserId,
  preSelectedUserId,
}: UserPickerControllerProps<T>): React.ReactElement {
  const colors = useThemeColors();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [search, setSearch] = useState('');

  const {
    field,
    fieldState: { error },
  } = useController({
    name,
    control,
    rules: {
      ...rules,
      validate: {
        required: (value) => {
          return value || 'Please select a user';
        },
        notSameAsExcluded: (value) => {
          if (excludeUserId && value === excludeUserId) {
            return 'Cannot select the same user';
          }
          return true;
        },
        ...rules?.validate,
      },
    },
    defaultValue: (preSelectedUserId || defaultValue) as T[typeof name],
  });

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const allUsers = await getAllUsers(50); // Get more users for better UX
      const filteredUsers = excludeUserId
        ? allUsers.filter((user) => user.id !== excludeUserId)
        : allUsers;
      setUsers(filteredUsers);
    } catch (error) {
      logger.error('Error fetching users:', error);
    } finally {
      setLoading(false);
    }
  }, [excludeUserId]);

  const handleUserSelect = useCallback(
    (user: User) => {
      setSelectedUser(user);
      field.onChange(user.id);
      setModalVisible(false);
    },
    [field],
  );

  const openModal = useCallback(() => {
    setModalVisible(true);
    if (users.length === 0) {
      fetchUsers();
    }
  }, [users.length, fetchUsers]);

  // Set initial selected user based on field value or preSelectedUserId
  useEffect(() => {
    const userId = field.value || preSelectedUserId;
    if (userId && users.length > 0) {
      const user = users.find((u) => u.id === userId);
      if (user) {
        setSelectedUser(user);
      }
    }
  }, [field.value, preSelectedUserId, users]);

  // Fetch users on mount if we have a preSelectedUserId
  useEffect(() => {
    if (preSelectedUserId) {
      fetchUsers();
    }
  }, [preSelectedUserId, fetchUsers]);

  const renderUserItem = ({ item }: { item: User }) => (
    <StyledTouchableOpacity
      className="border-b p-4"
      style={{
        borderBottomColor: colors.listItemBorder,
        backgroundColor: colors.listItemBackground,
      }}
      onPress={() => handleUserSelect(item)}
    >
      <StyledText
        className="text-base font-medium"
        style={{ color: colors.textPrimary }}
      >
        {item.name}
      </StyledText>
      {item.email && (
        <StyledText
          className="mt-1 text-sm"
          style={{ color: colors.textMuted }}
        >
          {item.email}
        </StyledText>
      )}
      {item.mobile && (
        <StyledText
          className="mt-1 text-sm"
          style={{ color: colors.textMuted }}
        >
          {item.mobile}
        </StyledText>
      )}
    </StyledTouchableOpacity>
  );

  return (
    <StyledView className="mb-4">
      {label && (
        <StyledText className="mb-1 text-base font-bold">{label}</StyledText>
      )}

      <StyledPressable
        className="rounded-md border p-3"
        style={{
          borderColor: error ? colors.balanceNegative : colors.listItemBorder,
          backgroundColor: colors.listItemBackground,
        }}
        onPress={openModal}
        accessibilityRole="button"
        accessibilityLabel={placeholder}
      >
        <StyledText
          className="text-base"
          style={{
            color: selectedUser ? colors.textPrimary : colors.textMuted,
          }}
        >
          {selectedUser ? selectedUser.name : placeholder}
        </StyledText>
      </StyledPressable>

      {error && (
        <StyledText
          className="mt-1 text-sm"
          style={{ color: colors.balanceNegative }}
        >
          {error.message}
        </StyledText>
      )}

      <Modal
        visible={modalVisible}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setModalVisible(false)}
      >
        <StyledView
          className="flex-1"
          style={{ backgroundColor: colors.background }}
        >
          {/* Header */}
          <StyledView
            className="border-b px-4 py-3"
            style={{
              borderBottomColor: colors.listItemBorder,
              backgroundColor: colors.listItemBackground,
            }}
          >
            <StyledView className="flex-row items-center justify-between">
              <StyledText
                className="text-lg font-bold"
                style={{ color: colors.textPrimary }}
              >
                Select User
              </StyledText>
              <StyledTouchableOpacity
                onPress={() => setModalVisible(false)}
                className="p-2"
                accessibilityRole="button"
                accessibilityLabel="Cancel user selection"
              >
                <StyledText
                  className="text-base font-medium"
                  style={{ color: colors.textSecondary }}
                >
                  Cancel
                </StyledText>
              </StyledTouchableOpacity>
            </StyledView>
          </StyledView>

          {/* Search Input */}
          <StyledView
            className="border-b px-4 py-2"
            style={{
              borderBottomColor: colors.listItemBorder,
              backgroundColor: colors.listItemBackground,
            }}
          >
            <TextInput
              value={search}
              onChangeText={setSearch}
              placeholder="Search by name, email, or mobile"
              placeholderTextColor={colors.textMuted}
              style={{
                backgroundColor: colors.background,
                color: colors.textPrimary,
                borderColor: colors.listItemBorder,
                borderWidth: 1,
                borderRadius: 8,
                paddingHorizontal: 12,
                paddingVertical: 8,
                fontSize: 16,
              }}
              accessibilityLabel="Search users"
              autoCorrect={false}
              autoCapitalize="none"
              clearButtonMode="while-editing"
              returnKeyType="search"
            />
          </StyledView>

          {/* Content */}
          {loading ? (
            <StyledView className="flex-1 items-center justify-center">
              <ActivityIndicator size="large" color={colors.textSecondary} />
              <StyledText
                className="mt-2 text-base"
                style={{ color: colors.textMuted }}
              >
                Loading users...
              </StyledText>
            </StyledView>
          ) : (
            <FlatList
              data={
                search.trim()
                  ? users.filter((u) => {
                      const q = search.trim().toLowerCase();
                      return (
                        (u.name && u.name.toLowerCase().includes(q)) ||
                        (u.email && u.email.toLowerCase().includes(q)) ||
                        (u.mobile && u.mobile.toLowerCase().includes(q))
                      );
                    })
                  : users
              }
              renderItem={renderUserItem}
              keyExtractor={(item) => item.id.toString()}
              style={{ backgroundColor: colors.background }}
              keyboardShouldPersistTaps="handled"
              ListEmptyComponent={
                <StyledView className="items-center justify-center p-8">
                  <StyledText
                    className="text-base"
                    style={{ color: colors.textMuted }}
                  >
                    No users found
                  </StyledText>
                </StyledView>
              }
            />
          )}
        </StyledView>
      </Modal>
    </StyledView>
  );
}

export default UserPickerController;
