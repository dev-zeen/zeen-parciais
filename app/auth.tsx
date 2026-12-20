import { Redirect, useLocalSearchParams } from 'expo-router';

import { AuthScreen, useAuth } from '@/src/features/auth';

export default function AuthRoute() {
  const { reason } = useLocalSearchParams<{ reason?: string }>();
  const { status } = useAuth();
  if (status === 'signedIn') return <Redirect href="/(tabs)" />;
  return <AuthScreen reason={reason} />;
}
