import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { Pressable, PressableProps, StyleSheet } from 'react-native';

type FloatingButtonProps = PressableProps;

export default function FloatingButton(props: FloatingButtonProps) {
  return (
    <Pressable
      className="absolute bottom-6 right-6 z-30 h-14 w-14 items-center justify-center rounded-full bg-blue-500"
      style={({ pressed }) => [
        styles.shadow,
        {
          opacity: pressed ? 0.8 : 1, // iOS press feedback
        },
        typeof props.style === 'function'
          ? props.style({ pressed, hovered: false, focused: false })
          : props.style,
      ]}
      android_ripple={{ color: 'rgba(255, 255, 255, 0.2)', borderless: true }}
      {...props}
    >
      <MaterialIcons name="add" size={32} color="white" />
    </Pressable>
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
});
