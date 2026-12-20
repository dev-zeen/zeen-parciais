import { Stack } from 'expo-router';

export default function StackLayout() {
  return (
    <Stack screenOptions={{ gestureEnabled: true, fullScreenGestureEnabled: true }}>
      <Stack.Screen name="[id]" options={{ headerShown: false }} />
    </Stack>
  );
}
