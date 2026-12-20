import { useQuery } from '@tanstack/react-query';

import { GET_MARKET, GET_MARKET_STATUS } from '@/constants/QueryKeys';
import { fetchMarket, fetchMarketStatus } from '@/src/features/game';
import { Market, MarketStatus } from '@/models/Market';
import { marketStatusRefetchInterval } from '@/utils/market';

export const useGetMarketStatus = () =>
  useQuery<MarketStatus>({
    queryKey: [GET_MARKET_STATUS],
    queryFn: fetchMarketStatus,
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
    queryFn: fetchMarket,
  });
