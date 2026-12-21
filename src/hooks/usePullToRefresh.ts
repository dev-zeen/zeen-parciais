import { useCallback, useState } from 'react';

/**
 * Indicador do "puxar para atualizar" só para a atualização pedida pelo usuário.
 * `isRefetching` do React Query também fica true nas buscas automáticas (parciais
 * a cada 30 s), o que fazia o spinner aparecer sozinho; aqui a tela só muda os dados.
 */
export function usePullToRefresh(refresh: () => unknown) {
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    Promise.resolve()
      .then(refresh)
      .catch(() => {})
      .finally(() => setRefreshing(false));
  }, [refresh]);

  return { refreshing, onRefresh };
}
