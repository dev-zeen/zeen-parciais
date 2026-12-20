import { useLocalSearchParams } from 'expo-router';

import { LeagueScreen } from '@/src/features/leagues';

export default function LeagueRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <LeagueScreen id={Number(id)} />;
}
