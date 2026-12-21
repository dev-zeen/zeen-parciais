import { useQuery } from '@tanstack/react-query';
import { type ComponentRef, useCallback, useRef, useState } from 'react';
import { View } from 'react-native';

import { authApi } from '../api/authApi';
import type { Registration } from '../types';
import { toIsoBirthDate } from '../utils/birthDate';
import { isCityOf, isState } from '../utils/brazil';
import { digitsOf, isValidCpf, isValidEmail } from '../utils/masks';

const TEAM_NAME_MIN = 3;
const TEAM_NAME_MAX = 40;

export type ProfileField =
  | 'email'
  | 'fullName'
  | 'birthDate'
  | 'cpf'
  | 'phone'
  | 'teamName'
  | 'club'
  | 'state'
  | 'city'
  | 'terms';

export type ProfileErrors = Partial<Record<ProfileField, string>>;

const ORDER: ProfileField[] = [
  'email',
  'fullName',
  'birthDate',
  'cpf',
  'phone',
  'teamName',
  'club',
  'state',
  'city',
  'terms',
];

type Initial = { fullName?: string; email?: string };

export function useProfileForm(initial: Initial = {}) {
  const { data: termsVersion, refetch: refetchTerms } = useQuery({
    queryKey: ['terms'],
    queryFn: authApi.termsVersion,
  });
  const [email, setEmail] = useState(initial.email ?? '');
  const [fullName, setFullName] = useState(initial.fullName ?? '');
  const [teamName, setTeamName] = useState('');
  const [birthDate, setBirthDate] = useState('');
  const [cpf, setCpf] = useState('');
  const [phone, setPhone] = useState('');
  const [state, setState] = useState('');
  const [city, setCity] = useState('');
  const [clubId, setClubId] = useState<number | null>(null);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [marketingOptIn, setMarketingOptIn] = useState(false);
  const [errors, setErrors] = useState<ProfileErrors>({});
  const refs = useRef<Partial<Record<ProfileField, ComponentRef<typeof View> | null>>>({});

  const anchor = useCallback(
    (field: ProfileField) => (node: ComponentRef<typeof View> | null) => {
      refs.current[field] = node;
    },
    []
  );

  const target = useCallback((field: ProfileField) => refs.current[field] ?? null, []);

  const validate = (): { registration: Registration | null; firstError: ProfileField | null } => {
    const next: ProfileErrors = {};
    const isoBirthDate = toIsoBirthDate(birthDate);
    const cleanTeamName = teamName.trim().replace(/\s+/g, ' ');
    const uf = state.trim().toUpperCase();
    if (!isValidEmail(email)) next.email = 'Digite um e-mail válido.';
    if (fullName.trim().split(/\s+/).length < 2) next.fullName = 'Digite o seu nome e sobrenome.';
    if (!isoBirthDate) next.birthDate = 'Use o formato DD/MM/AAAA.';
    if (cpf && !isValidCpf(cpf)) next.cpf = 'CPF inválido. Confira os números.';
    if (phone && ![10, 11].includes(digitsOf(phone).length))
      next.phone = 'Digite o DDD e o número.';
    if (cleanTeamName.length < TEAM_NAME_MIN || cleanTeamName.length > TEAM_NAME_MAX)
      next.teamName = `Use de ${TEAM_NAME_MIN} a ${TEAM_NAME_MAX} caracteres.`;
    if (uf && !isState(uf)) next.state = 'Escolha um estado da lista.';
    if (city && (!uf || !isCityOf(uf, city))) next.city = 'Escolha uma cidade da lista.';
    if (!acceptedTerms) next.terms = 'Aceite os termos de uso para continuar.';
    else if (!termsVersion) {
      next.terms = 'Não conseguimos carregar os termos. Confira a conexão e tente de novo.';
      void refetchTerms();
    }
    setErrors(next);
    const firstError = ORDER.find((field) => next[field]) ?? null;
    if (firstError || !isoBirthDate || !termsVersion) return { registration: null, firstError };
    return {
      firstError: null,
      registration: {
        email: email.trim().toLowerCase(),
        fullName: fullName.trim().replace(/\s+/g, ' '),
        teamName: cleanTeamName,
        birthDate: isoBirthDate,
        favoriteClubId: clubId ?? undefined,
        cpf: cpf ? digitsOf(cpf) : undefined,
        phone: phone ? digitsOf(phone) : undefined,
        state: uf || undefined,
        city: city.trim() || undefined,
        marketingOptIn,
        acceptedTermsVersion: termsVersion,
      },
    };
  };

  return {
    values: {
      email,
      fullName,
      teamName,
      birthDate,
      cpf,
      phone,
      state,
      city,
      clubId,
      acceptedTerms,
      marketingOptIn,
    },
    setters: {
      setEmail,
      setFullName,
      setTeamName,
      setBirthDate,
      setCpf,
      setPhone,
      setState,
      setCity,
      setClubId,
      setAcceptedTerms,
      setMarketingOptIn,
    },
    errors,
    anchor,
    target,
    validate,
  };
}

export type ProfileForm = ReturnType<typeof useProfileForm>;
