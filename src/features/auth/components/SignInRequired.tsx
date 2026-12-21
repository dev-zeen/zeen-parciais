import { Redirect } from 'expo-router';

import { useAuth } from '../hooks/useAuth';

export function SignInRequired({ reason }: { reason?: string }) {
  const { status } = useAuth();
  if (status !== 'signedOut') return null;
  return <Redirect href={{ pathname: '/auth', params: reason ? { reason } : {} }} />;
}
