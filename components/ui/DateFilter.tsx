import React from 'react';
import { TouchableOpacity, View } from 'react-native';
import { TextPrimary, TextSecondary } from './Typography';

interface DateFilterProps {
  startDate: Date | null;
  endDate: Date | null;
  onStartDateChange: () => void;
  onEndDateChange: () => void;
}

const formatDate = (date: Date | null) =>
  date ? date.toLocaleDateString() : 'Select date';

const DateFilter: React.FC<DateFilterProps> = ({
  startDate,
  endDate,
  onStartDateChange,
  onEndDateChange,
}) => (
  <View className="mb-2 flex-row items-center justify-between px-4">
    <View className="mr-2 flex-1">
      <TextSecondary className="mb-1 text-xs">From</TextSecondary>
      <TouchableOpacity
        className="rounded-md border border-gray-300 bg-white px-3 py-2 dark:border-gray-700 dark:bg-gray-800"
        onPress={onStartDateChange}
        accessibilityLabel="Select start date"
      >
        <TextPrimary className="text-base">{formatDate(startDate)}</TextPrimary>
      </TouchableOpacity>
    </View>
    <View className="ml-2 flex-1">
      <TextSecondary className="mb-1 text-xs">To</TextSecondary>
      <TouchableOpacity
        className="rounded-md border border-gray-300 bg-white px-3 py-2 dark:border-gray-700 dark:bg-gray-800"
        onPress={onEndDateChange}
        accessibilityLabel="Select end date"
      >
        <TextPrimary className="text-base">{formatDate(endDate)}</TextPrimary>
      </TouchableOpacity>
    </View>
  </View>
);

export default DateFilter;
