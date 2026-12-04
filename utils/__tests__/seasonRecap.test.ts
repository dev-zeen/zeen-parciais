import { describe, expect, it } from '@jest/globals';

import {
  bestSeasonLevel,
  buildSeasonLevels,
  buildSeasonRecap,
  listNationalChampions,
} from '@/utils/seasonRecap';

const history = (rodada_id: number, pontos: number, patrimonio = 100) => ({
  rodada_id,
  pontos,
  patrimonio,
});
const average = (rodada_id: number, pontos: number, patrimonio = 110) => ({
  rodada_id,
  pontos,
  patrimonio,
});

const level = (ranking_id: number, nome: string) => ({
  ranking_id,
  nome,
  descricao: nome,
  cor_base: '000000',
  cor_adorno: '000000',
});

describe('buildSeasonRecap', () => {
  it('compara cada rodada com a média geral e conta a maior sequência acima dela', () => {
    const recap = buildSeasonRecap(
      [history(3, 70), history(1, 50), history(2, 60), history(4, 30, 120)],
      [average(1, 40), average(2, 55), average(3, 60), average(4, 50, 130)]
    );
    expect(recap.rounds.map((r) => r.round)).toEqual([1, 2, 3, 4]);
    expect(recap.roundsCompared).toBe(4);
    expect(recap.roundsAboveAverage).toBe(3);
    expect(recap.longestAboveStreak).toBe(3);
    expect(recap.average).toBe(52.5);
    expect(recap.generalAverage).toBe(51.25);
    expect(recap.finalPatrimony).toBe(120);
    expect(recap.generalFinalPatrimony).toBe(130);
  });

  it('separa os pontos do primeiro e do segundo turno', () => {
    const recap = buildSeasonRecap([history(19, 40), history(20, 60), history(38, 10)]);
    expect(recap.firstHalfPoints).toBe(40);
    expect(recap.secondHalfPoints).toBe(70);
  });

  it('sem médias gerais, nada é comparado', () => {
    const recap = buildSeasonRecap([history(1, 50)], null);
    expect(recap.roundsCompared).toBe(0);
    expect(recap.roundsAboveAverage).toBe(0);
    expect(recap.generalAverage).toBeUndefined();
    expect(recap.rounds[0].aboveAverage).toBe(false);
  });

  it('sem histórico, devolve zeros', () => {
    const recap = buildSeasonRecap(undefined, undefined);
    expect(recap.rounds).toEqual([]);
    expect(recap.average).toBe(0);
    expect(recap.finalPatrimony).toBeUndefined();
  });

  it('média por rodada ignora rodadas sem pontuação', () => {
    expect(buildSeasonRecap([history(1, 0), history(2, 40)]).average).toBe(40);
  });
});

describe('buildSeasonLevels / bestSeasonLevel', () => {
  const levels = [level(2, 'Bronze I'), level(5, 'Prata I'), level(9, 'Ouro II')];

  it('ordena os meses e resolve o nível', () => {
    const months = buildSeasonLevels(
      [
        { ranking_id: 9, mes: 12, posicao: 2018 },
        { ranking_id: 2, mes: 1, posicao: 104044 },
        { ranking_id: 5, mes: 11, posicao: 70873 },
        { ranking_id: 2, mes: 13, posicao: 1 },
      ],
      levels
    );
    expect(months.map((m) => m.monthLabel)).toEqual(['Jan', 'Nov', 'Dez']);
    expect(months[2].level?.nome).toBe('Ouro II');
    expect(bestSeasonLevel(months)?.month).toBe(12);
  });

  it('no empate de nível, vale a melhor posição', () => {
    const months = buildSeasonLevels(
      [
        { ranking_id: 5, mes: 3, posicao: 900 },
        { ranking_id: 5, mes: 4, posicao: 100 },
      ],
      levels
    );
    expect(bestSeasonLevel(months)?.month).toBe(4);
  });

  it('sem tabela de níveis, não há melhor mês', () => {
    const months = buildSeasonLevels([{ ranking_id: 5, mes: 3, posicao: 900 }], undefined);
    expect(months[0].level).toBeUndefined();
    expect(bestSeasonLevel(months)).toBeUndefined();
  });
});

describe('listNationalChampions', () => {
  const champion = (nome: string, nome_liga: string) => ({
    nome,
    nome_cartola: 'Cartoleiro',
    nome_liga,
    pontos: 1,
    patrimonio: 1,
    time_id: 1,
  });

  it('põe Nacional, PRO e Patrimônio primeiro e ignora vazios', () => {
    const list = listNationalChampions({
      patrocinador: champion('C', 'Patrocinador'),
      patrimonio: champion('B', 'Patrimônio'),
      vazio: null,
      nacional: champion('A', 'Nacional'),
    });
    expect(list.map((c) => c.key)).toEqual(['nacional', 'patrimonio', 'patrocinador']);
  });

  it('sem resposta, lista vazia', () => {
    expect(listNationalChampions(null)).toEqual([]);
  });
});
