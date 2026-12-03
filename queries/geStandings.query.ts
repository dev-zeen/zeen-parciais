import { useQuery } from '@tanstack/react-query';
import axios from 'axios';

import { GeStandings, geStandingsUrl, parseGeStandings } from '@/utils/geStandings';

/** Temporada do Brasileirão: o ano corrente (a de 2026 acaba em dezembro de 2026). */
const currentSeason = () => new Date().getFullYear();

/**
 * Classificação do ge (fonte principal da Tabela). Com o mercado fechado, os jogos
 * estão rolando: atualiza a cada 30 s, como as parciais. Fora disso a tabela não muda,
 * então fica uma hora em cache. Formato inesperado vira erro, e a tela usa a tabela
 * calculada com as partidas do Cartola.
 */
export const useGetGeStandings = (isMarketClose?: boolean) =>
  useQuery<GeStandings>({
    queryKey: ['ge-standings', currentSeason()],
    queryFn: async () => {
      // axios puro: é outro servidor, sem o token e o refresh de services/api
      const { data } = await axios.get(geStandingsUrl(currentSeason()), { timeout: 10_000 });
      const parsed = parseGeStandings(data);
      if (!parsed) throw new Error('Classificação do ge em formato inesperado');
      return parsed;
    },
    staleTime: isMarketClose ? 0 : 1000 * 60 * 60,
    refetchInterval: isMarketClose ? 1000 * 30 : false,
    refetchOnWindowFocus: !!isMarketClose,
    retry: 1,
  });
