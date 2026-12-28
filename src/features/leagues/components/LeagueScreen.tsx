import { router } from 'expo-router';
import { useState } from 'react';
import { RefreshControl, ScrollView, View } from 'react-native';

import { SafeAreaViewContainer } from '@/components/structure/SafeAreaViewContainer';
import { ScreenHeader } from '@/components/structure/ScreenHeader';
import { appAlert } from '@/components/ui/AppAlert';
import { AppText } from '@/components/ui/AppText';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { FormError } from '@/components/ui/FormError';
import { PrimaryAction } from '@/components/ui/PrimaryAction';
import { Pressable } from '@/components/ui/Pressable';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { StateView } from '@/components/ui/StateView';
import { TextField } from '@/components/ui/TextField';
import { Columns } from '@/components/structure/Columns';
import { contentWidth } from '@/styles/tokens';
import { useTabBarSpacing } from '@/hooks/useTabBarSpacing';
import { useTokens } from '@/hooks/useTokens';

import {
  useLeague,
  useLeagueActions,
  useLeagueBracket,
  useLeagueFixtures,
  useLeagueRanking,
  useLeagueStandings,
} from '../hooks/useLeagues';
import type { BracketEntrant, League } from '../types';
import { FORMAT_LABEL, formatPoints, leagueErrorMessage, stageLabel } from '../utils/leagueErrors';
import { LeagueFinishedCard } from './LeagueFinishedCard';
import { StartLeagueCard } from './StartLeagueCard';

type Tab = 'table' | 'fixtures' | 'bracket' | 'members';

const openTeam = (teamId: number | null) =>
  teamId
    ? router.push({ pathname: '/leagues/club/[id]', params: { id: String(teamId) } })
    : undefined;

function Row({
  left,
  right,
  onPress,
}: {
  left: React.ReactNode;
  right: React.ReactNode;
  onPress?: () => void;
}) {
  const { colors, spacing, radius } = useTokens();
  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.xs,
        padding: spacing.sm,
        backgroundColor: colors.surface,
        borderRadius: radius.md,
      }}>
      <View style={{ flex: 1 }}>{left}</View>
      {right}
    </Pressable>
  );
}

function Classification({ league }: { league: League }) {
  const headToHead = league.format === 'HEAD_TO_HEAD' && !!league.startedAt;
  const ranking = useLeagueRanking(league.id);
  const standings = useLeagueStandings(league.id, headToHead);
  if (headToHead) {
    return (
      <View style={{ gap: 8 }}>
        {(standings.data ?? []).map((row) => (
          <Row
            key={row.teamId}
            onPress={() => openTeam(row.teamId)}
            left={
              <>
                <AppText weight="medium">
                  {row.position}º {row.teamName}
                </AppText>
                <AppText variant="label" color="textSecondary">
                  {row.wins}V {row.draws}E {row.losses}D · {formatPoints(row.pointsFor)} pts feitos
                </AppText>
              </>
            }
            right={
              <AppText variant="title" weight="medium">
                {row.points}
              </AppText>
            }
          />
        ))}
      </View>
    );
  }
  if ((ranking.data ?? []).length === 0) {
    return (
      <StateView
        icon="ranking"
        title="Ainda sem pontos"
        message="A classificação aparece depois da primeira rodada."
      />
    );
  }
  return (
    <View style={{ gap: 8 }}>
      {(ranking.data ?? []).map((row) => (
        <Row
          key={row.teamId}
          onPress={() => openTeam(row.teamId)}
          left={
            <>
              <AppText weight="medium">
                {row.position}º {row.teamName}
              </AppText>
              <AppText variant="label" color="textSecondary">
                @{row.owner.handle}
                {row.blocked ? ' · Bloqueado' : ''}
              </AppText>
            </>
          }
          right={
            <AppText variant="title" weight="medium">
              {formatPoints(row.points)}
            </AppText>
          }
        />
      ))}
    </View>
  );
}

function Fixtures({ league }: { league: League }) {
  const fixtures = useLeagueFixtures(league.id, !!league.startedAt);
  if (!league.startedAt) {
    return (
      <StateView
        icon="calendar"
        title="A liga ainda não começou"
        message="O presidente gera os confrontos quando todos entrarem."
      />
    );
  }
  return (
    <View style={{ gap: 8 }}>
      {(fixtures.data ?? []).map((fixture) => (
        <Row
          key={fixture.id}
          left={
            <>
              <AppText variant="label" color="textSecondary">
                Rodada {fixture.roundNumber}
              </AppText>
              <AppText weight="medium">
                {fixture.home.teamName} x {fixture.away.teamName}
              </AppText>
            </>
          }
          right={
            <AppText weight="medium">
              {fixture.processed
                ? `${formatPoints(fixture.home.points)} x ${formatPoints(fixture.away.points)}`
                : '-'}
            </AppText>
          }
        />
      ))}
    </View>
  );
}

function entrantName(entrant: BracketEntrant | null) {
  if (!entrant) return 'A definir';
  return `${entrant.teamName ?? '—'} (#${entrant.seed})`;
}

function BracketTab({ league }: { league: League }) {
  const { spacing } = useTokens();
  const bracket = useLeagueBracket(league.id, true);
  if (!league.startedAt || (bracket.data && !bracket.data.started)) {
    return (
      <StateView
        icon="bracket"
        title="Chaveamento ainda não sorteado"
        message="O presidente sorteia o chaveamento ao começar a liga."
      />
    );
  }
  if (!bracket.data) {
    return (
      <AppText color="textSecondary">
        {bracket.error ? leagueErrorMessage(bracket.error) : 'Carregando…'}
      </AppText>
    );
  }
  return (
    <View style={{ gap: spacing.md }}>
      {bracket.data.champion ? (
        <Card style={{ gap: spacing.xxs }}>
          <Badge label="Campeão" tone="primary" />
          <AppText variant="title" weight="medium">
            {bracket.data.champion.teamName}
          </AppText>
        </Card>
      ) : null}
      {bracket.data.stages.map((stage) => (
        <View key={stage.stage} style={{ gap: spacing.xs }}>
          <SectionHeader
            title={stageLabel(stage.name)}
            subtitle={`Rodada ${stage.roundNumber}${stage.processed ? ' · encerrada' : ''}`}
          />
          {stage.matches.map((match) => {
            const homeWins = match.winnerSeed != null && match.winnerSeed === match.home?.seed;
            const awayWins = match.winnerSeed != null && match.winnerSeed === match.away?.seed;
            return (
              <Row
                key={match.slot}
                onPress={
                  match.home?.teamId ? () => openTeam(match.home?.teamId ?? null) : undefined
                }
                left={
                  <>
                    <AppText weight={homeWins ? 'bold' : 'regular'}>
                      {entrantName(match.home)}
                    </AppText>
                    <AppText
                      weight={awayWins ? 'bold' : 'regular'}
                      color={match.bye ? 'textSecondary' : undefined}>
                      {match.bye ? 'Folga: avança direto' : entrantName(match.away)}
                    </AppText>
                  </>
                }
                right={
                  match.bye ? null : (
                    <View style={{ alignItems: 'flex-end' }}>
                      <AppText weight={homeWins ? 'bold' : 'regular'}>
                        {formatPoints(match.homePoints)}
                      </AppText>
                      <AppText weight={awayWins ? 'bold' : 'regular'}>
                        {formatPoints(match.awayPoints)}
                      </AppText>
                    </View>
                  )
                }
              />
            );
          })}
        </View>
      ))}
      <AppText variant="label" color="textSecondary">
        Avança quem fizer mais pontos na rodada da fase. No empate, avança o melhor cabeça de chave
        (menor #).
      </AppText>
    </View>
  );
}

function Members({ league }: { league: League }) {
  const { spacing } = useTokens();
  const actions = useLeagueActions(league.id);
  const error = actions.removeMember.error ?? actions.transfer.error;
  const confirm = (title: string, message: string, run: () => void) =>
    appAlert(title, message, [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Confirmar', style: 'destructive', onPress: run },
    ]);
  return (
    <View style={{ gap: spacing.xs }}>
      <FormError message={error ? leagueErrorMessage(error) : null} />
      {league.members.map((member) => {
        const president = member.handle === league.owner.handle;
        return (
          <Card key={member.handle} style={{ gap: spacing.xs }}>
            <Pressable onPress={() => openTeam(member.teamId)}>
              <AppText weight="medium">{member.teamName ?? member.fullName}</AppText>
              <AppText variant="label" color="textSecondary">
                @{member.handle}
              </AppText>
            </Pressable>
            {president ? (
              <View style={{ flexDirection: 'row' }}>
                <Badge label="Presidente" tone="primary" />
              </View>
            ) : league.viewerIsOwner ? (
              <View style={{ flexDirection: 'row', gap: spacing.xs }}>
                <View style={{ flex: 1 }}>
                  <PrimaryAction
                    title="Passar presidência"
                    tone="neutral"
                    onPress={() =>
                      confirm(
                        'Passar a presidência?',
                        `@${member.handle} vira o presidente e você continua na liga como membro.`,
                        () => actions.transfer.mutate(member.handle)
                      )
                    }
                  />
                </View>
                {!league.startedAt ? (
                  <View style={{ flex: 1 }}>
                    <PrimaryAction
                      title="Remover"
                      tone="neutral"
                      onPress={() =>
                        confirm('Remover da liga?', `@${member.handle} sai da liga.`, () =>
                          actions.removeMember.mutate(member.handle)
                        )
                      }
                    />
                  </View>
                ) : null}
              </View>
            ) : null}
          </Card>
        );
      })}
    </View>
  );
}

function PresidentPanel({ league }: { league: League }) {
  const { spacing } = useTokens();
  const actions = useLeagueActions(league.id);
  const [invitee, setInvitee] = useState('');
  const error =
    actions.invite.error ??
    actions.edit.error ??
    actions.approve.error ??
    actions.decline.error ??
    actions.start.error;
  return (
    <View style={{ gap: spacing.sm }}>
      <SectionHeader icon="president" title="Presidência" subtitle="Só você vê esta parte" />
      <FormError message={error ? leagueErrorMessage(error) : null} />
      <Card style={{ gap: spacing.xs }}>
        <TextField
          label="Convidar por @apelido ou e-mail"
          value={invitee}
          onChangeText={setInvitee}
          autoCapitalize="none"
        />
        <PrimaryAction
          title="Enviar convite"
          icon="league-invite"
          busy={actions.invite.isPending}
          disabled={invitee.trim().length < 3}
          onPress={() => actions.invite.mutate(invitee.trim(), { onSuccess: () => setInvitee('') })}
        />
      </Card>
      {league.pendingInvitations.map((invitation) => (
        <Card
          key={invitation.id}
          style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.xs }}>
          <AppText style={{ flex: 1 }}>Convite para @{invitation.invitee.handle}</AppText>
          <PrimaryAction
            title="Cancelar"
            tone="neutral"
            onPress={() => actions.revokeInvitation.mutate(invitation.id)}
          />
        </Card>
      ))}
      {league.format !== 'CLASSIC' && !league.startedAt ? (
        <StartLeagueCard league={league} />
      ) : null}
      <PrimaryAction
        title="Apagar liga"
        icon="trash-2"
        tone="neutral"
        onPress={() =>
          appAlert(
            'Apagar a liga?',
            'A liga e a classificação somem para todos. Não dá para desfazer.',
            [
              { text: 'Cancelar', style: 'cancel' },
              {
                text: 'Apagar',
                style: 'destructive',
                onPress: () => actions.remove.mutate(undefined, { onSuccess: () => router.back() }),
              },
            ]
          )
        }
      />
    </View>
  );
}

export function LeagueScreen({ id }: { id: number }) {
  const { spacing } = useTokens();
  const { contentBottom } = useTabBarSpacing();
  const league = useLeague(id);
  const actions = useLeagueActions(id);
  const [tab, setTab] = useState<Tab>('table');

  if (league.isLoading) {
    return (
      <SafeAreaViewContainer edges={['top']}>
        <ScreenHeader title="Liga" />
        <AppText color="textSecondary" style={{ padding: spacing.sm }}>
          Carregando…
        </AppText>
      </SafeAreaViewContainer>
    );
  }
  if (!league.data) {
    return (
      <SafeAreaViewContainer edges={['top']}>
        <ScreenHeader title="Liga" />
        <StateView
          icon="alert-circle"
          title="Não deu para abrir a liga"
          message={leagueErrorMessage(league.error)}
          actionLabel="Tentar de novo"
          onAction={() => league.refetch()}
        />
      </SafeAreaViewContainer>
    );
  }

  const data = league.data;
  const options = [
    { value: 'table' as const, label: 'Classificação' },
    ...(data.format === 'HEAD_TO_HEAD'
      ? [{ value: 'fixtures' as const, label: 'Confrontos' }]
      : []),
    ...(data.format === 'KNOCKOUT' ? [{ value: 'bracket' as const, label: 'Chaveamento' }] : []),
    { value: 'members' as const, label: `Membros (${data.members.length})` },
  ];

  const content = (
    <>
      {data.finished ? <LeagueFinishedCard league={data} /> : null}
      {data.description ? <AppText color="textSecondary">{data.description}</AppText> : null}
      <SegmentedControl options={options} value={tab} onChange={setTab} />
      {tab === 'table' ? <Classification league={data} /> : null}
      {tab === 'fixtures' ? <Fixtures league={data} /> : null}
      {tab === 'bracket' ? <BracketTab league={data} /> : null}
      {tab === 'members' ? <Members league={data} /> : null}
    </>
  );

  return (
    <SafeAreaViewContainer edges={['top']}>
      <ScreenHeader
        title={data.name}
        subtitle={`${FORMAT_LABEL[data.format]} · presidente @${data.owner.handle}`}
      />
      <ScrollView
        automaticallyAdjustKeyboardInsets
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{
          ...(data.viewerIsOwner ? contentWidth.wide : contentWidth.reading),
          padding: spacing.sm,
          gap: spacing.md,
          paddingBottom: contentBottom,
        }}
        refreshControl={
          <RefreshControl
            refreshing={league.isRefetching}
            onRefresh={() => {
              league.refetch();
            }}
          />
        }>
        {data.viewerIsOwner ? (
          <Columns gap={spacing.md} aside={<PresidentPanel league={data} />}>
            {content}
          </Columns>
        ) : (
          <>
            {content}
            <FormError
              message={actions.leave.error ? leagueErrorMessage(actions.leave.error) : null}
            />
            {!data.startedAt ? (
              <PrimaryAction
                title="Sair da liga"
                icon="log-out"
                tone="neutral"
                onPress={() =>
                  appAlert('Sair da liga?', 'Você pode voltar com um novo convite.', [
                    { text: 'Cancelar', style: 'cancel' },
                    {
                      text: 'Sair',
                      style: 'destructive',
                      onPress: () =>
                        actions.leave.mutate(undefined, { onSuccess: () => router.back() }),
                    },
                  ])
                }
              />
            ) : null}
          </>
        )}
      </ScrollView>
    </SafeAreaViewContainer>
  );
}
