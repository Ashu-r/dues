import { View } from '@/components/Themed';
import { useThemeColors } from '@/components/useThemeColor';
import { Ionicons } from '@expo/vector-icons';
import React, { ReactNode } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import Animated, {
  useAnimatedStyle,
  withTiming,
} from 'react-native-reanimated';
import { TextMuted, TextPrimary } from '../Typography';

interface AccordionItemProps {
  title: string;
  isActive: boolean;
  isCompleted: boolean;
  summary?: string;
  onPress: () => void;
  children: ReactNode;
}

export default function AccordionItem({
  title,
  isActive,
  isCompleted,
  summary,
  onPress,
  children,
}: AccordionItemProps) {
  const colors = useThemeColors();

  const animatedStyle = useAnimatedStyle(() => {
    return {
      maxHeight: withTiming(isActive ? 1000 : 0, { duration: 300 }),
      opacity: withTiming(isActive ? 1 : 0, { duration: 300 }),
      overflow: 'hidden',
    };
  });

  return (
    <View
      className="mb-3 rounded-2xl"
      style={{
        backgroundColor: isActive
          ? colors.cardBackground
          : colors.listItemBackground,
        borderWidth: isActive ? 2 : 1,
        borderColor: isActive ? colors.textLink : colors.listItemBorder,
      }}
    >
      {/* Header */}
      <Pressable
        onPress={onPress}
        disabled={!isCompleted && !isActive}
        style={styles.header}
      >
        <View style={styles.headerContent}>
          <TextMuted className="text-sm">{title}</TextMuted>
          {isCompleted && !isActive && summary && (
            <TextPrimary className="mt-1 font-semibold">{summary}</TextPrimary>
          )}
        </View>
        {isCompleted && !isActive && (
          <View
            className="flex-row items-center gap-1 rounded-lg px-3 py-1.5"
            style={{ backgroundColor: colors.textLink + '15' }}
          >
            <Ionicons name="pencil" size={14} color={colors.textLink} />
            <TextPrimary
              className="text-sm font-medium"
              style={{ color: colors.textLink }}
            >
              Edit
            </TextPrimary>
          </View>
        )}
      </Pressable>

      {/* Expanded Content */}
      <Animated.View style={animatedStyle}>{children}</Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    padding: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerContent: {
    flex: 1,
  },
});
