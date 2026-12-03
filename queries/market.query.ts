import { useQuery } from '@tanstack/react-query';

import { GET_MARKET, GET_MARKET_STATUS } from '@/constants/Endpoits';
import { Market, MarketStatus } from '@/models/Market';
import api from '@/services/api';
import { marketStatusRefetchInterval } from '@/utils/market';

export const useGetMarketStatus = () =>
  useQuery<MarketStatus>({
    queryKey: [GET_MARKET_STATUS],
    queryFn: () => api.get<MarketStatus>(GET_MARKET_STATUS).then((r) => r.data),
    refetchInterval: (query) =>
      marketStatusRefetchInterval({
        status: query.state.data?.status_mercado,
        closingTimestamp: query.state.data?.fechamento?.timestamp,
        nowMs: Date.now(),
      }),
    refetchOnWindowFocus: true,
    retry: 1,
  });

export const useGetMarket = () =>
  useQuery<Market>({
    queryKey: [GET_MARKET],
    queryFn: () => api.get<Market>(GET_MARKET).then((r) => r.data),
  });
