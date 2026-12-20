import { Stack } from 'expo-router';

const hidden = { headerShown: false };

export default function StackLayout() {
  return (
    <Stack screenOptions={{ gestureEnabled: true, fullScreenGestureEnabled: true }}>
      <Stack.Screen name="index" options={hidden} />
      <Stack.Screen name="league" options={hidden} />
      <Stack.Screen name="club/[id]" options={hidden} />
      <Stack.Screen name="player/[id]" options={hidden} />
      <Stack.Screen name="invites/index" options={hidden} />
      <Stack.Screen name="create/classic" options={hidden} />
      <Stack.Screen name="create/points" options={hidden} />
      <Stack.Screen name="create/knockout" options={hidden} />
    </Stack>
  );
}
