import { SignInRequired, useAuth } from '@/src/features/auth';
import { LeaguesScreen } from '@/src/features/leagues';

export default function LeaguesTab() {
  const { isAuthenticated } = useAuth();
  if (!isAuthenticated) return <SignInRequired reason="Entre para criar ligas e disputar com os amigos." />;
  return <LeaguesScreen />;
}
