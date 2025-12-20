import { Text, View } from '@/components/Themed';
import { useThemeColors } from '@/components/useThemeColor';
import { User, getAllUsers } from '@/utils/data/user';
import logger from '@/utils/logger';
import AntDesign from '@expo/vector-icons/AntDesign';
import { styled } from 'nativewind';
import React, { useCallback, useEffect, useState } from 'react';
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

interface UserFilterPickerProps {
  selectedUser: User | null;
  onSelect: (user: User | null) => void;
  placeholder?: string;
}

const UserFilterPicker: React.FC<UserFilterPickerProps> = ({
  selectedUser,
  onSelect,
  placeholder = 'All users',
}) => {
  const colors = useThemeColors();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [search, setSearch] = useState('');

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const allUsers = await getAllUsers(50);
      setUsers(allUsers);
    } catch (error) {
      logger.error('Error fetching users:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  const handleUserSelect = useCallback(
    (user: User | null) => {
      onSelect(user);
      setModalVisible(false);
      setSearch('');
    },
    [onSelect],
  );

  const openModal = useCallback(() => {
    setModalVisible(true);
    if (users.length === 0) {
      fetchUsers();
    }
  }, [users.length, fetchUsers]);

  useEffect(() => {
    if (selectedUser && users.length === 0) {
      fetchUsers();
    }
  }, [selectedUser, users.length, fetchUsers]);

  const filteredUsers = search.trim()
    ? users.filter((u) => {
        const q = search.trim().toLowerCase();
        return (
          (u.name && u.name.toLowerCase().includes(q)) ||
          (u.email && u.email.toLowerCase().includes(q)) ||
          (u.mobile && u.mobile.toLowerCase().includes(q))
        );
      })
    : users;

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
    </StyledTouchableOpacity>
  );

  return (
    <>
      <StyledPressable
        className="flex-row items-center justify-between rounded-lg border px-3 py-2.5"
        style={{
          borderColor: colors.listItemBorder,
          backgroundColor: colors.listItemBackground,
        }}
        onPress={openModal}
        accessibilityRole="button"
        accessibilityLabel="Select user filter"
      >
        <StyledView className="flex-1 flex-row items-center">
          <AntDesign
            name="user"
            size={16}
            color={selectedUser ? colors.textPrimary : colors.textMuted}
            style={{ marginRight: 8 }}
          />
          <StyledText
            className="text-sm"
            style={{
              color: selectedUser ? colors.textPrimary : colors.textMuted,
            }}
            numberOfLines={1}
          >
            {selectedUser ? selectedUser.name : placeholder}
          </StyledText>
        </StyledView>
        {selectedUser && (
          <StyledPressable
            onPress={(e) => {
              e.stopPropagation();
              onSelect(null);
            }}
            hitSlop={8}
            className="ml-2"
          >
            <AntDesign name="close" size={16} color={colors.textMuted} />
          </StyledPressable>
        )}
      </StyledPressable>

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
                Filter by User
              </StyledText>
              <StyledTouchableOpacity
                onPress={() => setModalVisible(false)}
                className="p-2"
                accessibilityRole="button"
                accessibilityLabel="Cancel"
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
              placeholder="Search users..."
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

          {/* "All Users" option */}
          <StyledTouchableOpacity
            className="border-b px-4 py-3"
            style={{
              borderBottomColor: colors.listItemBorder,
              backgroundColor: colors.listItemBackground,
            }}
            onPress={() => handleUserSelect(null)}
          >
            <StyledView className="flex-row items-center">
              <AntDesign
                name="team"
                size={18}
                color={colors.textSecondary}
                style={{ marginRight: 10 }}
              />
              <StyledText
                className="text-base font-medium"
                style={{ color: colors.textSecondary }}
              >
                All users
              </StyledText>
            </StyledView>
          </StyledTouchableOpacity>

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
              data={filteredUsers}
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
    </>
  );
};

export default UserFilterPicker;
