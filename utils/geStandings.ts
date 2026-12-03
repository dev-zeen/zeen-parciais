/**
 * Classificação do Brasileirão vinda do ge (api.globoesporte.globo.com).
 * É a API interna da página de classificação do ge: pública, sem chave, ao vivo
 * durante a rodada e com as faixas (Libertadores, Sul-Americana...) já com as vagas
 * extras da temporada. Não é documentada e pode mudar sem aviso: quando o formato
 * não bate, `parseGeStandings` devolve undefined e o app volta para a tabela
 * calculada com as partidas do Cartola (utils/standings.ts). Funções puras.
 */
import type { Form, StandingRow, Zone } from '@/utils/standings';

/** Id do Brasileirão Série A no ge (o mesmo em todas as temporadas). */
const GE_CHAMPIONSHIP = 'd1a37fa4-e948-43a6-ba53-ab24ab3a45b1';

/**
 * Endereço da classificação de uma temporada. O slug muda todo ano; antes de a
 * temporada nova existir no ge a busca falha e o app usa a tabela do Cartola.
 */
export const geStandingsUrl = (season: number) =>
  `https://api.globoesporte.globo.com/tabela/${GE_CHAMPIONSHIP}/fase/fase-unica-campeonato-brasileiro-${season}/classificacao/`;

type GeRow = {
  ordem: number;
  equipe_id: number;
  sigla?: string;
  nome_popular?: string;
  pontos: number;
  jogos: number;
  vitorias: number;
  empates: number;
  derrotas: number;
  gols_pro: number;
  gols_contra: number;
  saldo_gols: number;
  ultimos_jogos?: string[];
  faixa_classificacao_cor?: string | null;
};

type GeZone = { cor: string; nome: string };

/** O pedaço da resposta do ge que o app usa. */
export type GeStandingsResponse = {
  classificacao?: GeRow[];
  faixas_classificacao?: GeZone[];
  rodada?: { atual?: number };
};

export type GeStandings = {
  rows: StandingRow[];
  /** Faixas que aparecem na tabela, na ordem do ge, para a legenda */
  zones: { zone: Zone; label: string }[];
  /** Rodada atual segundo o ge */
  round?: number;
};

const normalize = (text: string) => text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

/** Nome da faixa no ge → faixa do app (undefined quando não reconhece). */
export function zoneFromName(name: string): Zone | undefined {
  const value = normalize(name);
  if (value.includes('pre-libertadores') || value.includes('pre libertadores')) {
    return 'pre-libertadores';
  }
  if (value.includes('libertadores')) return 'libertadores';
  if (value.includes('sul-americana') || value.includes('sudamericana')) return 'sul-americana';
  if (value.includes('rebaixa')) return 'rebaixamento';
  return undefined;
}

const FORMS: Form[] = ['v', 'e', 'd'];
const isNumber = (value: unknown): value is number =>
  typeof value === 'number' && Number.isFinite(value);

const isRow = (row: GeRow) =>
  !!row &&
  isNumber(row.ordem) &&
  isNumber(row.equipe_id) &&
  isNumber(row.pontos) &&
  isNumber(row.jogos) &&
  isNumber(row.vitorias) &&
  isNumber(row.empates) &&
  isNumber(row.derrotas) &&
  isNumber(row.gols_pro) &&
  isNumber(row.gols_contra) &&
  isNumber(row.saldo_gols);

/**
 * Converte a resposta do ge nas linhas da tabela do app. Devolve undefined se o
 * formato não for o esperado (sem 20 linhas válidas ou sem as faixas), para o app
 * usar a tabela calculada.
 */
export function parseGeStandings(data: unknown): GeStandings | undefined {
  const response = data as GeStandingsResponse | undefined;
  const list = response?.classificacao;
  const bands = response?.faixas_classificacao;
  if (!Array.isArray(list) || list.length === 0 || !list.every(isRow)) return undefined;
  if (!Array.isArray(bands) || bands.length === 0) return undefined;

  const byColor = new Map<string, Zone>();
  const zones: GeStandings['zones'] = [];
  for (const band of bands) {
    const zone = band?.nome ? zoneFromName(band.nome) : undefined;
    if (!zone || !band.cor) continue;
    byColor.set(band.cor.toLowerCase(), zone);
    if (!zones.some((item) => item.zone === zone)) zones.push({ zone, label: band.nome });
  }
  if (zones.length === 0) return undefined;

  const rows = [...list]
    .sort((a, b) => a.ordem - b.ordem)
    .map<StandingRow>((row) => ({
      clubId: row.equipe_id,
      position: row.ordem,
      points: row.pontos,
      played: row.jogos,
      wins: row.vitorias,
      draws: row.empates,
      losses: row.derrotas,
      goalsFor: row.gols_pro,
      goalsAgainst: row.gols_contra,
      goalDiff: row.saldo_gols,
      form: (row.ultimos_jogos ?? []).filter((item): item is Form => FORMS.includes(item as Form)),
      zone: row.faixa_classificacao_cor
        ? byColor.get(row.faixa_classificacao_cor.toLowerCase())
        : undefined,
      name: row.nome_popular,
    }));

  return { rows, zones, round: response?.rodada?.atual };
}
