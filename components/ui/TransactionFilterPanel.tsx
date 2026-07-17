import { Text, View } from '@/components/Themed';
import { useThemeColors } from '@/components/useThemeColor';
import { CATEGORIES, getCategory } from '@/constants/Categories';
import { User } from '@/utils/data/user';
import { formatDateShort } from '@/utils/formatDate';
import AntDesign from '@expo/vector-icons/AntDesign';
import Ionicons from '@expo/vector-icons/Ionicons';
import { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import React, { useEffect, useMemo } from 'react';
import { GestureResponderEvent, Pressable } from 'react-native';
import Animated, {
  Easing,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import UserFilterPicker from './UserFilterPicker';

const AnimatedView = Animated.createAnimatedComponent(View);

interface TransactionFilterPanelProps {
  selectedUser: User | null;
  onUserSelect: (user: User | null) => void;
  startDate: Date | null;
  endDate: Date | null;
  onStartDateChange: (date: Date | null) => void;
  onEndDateChange: (date: Date | null) => void;
  selectedCategory: string | null;
  onCategorySelect: (category: string | null) => void;
  onClearAll: () => void;
}

// Animation configuration
const ANIMATION_DURATION_MS = 300;
const EXPANDED_PANEL_HEIGHT = 360;
const CHIPS_MAX_HEIGHT = 50;
const CHIPS_MARGIN_BOTTOM = 8;

const TransactionFilterPanel: React.FC<TransactionFilterPanelProps> = ({
  selectedUser,
  onUserSelect,
  startDate,
  endDate,
  onStartDateChange,
  onEndDateChange,
  selectedCategory,
  onCategorySelect,
  onClearAll,
}) => {
  const colors = useThemeColors();
  const expandProgress = useSharedValue(0);
  const [isExpanded, setIsExpanded] = React.useState(false);

  const activeFilterCount = useMemo(
    () =>
      [selectedUser, startDate, endDate, selectedCategory].filter(Boolean)
        .length,
    [selectedUser, startDate, endDate, selectedCategory],
  );
  const hasActiveFilters = activeFilterCount > 0;

  useEffect(() => {
    expandProgress.value = withTiming(isExpanded ? 1 : 0, {
      duration: ANIMATION_DURATION_MS,
      easing: Easing.bezier(0.4, 0, 0.2, 1),
    });
  }, [isExpanded, expandProgress]);

  const toggleExpanded = () => {
    setIsExpanded(!isExpanded);
  };

  const openDatePicker = (
    currentValue: Date | null,
    onChange: (date: Date | null) => void,
  ) => {
    DateTimePickerAndroid.open({
      value: currentValue || new Date(),
      mode: 'date',
      onChange: (event, date) => {
        if (event.type === 'set' && date) {
          onChange(date);
        }
      },
    });
  };

  // Animated styles
  const containerStyle = useAnimatedStyle(() => {
    const maxHeight = interpolate(
      expandProgress.value,
      [0, 1],
      [0, EXPANDED_PANEL_HEIGHT],
    );
    const opacity = interpolate(expandProgress.value, [0, 0.3, 1], [0, 0, 1]);

    return {
      maxHeight,
      opacity,
      overflow: 'hidden' as const,
    };
  });

  const chevronStyle = useAnimatedStyle(() => {
    const rotate = interpolate(expandProgress.value, [0, 1], [0, 180]);
    return {
      transform: [{ rotate: `${rotate}deg` }],
    };
  });

  const chipsStyle = useAnimatedStyle(() => {
    const opacity = interpolate(expandProgress.value, [0, 0.3], [1, 0]);
    const translateY = interpolate(expandProgress.value, [0, 1], [0, -10]);
    const maxHeight = interpolate(
      expandProgress.value,
      [0, 0.3],
      [CHIPS_MAX_HEIGHT, 0],
    );
    const marginBottom = interpolate(
      expandProgress.value,
      [0, 0.3],
      [CHIPS_MARGIN_BOTTOM, 0],
    );

    return {
      opacity,
      transform: [{ translateY }],
      maxHeight,
      marginBottom,
      overflow: 'hidden' as const,
    };
  });

  return (
    <View className="bg-white dark:bg-gray-900">
      {/* Filter Toggle Button */}
      <Pressable
        className="mx-4 mb-2 flex-row items-center justify-between rounded-lg px-3 py-2.5"
        style={{ backgroundColor: colors.cardBackground }}
        onPress={toggleExpanded}
      >
        <View className="flex-row items-center bg-transparent">
          <Ionicons
            name="filter"
            size={18}
            color={hasActiveFilters ? colors.textLink : colors.textMuted}
          />
          <Text
            className="ml-2 text-sm font-medium"
            style={{
              color: hasActiveFilters ? colors.textLink : colors.textPrimary,
            }}
          >
            Filters
          </Text>
          {hasActiveFilters && (
            <View
              className="ml-2 rounded-full bg-transparent px-2 py-0.5"
              style={{ backgroundColor: colors.textLink + '20' }}
            >
              <Text
                className="text-xs font-semibold"
                style={{ color: colors.textLink }}
              >
                {activeFilterCount}
              </Text>
            </View>
          )}
        </View>
        <View className="flex-row items-center bg-transparent">
          {hasActiveFilters && !isExpanded && (
            <Pressable onPress={onClearAll} hitSlop={8} className="mr-3">
              <Text
                className="text-xs font-medium"
                style={{ color: colors.textLink }}
              >
                Clear
              </Text>
            </Pressable>
          )}
          <Animated.View style={chevronStyle}>
            <AntDesign name="down" size={14} color={colors.textMuted} />
          </Animated.View>
        </View>
      </Pressable>

      {/* Expanded Filter Content */}
      <AnimatedView style={containerStyle}>
        <View
          className="mx-4 mb-4 rounded-lg p-3"
          style={{
            backgroundColor: colors.cardBackground,
            borderColor: colors.cardBorder,
            borderWidth: 1,
          }}
        >
          {/* User Filter */}
          <View className="mb-3">
            <Text
              className="mb-1.5 text-xs font-semibold uppercase tracking-wide"
              style={{ color: colors.textMuted }}
            >
              Person
            </Text>
            <UserFilterPicker
              selectedUser={selectedUser}
              onSelect={onUserSelect}
              placeholder="All users"
            />
          </View>

          {/* Date Range Filter */}
          <View className="mb-3">
            <Text
              className="mb-1.5 text-xs font-semibold uppercase tracking-wide"
              style={{ color: colors.textMuted }}
            >
              Date Range
            </Text>
            <View className="flex-row items-center">
              {/* Start Date */}
              <Pressable
                className="mr-2 flex-1 flex-row items-center justify-between rounded-lg border px-3 py-2.5"
                style={{
                  borderColor: colors.listItemBorder,
                  backgroundColor: colors.listItemBackground,
                }}
                onPress={() => openDatePicker(startDate, onStartDateChange)}
              >
                <View className="flex-row items-center bg-transparent">
                  <Ionicons
                    name="calendar-outline"
                    size={16}
                    color={startDate ? colors.textPrimary : colors.textMuted}
                    style={{ marginRight: 6 }}
                  />
                  <Text
                    className="text-sm"
                    style={{
                      color: startDate ? colors.textPrimary : colors.textMuted,
                    }}
                  >
                    {formatDateShort(startDate)}
                  </Text>
                </View>
                {startDate && (
                  <Pressable
                    onPress={(e: GestureResponderEvent) => {
                      e.stopPropagation();
                      onStartDateChange(null);
                    }}
                    hitSlop={8}
                  >
                    <AntDesign
                      name="close"
                      size={14}
                      color={colors.textMuted}
                    />
                  </Pressable>
                )}
              </Pressable>

              <Text
                className="mx-1 text-xs"
                style={{ color: colors.textMuted }}
              >
                to
              </Text>

              {/* End Date */}
              <Pressable
                className="ml-2 flex-1 flex-row items-center justify-between rounded-lg border px-3 py-2.5"
                style={{
                  borderColor: colors.listItemBorder,
                  backgroundColor: colors.listItemBackground,
                }}
                onPress={() => openDatePicker(endDate, onEndDateChange)}
              >
                <View className="flex-row items-center bg-transparent">
                  <Ionicons
                    name="calendar-outline"
                    size={16}
                    color={endDate ? colors.textPrimary : colors.textMuted}
                    style={{ marginRight: 6 }}
                  />
                  <Text
                    className="text-sm"
                    style={{
                      color: endDate ? colors.textPrimary : colors.textMuted,
                    }}
                  >
                    {formatDateShort(endDate)}
                  </Text>
                </View>
                {endDate && (
                  <Pressable
                    onPress={(e: GestureResponderEvent) => {
                      e.stopPropagation();
                      onEndDateChange(null);
                    }}
                    hitSlop={8}
                  >
                    <AntDesign
                      name="close"
                      size={14}
                      color={colors.textMuted}
                    />
                  </Pressable>
                )}
              </Pressable>
            </View>
          </View>

          {/* Category Filter */}
          <View className="mb-3">
            <Text
              className="mb-1.5 text-xs font-semibold uppercase tracking-wide"
              style={{ color: colors.textMuted }}
            >
              Category
            </Text>
            <View className="flex-row flex-wrap bg-transparent">
              {CATEGORIES.map((category) => {
                const isSelected = selectedCategory === category.key;
                return (
                  <Pressable
                    key={category.key}
                    className="mb-2 mr-2 flex-row items-center rounded-full px-2.5 py-1.5"
                    style={{
                      backgroundColor: isSelected
                        ? category.color + '20'
                        : colors.listItemBackground,
                      borderWidth: 1,
                      borderColor: isSelected
                        ? category.color
                        : colors.listItemBorder,
                    }}
                    onPress={() =>
                      onCategorySelect(isSelected ? null : category.key)
                    }
                  >
                    <Ionicons
                      name={category.icon as keyof typeof Ionicons.glyphMap}
                      size={14}
                      color={isSelected ? category.color : colors.textMuted}
                      style={{ marginRight: 4 }}
                    />
                    <Text
                      className="text-xs font-medium"
                      style={{
                        color: isSelected ? category.color : colors.textMuted,
                      }}
                    >
                      {category.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          {/* Action Buttons Row */}
          <View className="mt-2 flex-row items-center justify-between">
            {/* Clear All - only when filters active */}
            {hasActiveFilters ? (
              <Pressable
                className="flex-row items-center rounded-lg px-3 py-2"
                style={{ backgroundColor: colors.balanceNegative + '15' }}
                onPress={onClearAll}
              >
                <AntDesign
                  name="close"
                  size={14}
                  color={colors.balanceNegative}
                  style={{ marginRight: 4 }}
                />
                <Text
                  className="text-sm font-medium"
                  style={{ color: colors.balanceNegative }}
                >
                  Clear
                </Text>
              </Pressable>
            ) : (
              <View />
            )}

            {/* Done Button - always visible */}
            <Pressable
              className="flex-row items-center rounded-lg px-4 py-2"
              style={{ backgroundColor: colors.textLink + '15' }}
              onPress={() => setIsExpanded(false)}
            >
              <Text
                className="text-sm font-semibold"
                style={{ color: colors.textLink }}
              >
                Done
              </Text>
            </Pressable>
          </View>
        </View>
      </AnimatedView>

      {/* Active Filter Chips (when collapsed) */}
      {hasActiveFilters && (
        <Animated.View style={[{ marginHorizontal: 16 }, chipsStyle]}>
          <View className="flex-row flex-wrap bg-transparent">
            {selectedUser && (
              <View
                className="mb-1 mr-2 flex-row items-center rounded-full px-2.5 py-1"
                style={{ backgroundColor: colors.textLink + '15' }}
              >
                <AntDesign
                  name="user"
                  size={12}
                  color={colors.textLink}
                  style={{ marginRight: 4 }}
                />
                <Text
                  className="mr-1.5 text-xs font-medium"
                  style={{ color: colors.textLink }}
                  numberOfLines={1}
                >
                  {selectedUser.name}
                </Text>
                <Pressable onPress={() => onUserSelect(null)} hitSlop={6}>
                  <AntDesign name="close" size={12} color={colors.textLink} />
                </Pressable>
              </View>
            )}
            {selectedCategory &&
              (() => {
                const category = getCategory(selectedCategory);
                return (
                  <View
                    className="mb-1 mr-2 flex-row items-center rounded-full px-2.5 py-1"
                    style={{ backgroundColor: colors.textLink + '15' }}
                  >
                    <Ionicons
                      name={
                        (category?.icon ??
                          'pricetag-outline') as keyof typeof Ionicons.glyphMap
                      }
                      size={12}
                      color={colors.textLink}
                      style={{ marginRight: 4 }}
                    />
                    <Text
                      className="mr-1.5 text-xs font-medium"
                      style={{ color: colors.textLink }}
                      numberOfLines={1}
                    >
                      {category?.label ?? selectedCategory}
                    </Text>
                    <Pressable
                      onPress={() => onCategorySelect(null)}
                      hitSlop={6}
                    >
                      <AntDesign
                        name="close"
                        size={12}
                        color={colors.textLink}
                      />
                    </Pressable>
                  </View>
                );
              })()}
            {(startDate || endDate) && (
              <View
                className="mb-1 mr-2 flex-row items-center rounded-full px-2.5 py-1"
                style={{ backgroundColor: colors.textLink + '15' }}
              >
                <Ionicons
                  name="calendar-outline"
                  size={12}
                  color={colors.textLink}
                  style={{ marginRight: 4 }}
                />
                <Text
                  className="mr-1.5 text-xs font-medium"
                  style={{ color: colors.textLink }}
                >
                  {startDate && endDate
                    ? `${formatDateShort(startDate)} - ${formatDateShort(endDate)}`
                    : startDate
                      ? `From ${formatDateShort(startDate)}`
                      : `Until ${formatDateShort(endDate)}`}
                </Text>
                <Pressable
                  onPress={() => {
                    onStartDateChange(null);
                    onEndDateChange(null);
                  }}
                  hitSlop={6}
                >
                  <AntDesign name="close" size={12} color={colors.textLink} />
                </Pressable>
              </View>
            )}
          </View>
        </Animated.View>
      )}
    </View>
  );
};

export default TransactionFilterPanel;
