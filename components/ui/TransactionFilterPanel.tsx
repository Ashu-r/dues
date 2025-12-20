import { Text, View } from '@/components/Themed';
import { useThemeColors } from '@/components/useThemeColor';
import { User } from '@/utils/data/user';
import AntDesign from '@expo/vector-icons/AntDesign';
import Ionicons from '@expo/vector-icons/Ionicons';
import { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import { styled } from 'nativewind';
import React, { useEffect } from 'react';
import { Pressable } from 'react-native';
import Animated, {
  Easing,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import UserFilterPicker from './UserFilterPicker';

const StyledView = styled(View);
const StyledText = styled(Text);
const StyledPressable = styled(Pressable);

const AnimatedView = Animated.createAnimatedComponent(View);

interface TransactionFilterPanelProps {
  selectedUser: User | null;
  onUserSelect: (user: User | null) => void;
  startDate: Date | null;
  endDate: Date | null;
  onStartDateChange: (date: Date | null) => void;
  onEndDateChange: (date: Date | null) => void;
  onClearAll: () => void;
}

const formatDateShort = (date: Date | null): string => {
  if (!date) return 'Select';
  return date.toLocaleDateString(undefined, {
    day: 'numeric',
    month: 'short',
  });
};

const ANIMATION_DURATION = 300;
const EXPANDED_HEIGHT = 280;

const TransactionFilterPanel: React.FC<TransactionFilterPanelProps> = ({
  selectedUser,
  onUserSelect,
  startDate,
  endDate,
  onStartDateChange,
  onEndDateChange,
  onClearAll,
}) => {
  const colors = useThemeColors();
  const expandProgress = useSharedValue(0);
  const [isExpanded, setIsExpanded] = React.useState(false);

  const activeFilterCount = [selectedUser, startDate, endDate].filter(
    Boolean,
  ).length;
  const hasActiveFilters = activeFilterCount > 0;

  useEffect(() => {
    expandProgress.value = withTiming(isExpanded ? 1 : 0, {
      duration: ANIMATION_DURATION,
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

  const handleClearAll = () => {
    onClearAll();
  };

  // Animated styles
  const containerStyle = useAnimatedStyle(() => {
    const maxHeight = interpolate(
      expandProgress.value,
      [0, 1],
      [0, EXPANDED_HEIGHT],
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
    // Animate height and margin to 0 when expanded so chips don't take up space
    const maxHeight = interpolate(expandProgress.value, [0, 0.3], [50, 0]);
    const marginBottom = interpolate(expandProgress.value, [0, 0.3], [8, 0]);

    return {
      opacity,
      transform: [{ translateY }],
      maxHeight,
      marginBottom,
      overflow: 'hidden' as const,
    };
  });

  return (
    <StyledView className="bg-white dark:bg-gray-900">
      {/* Filter Toggle Button */}
      <StyledPressable
        className="mx-4 mb-2 flex-row items-center justify-between rounded-lg px-3 py-2.5"
        style={{ backgroundColor: colors.cardBackground }}
        onPress={toggleExpanded}
      >
        <StyledView className="flex-row items-center">
          <Ionicons
            name="filter"
            size={18}
            color={hasActiveFilters ? colors.textLink : colors.textMuted}
          />
          <StyledText
            className="ml-2 text-sm font-medium"
            style={{
              color: hasActiveFilters ? colors.textLink : colors.textPrimary,
            }}
          >
            Filters
          </StyledText>
          {hasActiveFilters && (
            <StyledView
              className="ml-2 rounded-full px-2 py-0.5"
              style={{ backgroundColor: colors.textLink + '20' }}
            >
              <StyledText
                className="text-xs font-semibold"
                style={{ color: colors.textLink }}
              >
                {activeFilterCount}
              </StyledText>
            </StyledView>
          )}
        </StyledView>
        <StyledView className="flex-row items-center">
          {hasActiveFilters && !isExpanded && (
            <StyledPressable
              onPress={handleClearAll}
              hitSlop={8}
              className="mr-3"
            >
              <StyledText
                className="text-xs font-medium"
                style={{ color: colors.textLink }}
              >
                Clear
              </StyledText>
            </StyledPressable>
          )}
          <Animated.View style={chevronStyle}>
            <AntDesign name="down" size={14} color={colors.textMuted} />
          </Animated.View>
        </StyledView>
      </StyledPressable>

      {/* Expanded Filter Content */}
      <AnimatedView style={containerStyle}>
        <StyledView
          className="mx-4 mb-4 rounded-lg p-3"
          style={{
            backgroundColor: colors.cardBackground,
            borderColor: colors.cardBorder,
            borderWidth: 1,
          }}
        >
          {/* User Filter */}
          <StyledView className="mb-3">
            <StyledText
              className="mb-1.5 text-xs font-semibold uppercase tracking-wide"
              style={{ color: colors.textMuted }}
            >
              Person
            </StyledText>
            <UserFilterPicker
              selectedUser={selectedUser}
              onSelect={onUserSelect}
              placeholder="All users"
            />
          </StyledView>

          {/* Date Range Filter */}
          <StyledView className="mb-3">
            <StyledText
              className="mb-1.5 text-xs font-semibold uppercase tracking-wide"
              style={{ color: colors.textMuted }}
            >
              Date Range
            </StyledText>
            <StyledView className="flex-row items-center">
              {/* Start Date */}
              <StyledPressable
                className="mr-2 flex-1 flex-row items-center justify-between rounded-lg border px-3 py-2.5"
                style={{
                  borderColor: colors.listItemBorder,
                  backgroundColor: colors.listItemBackground,
                }}
                onPress={() => openDatePicker(startDate, onStartDateChange)}
              >
                <StyledView className="flex-row items-center">
                  <Ionicons
                    name="calendar-outline"
                    size={16}
                    color={startDate ? colors.textPrimary : colors.textMuted}
                    style={{ marginRight: 6 }}
                  />
                  <StyledText
                    className="text-sm"
                    style={{
                      color: startDate ? colors.textPrimary : colors.textMuted,
                    }}
                  >
                    {formatDateShort(startDate)}
                  </StyledText>
                </StyledView>
                {startDate && (
                  <StyledPressable
                    onPress={(e) => {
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
                  </StyledPressable>
                )}
              </StyledPressable>

              <StyledText
                className="mx-1 text-xs"
                style={{ color: colors.textMuted }}
              >
                to
              </StyledText>

              {/* End Date */}
              <StyledPressable
                className="ml-2 flex-1 flex-row items-center justify-between rounded-lg border px-3 py-2.5"
                style={{
                  borderColor: colors.listItemBorder,
                  backgroundColor: colors.listItemBackground,
                }}
                onPress={() => openDatePicker(endDate, onEndDateChange)}
              >
                <StyledView className="flex-row items-center">
                  <Ionicons
                    name="calendar-outline"
                    size={16}
                    color={endDate ? colors.textPrimary : colors.textMuted}
                    style={{ marginRight: 6 }}
                  />
                  <StyledText
                    className="text-sm"
                    style={{
                      color: endDate ? colors.textPrimary : colors.textMuted,
                    }}
                  >
                    {formatDateShort(endDate)}
                  </StyledText>
                </StyledView>
                {endDate && (
                  <StyledPressable
                    onPress={(e) => {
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
                  </StyledPressable>
                )}
              </StyledPressable>
            </StyledView>
          </StyledView>

          {/* Action Buttons Row */}
          <StyledView className="mt-2 flex-row items-center justify-between">
            {/* Clear All - only when filters active */}
            {hasActiveFilters ? (
              <StyledPressable
                className="flex-row items-center rounded-lg px-3 py-2"
                style={{ backgroundColor: colors.balanceNegative + '15' }}
                onPress={handleClearAll}
              >
                <AntDesign
                  name="close"
                  size={14}
                  color={colors.balanceNegative}
                  style={{ marginRight: 4 }}
                />
                <StyledText
                  className="text-sm font-medium"
                  style={{ color: colors.balanceNegative }}
                >
                  Clear
                </StyledText>
              </StyledPressable>
            ) : (
              <StyledView />
            )}

            {/* Done Button - always visible */}
            <StyledPressable
              className="flex-row items-center rounded-lg px-4 py-2"
              style={{ backgroundColor: colors.textLink + '15' }}
              onPress={() => setIsExpanded(false)}
            >
              <StyledText
                className="text-sm font-semibold"
                style={{ color: colors.textLink }}
              >
                Done
              </StyledText>
            </StyledPressable>
          </StyledView>
        </StyledView>
      </AnimatedView>

      {/* Active Filter Chips (when collapsed) */}
      {hasActiveFilters && (
        <Animated.View style={[{ marginHorizontal: 16 }, chipsStyle]}>
          <StyledView className="flex-row flex-wrap">
            {selectedUser && (
              <StyledView
                className="mb-1 mr-2 flex-row items-center rounded-full px-2.5 py-1"
                style={{ backgroundColor: colors.textLink + '15' }}
              >
                <AntDesign
                  name="user"
                  size={12}
                  color={colors.textLink}
                  style={{ marginRight: 4 }}
                />
                <StyledText
                  className="mr-1.5 text-xs font-medium"
                  style={{ color: colors.textLink }}
                  numberOfLines={1}
                >
                  {selectedUser.name}
                </StyledText>
                <StyledPressable onPress={() => onUserSelect(null)} hitSlop={6}>
                  <AntDesign name="close" size={12} color={colors.textLink} />
                </StyledPressable>
              </StyledView>
            )}
            {(startDate || endDate) && (
              <StyledView
                className="mb-1 mr-2 flex-row items-center rounded-full px-2.5 py-1"
                style={{ backgroundColor: colors.textLink + '15' }}
              >
                <Ionicons
                  name="calendar-outline"
                  size={12}
                  color={colors.textLink}
                  style={{ marginRight: 4 }}
                />
                <StyledText
                  className="mr-1.5 text-xs font-medium"
                  style={{ color: colors.textLink }}
                >
                  {startDate && endDate
                    ? `${formatDateShort(startDate)} - ${formatDateShort(endDate)}`
                    : startDate
                      ? `From ${formatDateShort(startDate)}`
                      : `Until ${formatDateShort(endDate)}`}
                </StyledText>
                <StyledPressable
                  onPress={() => {
                    onStartDateChange(null);
                    onEndDateChange(null);
                  }}
                  hitSlop={6}
                >
                  <AntDesign name="close" size={12} color={colors.textLink} />
                </StyledPressable>
              </StyledView>
            )}
          </StyledView>
        </Animated.View>
      )}
    </StyledView>
  );
};

export default TransactionFilterPanel;
