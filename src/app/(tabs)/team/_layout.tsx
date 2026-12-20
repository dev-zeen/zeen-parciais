import { Stack } from 'expo-router';

export default function StackLayout() {
  return (
    <Stack screenOptions={{ gestureEnabled: true, fullScreenGestureEnabled: true }}>
      <Stack.Screen
        name="index"
        options={{
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="market/index"
        options={{
          headerShown: false,
          presentation: 'modal',
        }}
      />
    </Stack>
  );
}
