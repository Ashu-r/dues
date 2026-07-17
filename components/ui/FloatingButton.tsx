import { useThemeColors } from '@/components/useThemeColor';
import Ionicons from '@expo/vector-icons/Ionicons';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { ComponentProps, useState } from 'react';
import {
  Pressable,
  PressableProps,
  StyleSheet,
  Text,
  View,
} from 'react-native';

export type FloatingButtonAction = {
  icon: string;
  label: string;
  onPress: () => void;
};

type FloatingButtonProps = PressableProps & {
  /**
   * When provided (non-empty), the FAB becomes a speed-dial: tapping it
   * toggles a small stack of labeled action pills instead of firing
   * `onPress` directly. When omitted/empty, behavior is unchanged from
   * the original single-purpose button.
   */
  actions?: FloatingButtonAction[];
};

export default function FloatingButton({
  actions,
  onPress,
  ...props
}: FloatingButtonProps) {
  const colors = useThemeColors();
  const [expanded, setExpanded] = useState(false);
  const hasActions = !!actions && actions.length > 0;

  const handleMainPress = () => {
    setExpanded((prev) => !prev);
  };

  const handleActionPress = (action: FloatingButtonAction) => {
    setExpanded(false);
    action.onPress();
  };

  return (
    <>
      {hasActions && expanded && (
        <View
          className="absolute bottom-24 right-6 z-30 items-end"
          style={styles.actionsContainer}
          pointerEvents="box-none"
        >
          {actions!.map((action) => (
            <Pressable
              key={action.label}
              onPress={() => handleActionPress(action)}
              className="flex-row items-center rounded-full border px-4 py-2.5"
              style={(state) => [
                styles.shadow,
                styles.actionPill,
                {
                  backgroundColor: colors.cardBackground,
                  borderColor: colors.cardBorder,
                  opacity: state.pressed ? 0.8 : 1,
                },
              ]}
            >
              <Ionicons
                name={action.icon as ComponentProps<typeof Ionicons>['name']}
                size={20}
                color={colors.textPrimary}
              />
              <Text style={[styles.actionLabel, { color: colors.textPrimary }]}>
                {action.label}
              </Text>
            </Pressable>
          ))}
        </View>
      )}
      <Pressable
        className="absolute bottom-6 right-6 z-30 h-14 w-14 items-center justify-center rounded-full bg-blue-500"
        style={(state) => [
          styles.shadow,
          {
            opacity: state.pressed ? 0.8 : 1, // iOS press feedback
          },
          typeof props.style === 'function' ? props.style(state) : props.style,
        ]}
        android_ripple={{ color: 'rgba(255, 255, 255, 0.2)', borderless: true }}
        {...props}
        onPress={hasActions ? handleMainPress : onPress}
      >
        <MaterialIcons
          name="add"
          size={32}
          color="white"
          style={hasActions && expanded ? styles.rotated : undefined}
        />
      </Pressable>
    </>
  );
}

const styles = StyleSheet.create({
  shadow: {
    // Android
    elevation: 8,
    // iOS
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 4.65,
  },
  rotated: {
    transform: [{ rotate: '45deg' }],
  },
  actionsContainer: {
    gap: 12,
  },
  actionPill: {
    gap: 8,
  },
  actionLabel: {
    fontSize: 14,
    fontWeight: '600',
  },
});
