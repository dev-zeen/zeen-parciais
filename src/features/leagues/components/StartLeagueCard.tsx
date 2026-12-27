import { Feather } from '@expo/vector-icons';
import { useState } from 'react';
import { View } from 'react-native';

import { appAlert } from '@/components/ui/AppAlert';
import { AppText } from '@/components/ui/AppText';
import { Card } from '@/components/ui/Card';
import { PrimaryAction } from '@/components/ui/PrimaryAction';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { useTokens } from '@/hooks/useTokens';

import { useLeagueActions, useLeagueStartPlan } from '../hooks/useLeagues';
import type { League } from '../types';
import { leagueErrorMessage, stageLabel } from '../utils/leagueErrors';

const LEGS = [
  { value: '1' as const, label: 'Turno único' },
  { value: '2' as const, label: 'Turno e returno' },
];

const STAGES_FROM_FINAL = ['FINAL', 'SEMIFINAL', 'QUARTERFINAL', 'ROUND_OF_16', 'ROUND_OF_32'];

function stageNames(stages: number) {
  return Array.from({ length: stages }, (_, index) => {
    const fromFinal = stages - 1 - index;
    return STAGES_FROM_FINAL[fromFinal]
      ? stageLabel(STAGES_FROM_FINAL[fromFinal])
      : `Fase ${index + 1}`;
  });
}

export function StartLeagueCard({ league }: { league: League }) {
  const { colors, spacing, radius } = useTokens();
  const actions = useLeagueActions(league.id);
  const [legs, setLegs] = useState<'1' | '2'>('1');
  const knockout = league.format === 'KNOCKOUT';
  const plan = useLeagueStartPlan(
    league.id,
    knockout ? 1 : Number(legs),
    league.members.length > 1
  );
  const data = plan.data;
  const tooSmall = league.members.length < 2;

  return (
    <Card style={{ gap: spacing.sm }}>
      <AppText variant="title" weight="medium">
        {knockout ? 'Iniciar o mata-mata' : 'Iniciar os pontos corridos'}
      </AppText>
      {tooSmall ? (
        <AppText color="textSecondary">Convide pelo menos mais 1 time para começar.</AppText>
      ) : null}
      {!knockout && !tooSmall ? (
        <SegmentedControl options={LEGS} value={legs} onChange={setLegs} />
      ) : null}
      {data ? (
        <View style={{ gap: spacing.xs }}>
          {knockout ? (
            stageNames(data.stages).map((name, index) => (
              <View
                key={name}
                style={{ flexDirection: 'row', justifyContent: 'space-between', gap: spacing.xs }}>
                <AppText
                  weight="medium"
                  color={index === data.stages - 1 ? 'primaryText' : undefined}>
                  {name}
                </AppText>
                <AppText color="textSecondary">Rodada {data.firstRound + index}</AppText>
              </View>
            ))
          ) : (
            <AppText>
              {data.lastRound - data.firstRound + 1} rodadas: da {data.firstRound} até a{' '}
              {data.lastRound}.
            </AppText>
          )}
          <AppText variant="label" color="textSecondary">
            {knockout
              ? 'Cada confronto vale uma rodada. Passa quem fizer mais pontos; no empate, passa o melhor cabeça de chave.'
              : 'Vitória vale 3 pontos e empate, 1. Desempate: vitórias, depois pontos feitos.'}
          </AppText>
          {!data.fits ? (
            <View
              style={{
                flexDirection: 'row',
                gap: spacing.xs,
                padding: spacing.xs,
                borderRadius: radius.md,
                backgroundColor: colors.dangerSubtle,
              }}>
              <Feather name="alert-triangle" size={16} color={colors.dangerText} />
              <AppText variant="label" weight="medium" color="dangerText" style={{ flex: 1 }}>
                A temporada termina na rodada {data.seasonLastRound}. Não há rodadas suficientes
                {knockout ? ' para todas as fases.' : '. Escolha turno único ou comece antes.'}
              </AppText>
            </View>
          ) : null}
        </View>
      ) : plan.error ? (
        <AppText color="textSecondary">{leagueErrorMessage(plan.error)}</AppText>
      ) : null}
      <PrimaryAction
        title={knockout ? 'Sortear e iniciar' : 'Sortear confrontos e iniciar'}
        icon="play"
        busy={actions.start.isPending}
        disabled={tooSmall || !data?.fits}
        onPress={() =>
          appAlert(
            'Começar a liga?',
            'O sorteio é feito uma vez só e ninguém mais entra na liga.',
            [
              { text: 'Cancelar', style: 'cancel' },
              {
                text: 'Começar',
                onPress: () => actions.start.mutate(knockout ? undefined : Number(legs)),
              },
            ]
          )
        }
      />
    </Card>
  );
}
