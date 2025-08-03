import React from 'react';
import { TextInput, View } from 'react-native';

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

const SearchBar: React.FC<SearchBarProps> = ({
  value,
  onChange,
  placeholder,
}) => (
  <View className="my-2 px-4">
    <TextInput
      className="rounded-md border border-gray-300 bg-white px-3 py-2 text-base text-gray-800"
      placeholder={placeholder || 'Search transactions'}
      value={value}
      onChangeText={onChange}
      autoCapitalize="none"
      autoCorrect={false}
      clearButtonMode="while-editing"
      accessibilityLabel="Search transactions"
    />
  </View>
);

export default SearchBar;
