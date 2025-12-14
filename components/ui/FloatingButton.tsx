import AntDesign from '@expo/vector-icons/AntDesign';
import { Pressable, PressableProps } from 'react-native';

type FloatingButtonProps = PressableProps;
export default function FloatingButton(props: FloatingButtonProps) {
  return (
    <Pressable
      className="absolute bottom-4 right-4 z-30 rounded-full bg-blue-500 p-2"
      {...props}
    >
      <AntDesign name="plus" size={30} color="white" />
    </Pressable>
  );
}
