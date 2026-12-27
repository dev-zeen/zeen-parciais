import { useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { ScrollView } from 'react-native';

import { SafeAreaViewContainer } from '@/components/structure/SafeAreaViewContainer';
import { AppText } from '@/components/ui/AppText';
import { FormError } from '@/components/ui/FormError';
import { PrimaryAction } from '@/components/ui/PrimaryAction';
import { TextField } from '@/components/ui/TextField';
import { GET_MY_CLUB } from '@/constants/QueryKeys';
import { contentWidth } from '@/styles/tokens';
import { useTabBarSpacing } from '@/hooks/useTabBarSpacing';
import { useTokens } from '@/hooks/useTokens';
import { apiErrorCode, isNetworkError } from '@/lib/http';

import { teamApi } from '../api/teamApi';

const MESSAGES: Record<string, string> = {
  team_name_taken: 'Já existe um time com esse nome.',
  team_exists: 'Você já tem um time nesta temporada.',
  validation_failed: 'Use de 3 a 30 caracteres.',
};

function errorMessage(error: unknown) {
  if (isNetworkError(error)) return 'Sem conexão com o Fantasy BR. Verifique a internet.';
  const code = apiErrorCode(error);
  return (code && MESSAGES[code]) ?? 'Não deu para criar o time. Tente de novo.';
}

export function CreateTeamScreen() {
  const { spacing } = useTokens();
  const { contentBottom } = useTabBarSpacing();
  const queryClient = useQueryClient();
  const [name, setName] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onCreate = async () => {
    setBusy(true);
    setError(null);
    try {
      await teamApi.createTeam(name.trim());
      await queryClient.invalidateQueries({ queryKey: [GET_MY_CLUB] });
    } catch (failure) {
      setError(errorMessage(failure));
      if (apiErrorCode(failure) === 'team_exists') {
        queryClient.invalidateQueries({ queryKey: [GET_MY_CLUB] }).catch(() => {});
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <SafeAreaViewContainer edges={['top']}>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        automaticallyAdjustKeyboardInsets
        contentContainerStyle={{
          ...contentWidth.form,
          flexGrow: 1,
          justifyContent: 'center',
          padding: spacing.lg,
          paddingBottom: contentBottom,
          gap: spacing.md,
        }}>
        <AppText variant="title" weight="medium">
          Crie seu time
        </AppText>
        <AppText variant="body" color="textSecondary">
          Escolha o nome do seu time para montar a escalação. Você pode trocar o nome uma vez por
          temporada.
        </AppText>
        <TextField
          label="Nome do time"
          value={name}
          onChangeText={setName}
          maxLength={30}
          autoCapitalize="words"
          returnKeyType="done"
          onSubmitEditing={onCreate}
        />
        <FormError message={error} />
        <PrimaryAction
          title="Criar time"
          icon="shield"
          busy={busy}
          disabled={name.trim().length < 3}
          onPress={onCreate}
        />
      </ScrollView>
    </SafeAreaViewContainer>
  );
}
