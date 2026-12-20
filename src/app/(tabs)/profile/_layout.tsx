import { Stack } from 'expo-router';

const hidden = { headerShown: false };

export default function StackLayout() {
  return (
    <Stack screenOptions={{ gestureEnabled: true, fullScreenGestureEnabled: true }}>
      <Stack.Screen name="index" options={hidden} />
      <Stack.Screen name="password" options={hidden} />
      <Stack.Screen name="delete-account" options={hidden} />
    </Stack>
  );
}
