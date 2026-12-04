/** Respostas do fim de temporada (`game_over`) da API do Cartola. */

/** Média geral de todos os times numa rodada */
export interface SeasonAverageRound {
  rodada_id: number;
  pontos: number;
  patrimonio: number;
}

/** Nível do cartoleiro num mês */
export interface SeasonRankingMonth {
  ranking_id: number;
  mes: number;
  posicao: number;
}

export interface SeasonRanking {
  rankings_do_ano: SeasonRankingMonth[] | null;
}

interface SeasonSubstitutionPlayer {
  apelido: string;
  foto?: string;
  clube_id: number;
  atleta_id: number;
  posicao_id: number;
  pontos_num: number;
}

export interface SeasonSubstitutions {
  melhor?: {
    entrou: SeasonSubstitutionPlayer;
    saiu: SeasonSubstitutionPlayer;
    rodada_id: number;
    pontos_obtidos: number;
  } | null;
  total_pontos_substituicoes: number;
  total_substituicoes: number;
}

export interface SeasonPlayerHighlight {
  atleta_id: number;
  atleta: {
    apelido: string;
    apelido_abreviado?: string;
    foto?: string;
  };
  clube: {
    id: number;
    abreviacao: string;
    escudos: { '60x60'?: string; '45x45'?: string; '30x30'?: string };
  };
  posicao: { id: number; nome: string; abreviacao: string };
  valor: number;
  /** Só nos destaques por rodada */
  rodada_id: number | null;
}

export interface SeasonPlayerStats {
  maiores_pontuadores_acumulado?: SeasonPlayerHighlight[];
  maiores_pontuadores_rodada?: SeasonPlayerHighlight[];
  menores_pontuadores_rodada?: SeasonPlayerHighlight[];
  mais_valorizados?: SeasonPlayerHighlight[];
  maiores_pontuadores_posicao?: SeasonPlayerHighlight[];
}

export interface NationalChampion {
  nome: string;
  nome_cartola: string;
  url_escudo_png?: string;
  nome_liga: string;
  pontos: number;
  patrimonio: number;
  time_id: number;
}

/** Chave = liga (nacional, pro, patrimonio, patrocinador…) */
export type NationalChampions = Record<string, NationalChampion | null>;
