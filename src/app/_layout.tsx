import '../../global.css';
import '@/lib/nativewind';

import FontAwesome from '@expo/vector-icons/FontAwesome';

import { useFonts } from 'expo-font';
import { DarkTheme, DefaultTheme, SplashScreen, Stack, ThemeProvider } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { View } from 'react-native';

import Providers from './_providers';

import { AppTour } from '@/features/onboarding';

import { AnimatedSplash } from '@/components/structure/AnimatedSplash';
import { AppAlertHost } from '@/components/ui/AppAlert';
import { useThemeColor } from '@/hooks/useThemeColor';

export const unstable_settings = {
  anchor: '(tabs)',
};

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [loaded, error] = useFonts({
    'Nunito-Regular': require('../../assets/fonts/Nunito-Regular.ttf'),
    'Nunito-Medium': require('../../assets/fonts/Nunito-Medium.ttf'),
    'Nunito-Bold': require('../../assets/fonts/Nunito-Bold.ttf'),
    'Nunito-Black': require('../../assets/fonts/Nunito-Black.ttf'),
    ...FontAwesome.font,
  });

  // O splash nativo fica até a splash animada montar; ela o esconde no primeiro layout.
  const [showSplash, setShowSplash] = useState(true);

  if (error) throw error;

  if (!loaded) {
    return null;
  }

  return (
    <View style={{ flex: 1 }}>
      <RootLayoutNav ready={!showSplash} />
      {showSplash ? <AnimatedSplash onFinish={() => setShowSplash(false)} /> : null}
    </View>
  );
}

function RootLayoutNav({ ready }: { ready: boolean }) {
  const colorScheme = useThemeColor();

  return (
    <Providers>
      <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
        <StatusBar style={colorScheme === 'dark' ? 'light' : 'dark'} />
        <Stack screenOptions={{ gestureEnabled: true, fullScreenGestureEnabled: true }}>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen
            name="auth"
            options={{ headerShown: false, gestureEnabled: false, animation: 'fade' }}
          />
          <Stack.Screen name="pontuacao" options={{ headerShown: false }} />
        </Stack>
        <AppAlertHost />
        <AppTour ready={ready} />
      </ThemeProvider>
    </Providers>
  );
}
