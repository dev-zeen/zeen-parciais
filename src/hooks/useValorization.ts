import { useEffect, useMemo, useState } from 'react';

import { APPRECIATIONS } from '@/constants/Keys';
import useMarketStatus from '@/hooks/useMarketStatus';
import { Appreciations } from '@/models/Player';
import { useGetMarket } from '@/queries/market.query';
import { useGetAppreciations } from '@/queries/players.query';
import { onGetFromStorage } from '@/utils/asyncStorage';

const NO_VALORIZATIONS: Appreciations = { atletas: {} };

const useValorization = () => {
  const { isMarketClose, allowRequest } = useMarketStatus();

  const { data: market } = useGetMarket();

  const {
    data: liveValorizations,
    isLoading: isLoadingValorizations,
    refetch: onRefetchValorizations,
    isRefetching: isRefetchingValorizations,
  } = useGetAppreciations(!!allowRequest, isMarketClose);

  const [storedValorizations, setStoredValorizations] = useState<Appreciations | null>(null);
  const [isStorageLoading, setIsStorageLoading] = useState(true);

  useEffect(() => {
    // Mercado aberto não usa o cache: o carregamento é derivado abaixo.
    if (!isMarketClose) return;
    onGetFromStorage<Appreciations>(APPRECIATIONS).then((res) => {
      setStoredValorizations(res ?? null);
      setIsStorageLoading(false);
    });
  }, [isMarketClose]);

  const valorizations = useMemo<Appreciations | undefined>(() => {
    // Mercado fechado: a resposta da consulta (atualizada a cada 30 s) e, até ela
    // chegar, a última cópia salva no aparelho. Uma resposta vazia vale: ninguém jogou ainda,
    // e a variação da rodada anterior não pode aparecer como parcial desta.
    if (isMarketClose) {
      return liveValorizations ?? storedValorizations ?? NO_VALORIZATIONS;
    }

    return market?.atletas
      .filter((a) => a.entrou_em_campo)
      .reduce(
        (acc, a) => ({
          ...acc,
          atletas: {
            ...acc.atletas,
            [a.atleta_id]: {
              posicao_id: a.posicao_id,
              variacao_num: a.variacao_num,
            },
          },
        }),
        { atletas: {} } as Appreciations
      );
  }, [isMarketClose, liveValorizations, storedValorizations, market?.atletas]);

  return {
    valorizations,
    isLoadingValorizations: isLoadingValorizations || (isMarketClose && isStorageLoading),
    onRefetchValorizations: allowRequest ? onRefetchValorizations : () => null,
    isRefetchingValorizations,
  };
};

export default useValorization;
