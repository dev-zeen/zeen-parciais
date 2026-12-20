import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { FlatList, ListRenderItemInfo, RefreshControl, StyleSheet, View } from 'react-native';

import { Pressable } from '@/components/ui/Pressable';

import { FixtureTicker } from '@/components/contexts/matches/FixtureTicker';
import { MatchCard } from '@/components/contexts/matches/MatchCard';
import { Standings } from '@/components/contexts/matches/Standings';
import { PlayerCard } from '@/components/contexts/players/PlayerCard/PlayerCard';
import { onGetPlayersPlayed } from '@/components/contexts/players/_players.helper';
import { MarketStatusCard } from '@/components/contexts/utils/MarketStatusCard';
import { ErrorScreen } from '@/components/structure/ErrorScreen';
import { LoadingScreen } from '@/components/structure/LoadingScreen';
import { SafeAreaViewContainer } from '@/components/structure/SafeAreaViewContainer';
import { AppText } from '@/components/ui/AppText';
import { SearchField } from '@/components/ui/SearchField';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import useRoundTabStore from '@/store/useRoundTabStore';
import { StateView } from '@/components/ui/StateView';
import { useAuth } from '@/src/features/auth';
import useMarketStatus from '@/hooks/useMarketStatus';
import usePlayerStats from '@/hooks/usePlayerStats';
import { useTabBarSpacing } from '@/hooks/useTabBarSpacing';
import { useTokens } from '@/hooks/useTokens';
import useValorization from '@/hooks/useValorization';
import { usePullToRefresh } from '@/hooks/usePullToRefresh';
import { Match } from '@/models/Matches';
import { Appreciations } from '@/models/Player';
import { Player, PlayerStats } from '@/models/Stats';
import { useGetMyClub } from '@/queries/club.query';
import { useGetMarket } from '@/queries/market.query';
import { useGetMatchs } from '@/queries/matches.query';
import { normalizeQuery } from '@/utils/format';

export interface ScorePlayersProps extends Player {
  valorization?: number;
}

const keyExtractorPlayer = (item: Player) => item.id;
const keyExtractorMatch = (item: Match) => String(item.partida_id);

/** Rodada: pública. Jogadores pontuados e partidas; detalhes da partida pedem login. */
export default function RodadaScreen() {
  const { colors, spacing, radius, minTouch } = useTokens();
  const tabBarSpacing = useTabBarSpacing();
  const { isAuthenticated: isAutheticated } = useAuth();
  const activeTab = useRoundTabStore((state) => state.tab);
  const setActiveTab = useRoundTabStore((state) => state.setTab);
  const [searchQuery, setSearchQuery] = useState('');

  const {
    isMarketClose,
    isSeasonOver,
    allowRequest,
    isLoadingMarketStatus,
    isErrorMarketStatus,
    onRefetchMarketStatus,
  } = useMarketStatus();
  const { data: market } = useGetMarket();
  const { playerStats, onRefetchStats, isLoadingPlayerStats } = usePlayerStats();
  const { onRefetchValorizations, valorizations } = useValorization();
  const {
    data: matches,
    isLoading: isLoadingMatches,
    refetch: onRefetchMatches,
  } = useGetMatchs(isMarketClose);
  const { data: myClub } = useGetMyClub(allowRequest);

  // Mercado fechado: parciais ao vivo; aberto: pontuados da última rodada, vindos do mercado.
  // Sem estatísticas ainda não há clube/posição para mostrar, então a lista fica vazia (como antes).
  const players = useMemo((): ScorePlayersProps[] | undefined => {
    if (!playerStats) return undefined;
    if (isMarketClose) {
      return onGetPlayersPlayed(playerStats as PlayerStats, valorizations as Appreciations);
    }
    return market?.atletas
      .filter((item) => item.entrou_em_campo)
      .map((item) => ({
        id: String(item.atleta_id),
        apelido: item.apelido_abreviado,
        foto: item?.foto,
        pontuacao: item.pontos_num,
        posicao_id: item.posicao_id,
        clube_id: item.clube_id,
        entrou_em_campo: item.entrou_em_campo,
        scout: playerStats.atletas?.[item.atleta_id]?.scout,
        valorization: valorizations?.atletas?.[item.atleta_id]?.variacao_num,
      }))
      .sort((a, b) => b.pontuacao - a.pontuacao);
  }, [isMarketClose, market, playerStats, valorizations]);

  const filteredPlayers = useMemo(() => {
    const query = normalizeQuery(searchQuery);
    if (!query) return players;
    return players?.filter((item) => normalizeQuery(item.apelido).includes(query));
  }, [players, searchQuery]);

  const onRefetchPlayers = useCallback(async () => {
    await Promise.all([onRefetchValorizations(), onRefetchStats()]);
  }, [onRefetchValorizations, onRefetchStats]);
  const playersPull = usePullToRefresh(onRefetchPlayers);
  const matchesPull = usePullToRefresh(onRefetchMatches);

  const renderPlayer = useCallback(
    ({ item: player }: ListRenderItemInfo<ScorePlayersProps>) => (
      <PlayerCard
        player={player}
        club={playerStats?.clubes[String(player.clube_id)]}
        position={playerStats?.posicoes[player.posicao_id]}
        valorization={player.valorization}
      />
    ),
    [playerStats]
  );

  const renderMatch = useCallback(
    ({ item }: ListRenderItemInfo<Match>) => (
      <MatchCard
        match={item}
        players={myClub?.atletas}
        homeClub={matches?.clubes[item.clube_casa_id]}
        awayClub={matches?.clubes[item.clube_visitante_id]}
        isDisabled={!allowRequest || !item.valida}
      />
    ),
    [myClub?.atletas, matches?.clubes, allowRequest]
  );

  if (isErrorMarketStatus) {
    return (
      <ErrorScreen
        message="Não foi possível carregar os dados do mercado."
        onRetry={onRefetchMarketStatus}
      />
    );
  }

  if (isLoadingMarketStatus || isLoadingPlayerStats || isLoadingMatches) {
    return <LoadingScreen title="Carregando Rodada" />;
  }

  const isPlayers = activeTab === 'jogadores';
  const listStyle = { padding: spacing.md, paddingBottom: tabBarSpacing.contentBottom };
  const separator = () => <View style={{ height: spacing.xs }} />;

  return (
    <SafeAreaViewContainer edges={['top']}>
      {/* Topo fixo: status da rodada, alternância e busca */}
      <View style={{ paddingHorizontal: spacing.md, paddingTop: spacing.xs, gap: spacing.sm }}>
        <MarketStatusCard />
        <SegmentedControl
          options={[
            { value: 'jogadores', label: 'Jogadores' },
            { value: 'partidas', label: 'Partidas' },
            {
              value: 'tabela',
              label: 'Tabela',
              accessibilityLabel: 'Classificação do campeonato',
            },
            { value: 'calendario', label: 'Calendário' },
          ]}
          value={activeTab}
          onChange={setActiveTab}
        />
        {isPlayers && players?.length ? (
          <View style={styles.searchRow}>
            <View style={styles.searchField}>
              <SearchField
                value={searchQuery}
                onChangeText={setSearchQuery}
                placeholder="Buscar jogador"
                accessibilityLabel="Buscar jogador pontuado pelo nome"
              />
            </View>
            <Pressable
              onPress={() => router.push('/pontuacao')}
              accessibilityRole="button"
              accessibilityLabel="Como funciona a pontuação"
              accessibilityHint="Abre a explicação dos pontos de cada lance"
              style={({ pressed }) => [
                styles.guideButton,
                {
                  width: minTouch,
                  height: minTouch,
                  borderRadius: radius.md,
                  backgroundColor: colors.surfaceAlt,
                  opacity: pressed ? 0.7 : 1,
                },
              ]}>
              <Feather name="help-circle" size={20} color={colors.textMuted} />
            </Pressable>
          </View>
        ) : null}
      </View>

      {activeTab === 'calendario' ? (
        <FixtureTicker contentContainerStyle={listStyle} />
      ) : activeTab === 'tabela' ? (
        <Standings
          current={matches}
          isMarketClose={isMarketClose}
          contentContainerStyle={listStyle}
        />
      ) : isPlayers ? (
        <FlatList
          data={filteredPlayers}
          keyExtractor={keyExtractorPlayer}
          renderItem={renderPlayer}
          ItemSeparatorComponent={separator}
          contentContainerStyle={listStyle}
          keyboardDismissMode="on-drag"
          keyboardShouldPersistTaps="handled"
          initialNumToRender={12}
          maxToRenderPerBatch={20}
          refreshControl={
            <RefreshControl onRefresh={playersPull.onRefresh} refreshing={playersPull.refreshing} />
          }
          ListHeaderComponent={
            filteredPlayers?.length ? (
              <View style={{ gap: spacing.xs, marginBottom: spacing.xs }}>
                <AppText variant="label" weight="bold" color="textMuted">
                  {isMarketClose ? 'PARCIAIS AO VIVO' : 'PONTUAÇÃO DA ÚLTIMA RODADA'}
                </AppText>
              </View>
            ) : undefined
          }
          ListEmptyComponent={
            players?.length ? (
              <StateView
                icon="search"
                title="Nenhum jogador encontrado"
                message={`Nada com "${searchQuery.trim()}". Confira a grafia.`}
                actionLabel="Limpar busca"
                onAction={() => setSearchQuery('')}
              />
            ) : (
              <StateView
                icon={isSeasonOver ? 'flag' : 'clock'}
                title={isSeasonOver ? 'Temporada encerrada' : 'Ainda sem pontuações'}
                message={
                  isSeasonOver
                    ? 'Não há mais rodadas nesta temporada. As pontuações voltam quando a próxima começar.'
                    : 'Os jogadores aparecem aqui assim que pontuarem durante os jogos.'
                }
              />
            )
          }
        />
      ) : (
        <FlatList
          data={matches?.partidas}
          keyExtractor={keyExtractorMatch}
          renderItem={renderMatch}
          ItemSeparatorComponent={separator}
          contentContainerStyle={listStyle}
          showsVerticalScrollIndicator={false}
          initialNumToRender={10}
          refreshControl={
            <RefreshControl onRefresh={matchesPull.onRefresh} refreshing={matchesPull.refreshing} />
          }
          ListHeaderComponent={
            !isAutheticated && matches?.partidas?.length ? (
              <Pressable
                onPress={() => router.navigate('/(tabs)/team')}
                accessibilityRole="button"
                accessibilityHint="Abre a tela de login"
                style={({ pressed }) => [
                  styles.hint,
                  {
                    minHeight: minTouch,
                    gap: spacing.xs,
                    padding: spacing.sm,
                    marginBottom: spacing.xs,
                    borderRadius: radius.md,
                    backgroundColor: colors.accentContainer,
                    opacity: pressed ? 0.8 : 1,
                  },
                ]}>
                <Feather name="lock" size={16} color={colors.accent} />
                <AppText variant="label" weight="medium" color="accent" style={{ flex: 1 }}>
                  Entre para ver os jogadores de cada partida e quantos são do seu time.
                </AppText>
                <Feather name="chevron-right" size={16} color={colors.accent} />
              </Pressable>
            ) : undefined
          }
          ListEmptyComponent={
            <StateView
              icon="calendar"
              title="Sem partidas"
              message="As partidas da rodada ainda não foram divulgadas."
              actionLabel="Atualizar"
              onAction={() => onRefetchMatches()}
            />
          }
        />
      )}
    </SafeAreaViewContainer>
  );
}

const styles = StyleSheet.create({
  searchRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  searchField: { flex: 1 },
  guideButton: { alignItems: 'center', justifyContent: 'center' },
  hint: {
    flexDirection: 'row',
    alignItems: 'center',
  },
});
