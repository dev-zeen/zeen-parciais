import { forwardRef, useState, type ComponentRef } from 'react';
import {
  Pressable as NativePressable,
  type GestureResponderEvent,
  type PressableProps,
  type PressableStateCallbackType,
} from 'react-native';

/**
 * Pressable que resolve `style` em função do estado antes de entregar ao React Native.
 * O NativeWind 4 envolve o Pressable nativo e descarta estilos passados como função.
 */
export const Pressable = forwardRef<ComponentRef<typeof NativePressable>, PressableProps>(function Pressable(
  { style, onPressIn, onPressOut, ...props },
  ref
) {
  const [pressed, setPressed] = useState(false);
  const resolvedStyle =
    typeof style === 'function' ? style({ pressed, hovered: false } as PressableStateCallbackType) : style;

  const handlePressIn = (event: GestureResponderEvent) => {
    setPressed(true);
    onPressIn?.(event);
  };

  const handlePressOut = (event: GestureResponderEvent) => {
    setPressed(false);
    onPressOut?.(event);
  };

  return (
    <NativePressable ref={ref} {...props} onPressIn={handlePressIn} onPressOut={handlePressOut} style={resolvedStyle} />
  );
});
