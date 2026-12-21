import { SignInRequired, useAuth } from '@/features/auth';
import { LeaguesScreen } from '@/features/leagues';

export default function LeaguesTab() {
  const { isAuthenticated } = useAuth();
  if (!isAuthenticated) return <SignInRequired reason="Entre para criar ligas e disputar com os amigos." />;
  return <LeaguesScreen />;
}
