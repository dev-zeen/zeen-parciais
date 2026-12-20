import { useQuery } from '@tanstack/react-query';

import { seasonApi } from '../api/seasonApi';

export const useSeasonSummary = (enabled: boolean) =>
  useQuery({ queryKey: ['fantasy-season', 'summary'], queryFn: seasonApi.summary, enabled });
