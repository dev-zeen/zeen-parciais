import { Stack } from 'expo-router';

export default function StackLayout() {
  return (
    <Stack screenOptions={{ gestureEnabled: true, fullScreenGestureEnabled: true }}>
      <Stack.Screen name="index" options={{ headerShown: false }} />
      <Stack.Screen name="matches/[id]" options={{ headerShown: false }} />
    </Stack>
  );
}
