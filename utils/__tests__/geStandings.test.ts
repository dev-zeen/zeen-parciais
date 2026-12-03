import { describe, expect, it } from '@jest/globals';

import { geStandingsUrl, parseGeStandings, zoneFromName } from '@/utils/geStandings';

const row = (ordem: number, equipe_id: number, cor: string | null) => ({
  ordem,
  equipe_id,
  sigla: `C${equipe_id}`,
  nome_popular: `Clube ${equipe_id}`,
  pontos: 60 - ordem,
  jogos: 38,
  vitorias: 15,
  empates: 10,
  derrotas: 13,
  gols_pro: 50,
  gols_contra: 40,
  saldo_gols: 10,
  ultimos_jogos: ['v', 'e', 'd', 'x'],
  faixa_classificacao_cor: cor,
});

const faixas = [
  { cor: '#0000ff', id: 1, nome: 'Libertadores' },
  { cor: '#00ffff', id: 2, nome: 'Pré-Libertadores' },
  { cor: '#008040', id: 3, nome: 'Sul-Americana' },
  { cor: '#ff0000', id: 4, nome: 'Rebaixados' },
];

describe('parseGeStandings', () => {
  it('converte linhas, faixas e últimos jogos', () => {
    const result = parseGeStandings({
      classificacao: [row(2, 275, '#00FFFF'), row(1, 262, '#0000ff'), row(3, 283, null)],
      faixas_classificacao: faixas,
      rodada: { atual: 38 },
    });
    expect(result?.round).toBe(38);
    expect(result?.rows.map((r) => [r.position, r.clubId, r.zone])).toEqual([
      [1, 262, 'libertadores'],
      [2, 275, 'pre-libertadores'],
      [3, 283, undefined],
    ]);
    expect(result?.rows[0]).toMatchObject({
      points: 59,
      played: 38,
      goalDiff: 10,
      name: 'Clube 262',
    });
    expect(result?.rows[0].form).toEqual(['v', 'e', 'd']);
    expect(result?.zones.map((z) => z.zone)).toEqual([
      'libertadores',
      'pre-libertadores',
      'sul-americana',
      'rebaixamento',
    ]);
  });

  it.each([
    ['sem tabela', { faixas_classificacao: faixas }],
    ['sem faixas', { classificacao: [row(1, 262, null)] }],
    ['linha sem números', { classificacao: [{ ordem: 1 }], faixas_classificacao: faixas }],
    [
      'faixas desconhecidas',
      {
        classificacao: [row(1, 262, null)],
        faixas_classificacao: [{ cor: '#fff', nome: 'Outra' }],
      },
    ],
    ['resposta vazia', undefined],
  ])('formato inesperado (%s) devolve undefined', (_, data) => {
    expect(parseGeStandings(data)).toBeUndefined();
  });
});

describe('zoneFromName', () => {
  it.each([
    ['Libertadores', 'libertadores'],
    ['Pré-Libertadores', 'pre-libertadores'],
    ['Sul-Americana', 'sul-americana'],
    ['Rebaixados', 'rebaixamento'],
    ['Zona de rebaixamento', 'rebaixamento'],
    ['Copa do Brasil', undefined],
  ])('%s → %s', (name, zone) => {
    expect(zoneFromName(name)).toBe(zone);
  });
});

it('monta o endereço da temporada', () => {
  expect(geStandingsUrl(2026)).toContain('fase-unica-campeonato-brasileiro-2026/classificacao/');
});
