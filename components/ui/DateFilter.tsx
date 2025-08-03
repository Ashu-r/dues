import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';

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
      <Text className="mb-1 text-xs text-gray-600">From</Text>
      <TouchableOpacity
        className="rounded-md border border-gray-300 bg-white px-3 py-2"
        onPress={onStartDateChange}
        accessibilityLabel="Select start date"
      >
        <Text className="text-base text-gray-800">{formatDate(startDate)}</Text>
      </TouchableOpacity>
    </View>
    <View className="ml-2 flex-1">
      <Text className="mb-1 text-xs text-gray-600">To</Text>
      <TouchableOpacity
        className="rounded-md border border-gray-300 bg-white px-3 py-2"
        onPress={onEndDateChange}
        accessibilityLabel="Select end date"
      >
        <Text className="text-base text-gray-800">{formatDate(endDate)}</Text>
      </TouchableOpacity>
    </View>
  </View>
);

export default DateFilter;
