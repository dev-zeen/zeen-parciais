import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { NativeTabs } from 'expo-router/native-tabs';
import { Platform, View } from 'react-native';

import {
  LivePartialFloating,
  renderLivePartialAccessory,
} from '@/components/contexts/live/LivePartialBar';
import { useMarketCloseReminders } from '@/hooks/useMarketCloseReminders';
import { useRoundLive } from '@/hooks/useRoundLive';
import { useTabBadges } from '@/hooks/useTabBadges';
import { useTokens } from '@/hooks/useTokens';

const { Trigger } = NativeTabs;
const { Icon, Label, Badge, VectorIcon } = Trigger;

/**
 * iOS: o espaço da barra de abas é aplicado em cada scroll por useTabBarSpacing,
 * então o ajuste automático do sistema fica desligado para não somar duas vezes.
 * Android: mantém o comportamento padrão (área segura inferior aplicada pelas abas).
 */
const manualInsets = Platform.OS === 'ios';

type IconName = React.ComponentProps<typeof MaterialCommunityIcons>['name'];

/** Ícones próprios das abas Time e Ligas: PNG de 24 pt tingido pelo sistema nas duas plataformas. */
const timeIcon = {
  default: require('@/assets/images/tabs/time-outline.png'),
  selected: require('@/assets/images/tabs/time-filled.png'),
};
const ligasIcon = {
  default: require('@/assets/images/tabs/ligas-outline.png'),
  selected: require('@/assets/images/tabs/ligas-filled.png'),
};

/** Android: contorno quando inativo, preenchido quando ativo (Material 3). */
function androidIcon(outline: IconName, filled: IconName) {
  return {
    default: <VectorIcon family={MaterialCommunityIcons} name={outline} />,
    selected: <VectorIcon family={MaterialCommunityIcons} name={filled} />,
  };
}

/**
 * Barra de abas nativa.
 * iOS 26+: o sistema desenha o material (Liquid Glass) e respeita a preferência de
 * transparência do usuário; por isso não definimos fundo nem blur aqui.
 * Android: NavigationBar do Material 3 com indicador em pill e rótulos sempre visíveis.
 */
export default function TabLayout() {
  const { colors } = useTokens();
  const { hasUnsavedLineup, invitesCount, isBallRolling, hasAccountPending } = useTabBadges();
  const { isRoundLive } = useRoundLive();
  useMarketCloseReminders();

  return (
    // Rodada em andamento: parciais em destaque em todas as abas (acessório nativo no
    // iOS 26+, cartão flutuante acima da barra nos demais).
    <View style={{ flex: 1 }}>
      <NativeTabs
        tintColor={colors.primaryText}
        // Sempre visível: não retrai ao rolar (iOS 26+)
        minimizeBehavior="never"
        badgeBackgroundColor={colors.danger}
        badgeTextColor={colors.dangerForeground}
        // Só Android: no iOS 26+ o fundo é do sistema e estas props não têm efeito.
        backgroundColor={Platform.OS === 'android' ? colors.surface : undefined}
        indicatorColor={colors.primarySubtle}
        rippleColor={colors.primarySubtle}
        labelVisibilityMode="labeled"
        iconColor={
          Platform.OS === 'android'
            ? { default: colors.textSecondary, selected: colors.textPrimary }
            : undefined
        }
        labelStyle={
          Platform.OS === 'android'
            ? { default: { color: colors.textSecondary }, selected: { color: colors.textPrimary } }
            : undefined
        }>
        {renderLivePartialAccessory(isRoundLive)}

        <Trigger name="index" disableAutomaticContentInsets={manualInsets}>
          <Icon
            sf={{ default: 'house', selected: 'house.fill' }}
            src={androidIcon('home-outline', 'home')}
          />
          <Label>Início</Label>
        </Trigger>

        <Trigger name="team" disableAutomaticContentInsets={manualInsets}>
          <Icon src={timeIcon} renderingMode="template" />
          <Label>Time</Label>
          {/* Alterações na escalação ainda não salvas */}
          {hasUnsavedLineup ? <Badge>1</Badge> : null}
        </Trigger>

        <Trigger name="rodada" disableAutomaticContentInsets={manualInsets}>
          <Icon
            sf={{ default: 'bolt', selected: 'bolt.fill' }}
            src={androidIcon('lightning-bolt-outline', 'lightning-bolt')}
          />
          <Label>Rodada</Label>
          {isBallRolling ? <Badge>•</Badge> : null}
        </Trigger>

        <Trigger name="leagues" disableAutomaticContentInsets={manualInsets}>
          <Icon src={ligasIcon} renderingMode="template" />
          <Label>Ligas</Label>
          {invitesCount > 0 ? <Badge>{String(invitesCount)}</Badge> : null}
        </Trigger>

        <Trigger
          name="profile"
          disableAutomaticContentInsets={manualInsets}
          accessibilityLabel={hasAccountPending ? 'Perfil, e-mail não confirmado' : undefined}>
          <Icon
            sf={{ default: 'person', selected: 'person.fill' }}
            src={androidIcon('account-outline', 'account')}
          />
          <Label>Perfil</Label>
          {/* E-mail não confirmado: bloqueia criar liga e aceitar convite */}
          {hasAccountPending ? <Badge>•</Badge> : null}
        </Trigger>
      </NativeTabs>
      <LivePartialFloating />
    </View>
  );
}
