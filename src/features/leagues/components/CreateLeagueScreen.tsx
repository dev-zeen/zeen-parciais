import { router } from 'expo-router';
import { EmailVerificationCard } from '@/features/auth';
import { useState } from 'react';
import { ScrollView } from 'react-native';

import { SafeAreaViewContainer } from '@/components/structure/SafeAreaViewContainer';
import { ScreenHeader } from '@/components/structure/ScreenHeader';
import { AppText } from '@/components/ui/AppText';
import { FormError } from '@/components/ui/FormError';
import { PrimaryAction } from '@/components/ui/PrimaryAction';
import { TextField } from '@/components/ui/TextField';
import { contentWidth } from '@/styles/tokens';
import { useTabBarSpacing } from '@/hooks/useTabBarSpacing';
import { useTokens } from '@/hooks/useTokens';

import { useCreateLeague } from '../hooks/useLeagues';
import type { LeagueFormat } from '../types';
import { leagueErrorMessage } from '../utils/leagueErrors';

const COPY: Record<LeagueFormat, { title: string; hint: string }> = {
  CLASSIC: {
    title: 'Nova liga clássica',
    hint: 'Soma os pontos de cada rodada. Vence quem fizer mais pontos no período.',
  },
  HEAD_TO_HEAD: {
    title: 'Nova liga de pontos corridos',
    hint: 'Cada rodada vira um confronto entre dois times. Vitória vale 3 pontos e empate, 1. Você escolhe quando começar.',
  },
  KNOCKOUT: {
    title: 'Nova liga mata-mata',
    hint: 'O chaveamento é sorteado quando você começar a liga. Cada fase vale uma rodada: quem fizer mais pontos avança e, no empate, avança o melhor cabeça de chave.',
  },
};

export function CreateLeagueScreen({ format }: { format: LeagueFormat }) {
  const { spacing } = useTokens();
  const { contentBottom } = useTabBarSpacing();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const create = useCreateLeague();
  const copy = COPY[format];

  return (
    <SafeAreaViewContainer edges={['top']}>
      <ScreenHeader title={copy.title} />
      <ScrollView
        automaticallyAdjustKeyboardInsets
        contentContainerStyle={{
          ...contentWidth.form,
          padding: spacing.sm,
          paddingBottom: contentBottom,
          gap: spacing.md,
        }}
        keyboardShouldPersistTaps="handled">
        <EmailVerificationCard reason="Confirme seu e-mail para criar a liga." />
        <AppText color="textSecondary">{copy.hint}</AppText>
        <AppText color="textSecondary">
          Quem cria a liga vira o presidente: convida e cuida dos membros.
        </AppText>
        <TextField label="Nome da liga" value={name} onChangeText={setName} maxLength={50} />
        <TextField
          label="Descrição (opcional)"
          value={description}
          onChangeText={setDescription}
          maxLength={200}
          multiline
        />
        <FormError message={create.error ? leagueErrorMessage(create.error) : null} />
        <PrimaryAction
          title="Criar liga"
          icon="league-create"
          busy={create.isPending}
          disabled={name.trim().length < 3}
          onPress={() =>
            create.mutate(
              { name: name.trim(), description: description.trim(), format },
              {
                onSuccess: (league) =>
                  router.replace({
                    pathname: '/leagues/league/[id]',
                    params: { id: String(league.id) },
                  }),
              }
            )
          }
        />
      </ScrollView>
    </SafeAreaViewContainer>
  );
}
