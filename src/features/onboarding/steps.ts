import type { Href } from 'expo-router';
import type { ComponentProps } from 'react';
import type { Feather } from '@expo/vector-icons';

import type { RoundTab } from '@/store/useRoundTabStore';

export type TourStep = {
  route: Href;
  roundTab?: RoundTab;
  icon: ComponentProps<typeof Feather>['name'];
  area: string;
  title: string;
  body: string;
};

export const TOUR_STEPS: TourStep[] = [
  {
    route: '/(tabs)',
    icon: 'home',
    area: 'Início',
    title: 'Tudo da rodada num lugar só',
    body: 'Aqui você vê o seu time, o patrimônio, o status do mercado e quanto tempo falta para ele fechar. Os atalhos levam direto ao que importa.',
  },
  {
    route: '/(tabs)/team',
    icon: 'shield',
    area: 'Time',
    title: 'Monte a sua escalação',
    body: 'Escolha a formação e preencha o campinho com 11 jogadores e um técnico. Toque num jogador para torná-lo capitão (pontos x2) ou vice, que herda a braçadeira se o capitão não entrar em campo.',
  },
  {
    route: '/(tabs)/team',
    icon: 'shopping-cart',
    area: 'Mercado',
    title: 'Compre e venda no mercado',
    body: 'Toque num círculo com "+" para abrir o mercado daquela posição. Filtre por status, preço e clube, ordene por média ou preço e compare dois jogadores. O mercado fecha 5 minutos antes do primeiro jogo.',
  },
  {
    route: '/(tabs)/rodada',
    roundTab: 'jogadores',
    icon: 'zap',
    area: 'Rodada · Jogadores',
    title: 'Parciais ao vivo',
    body: 'Durante os jogos, cada lance vira ponto em tempo real. Busque um jogador pelo nome ou toque no "?" para ver quanto vale cada lance.',
  },
  {
    route: '/(tabs)/rodada',
    roundTab: 'partidas',
    icon: 'activity',
    area: 'Rodada · Partidas',
    title: 'Placares da rodada',
    body: 'Acompanhe os jogos da rodada com placar ao vivo. Toque numa partida para ver os lances de cada jogador.',
  },
  {
    route: '/(tabs)/rodada',
    roundTab: 'tabela',
    icon: 'list',
    area: 'Rodada · Tabela',
    title: 'Classificação em tempo real',
    body: 'A tabela já conta os jogos em andamento. As cores mostram as zonas do campeonato, como título, classificação e rebaixamento.',
  },
  {
    route: '/(tabs)/rodada',
    roundTab: 'calendario',
    icon: 'calendar',
    area: 'Rodada · Calendário',
    title: 'Próximos jogos',
    body: 'Veja os jogos das próximas rodadas para planejar a escalação com antecedência.',
  },
  {
    route: '/(tabs)/leagues',
    icon: 'award',
    area: 'Ligas',
    title: 'Dispute com os amigos',
    body: 'Crie ligas de pontos corridos, de confronto ou mata-mata e convide quem já joga. Quem cria a liga vira o presidente.',
  },
  {
    route: '/(tabs)/profile',
    icon: 'user',
    area: 'Perfil',
    title: 'Sua conta e preferências',
    body: 'Confira seus números na temporada, confirme seu e-mail, escolha o tema e os lembretes. Você pode rever este tutorial aqui quando quiser.',
  },
];
