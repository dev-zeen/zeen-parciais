import { ReactNode } from 'react';
import { Switch, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { TextField } from '@/components/ui/TextField';
import { useTokens } from '@/hooks/useTokens';

import type { ProfileField, ProfileForm } from '../hooks/useProfileForm';
import { maskBirthDate } from '../utils/birthDate';
import { maskCpf, maskPhone } from '../utils/masks';
import { citiesOf, STATE_OPTIONS } from '../utils/brazil';
import { ClubPicker } from './ClubPicker';
import { SelectField } from './SelectField';
import { FormSection } from './FormSection';

function Toggle({
  label,
  value,
  onChange,
}: {
  label: string;
  value: boolean;
  onChange: (value: boolean) => void;
}) {
  const { colors, spacing } = useTokens();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
      <Switch
        value={value}
        onValueChange={onChange}
        accessibilityLabel={label}
        trackColor={{ true: colors.primary, false: colors.borderStrong }}
      />
      <AppText variant="body" style={{ flex: 1 }}>
        {label}
      </AppText>
    </View>
  );
}

type ProfileFieldsProps = { form: ProfileForm; emailLocked?: boolean };

export function ProfileFields({ form, emailLocked = false }: ProfileFieldsProps) {
  const { spacing } = useTokens();
  const { values, setters, errors } = form;
  const anchor = (field: ProfileField, child: ReactNode) => (
    <View ref={form.anchor(field)}>{child}</View>
  );

  return (
    <View style={{ gap: spacing.md }}>
      <FormSection title="Seus dados" description="Usados para entrar e para proteger a sua conta.">
        {anchor(
          'email',
          <TextField
            label="E-mail"
            required
            value={values.email}
            onChangeText={setters.setEmail}
            editable={!emailLocked}
            keyboardType="email-address"
            autoCapitalize="none"
            autoComplete="email"
            textContentType="emailAddress"
            hint={emailLocked ? 'Veio da sua conta Apple ou Google.' : undefined}
            error={errors.email}
          />
        )}
        {anchor(
          'fullName',
          <TextField
            label="Nome completo"
            required
            value={values.fullName}
            onChangeText={setters.setFullName}
            autoComplete="name"
            textContentType="name"
            error={errors.fullName}
          />
        )}
        {anchor(
          'birthDate',
          <TextField
            label="Data de nascimento"
            required
            value={values.birthDate}
            onChangeText={(text) => setters.setBirthDate(maskBirthDate(text))}
            keyboardType="number-pad"
            placeholder="DD/MM/AAAA"
            maxLength={10}
            hint="Precisa ter 18 anos ou mais. Também é a sua senha inicial, só com números."
            error={errors.birthDate}
          />
        )}
        {anchor(
          'cpf',
          <TextField
            label="CPF"
            value={values.cpf}
            onChangeText={(text) => setters.setCpf(maskCpf(text))}
            keyboardType="number-pad"
            placeholder="000.000.000-00"
            maxLength={14}
            hint="Opcional. Fica criptografado."
            error={errors.cpf}
          />
        )}
        {anchor(
          'phone',
          <TextField
            label="Celular"
            value={values.phone}
            onChangeText={(text) => setters.setPhone(maskPhone(text))}
            keyboardType="phone-pad"
            autoComplete="tel"
            textContentType="telephoneNumber"
            placeholder="(00) 00000-0000"
            maxLength={15}
            hint="Opcional."
            error={errors.phone}
          />
        )}
      </FormSection>

      <FormSection title="No jogo" description="O seu time no Fantasy BR e o clube que você torce.">
        {anchor(
          'teamName',
          <TextField
            label="Nome do time"
            required
            value={values.teamName}
            onChangeText={setters.setTeamName}
            autoCapitalize="words"
            maxLength={40}
            hint="É o nome que aparece nas ligas e nos rankings. Dá para trocar uma vez por temporada."
            error={errors.teamName}
          />
        )}
        {anchor(
          'club',
          <ClubPicker value={values.clubId} onChange={setters.setClubId} error={errors.club} />
        )}
      </FormSection>

      <FormSection
        title="Onde você mora"
        description="Opcional. Ajuda a montar rankings por região.">
        {anchor(
          'state',
          <SelectField
            label="Estado"
            value={values.state || null}
            options={STATE_OPTIONS}
            onChange={(uf) => {
              if (uf !== values.state) setters.setCity('');
              setters.setState(uf);
            }}
            placeholder="Escolha o estado"
            searchPlaceholder="Buscar estado"
            error={errors.state}
          />
        )}
        {anchor(
          'city',
          <SelectField
            label="Cidade"
            value={values.city || null}
            options={values.state ? citiesOf(values.state) : []}
            onChange={setters.setCity}
            placeholder={values.state ? 'Escolha a cidade' : 'Escolha o estado primeiro'}
            searchPlaceholder="Buscar cidade"
            disabled={!values.state}
            error={errors.city}
          />
        )}
      </FormSection>

      <View ref={form.anchor('terms')} style={{ gap: spacing.sm }}>
        <Toggle
          label="Li e aceito os termos de uso e a política de privacidade"
          value={values.acceptedTerms}
          onChange={setters.setAcceptedTerms}
        />
        {errors.terms ? (
          <AppText variant="label" color="dangerText">
            {errors.terms}
          </AppText>
        ) : null}
        <Toggle
          label="Quero receber novidades do Fantasy BR por e-mail"
          value={values.marketingOptIn}
          onChange={setters.setMarketingOptIn}
        />
      </View>
    </View>
  );
}
