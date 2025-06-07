import { Text, View } from '@/components/Themed';
import { Transaction, formatAmount } from '@/utils/data/dues';
import React from 'react';

interface DueItemProps {
  due: Transaction;
  currentUserId: number;
  otherUserName: string;
  onPress?: () => void;
}

const DueItem = ({
  due,
  currentUserId,
  otherUserName,
  onPress,
}: DueItemProps) => {
  return (
    <View className="border-b border-gray-100 bg-transparent py-3">
      <View className="flex-row items-start justify-between bg-transparent">
        <View className="flex-1 bg-transparent">
          <Text className="font-medium">
            {due.payer === currentUserId ? 'You' : otherUserName} →{' '}
            {due.receiver === currentUserId ? 'You' : otherUserName}
          </Text>
          <Text className="mt-1 text-sm text-gray-600">
            {due.description || 'No description'}
          </Text>
          <Text className="mt-1 text-xs text-gray-500">
            {new Date(due.createdAt).toLocaleDateString()}
          </Text>
        </View>
        <View className="items-end bg-transparent">
          <Text
            className="font-bold"
            style={{
              color: due.payer === currentUserId ? '#EF4444' : '#10B981',
            }}
          >
            ₹{formatAmount(due.amount)}
          </Text>
          <Text
            className={`text-xs ${due.settled ? 'text-green-600' : 'text-orange-600'}`}
          >
            {due.settled ? 'Settled' : 'Pending'}
          </Text>
        </View>
      </View>
    </View>
  );
};

export default DueItem;
