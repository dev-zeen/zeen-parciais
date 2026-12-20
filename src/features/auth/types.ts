export type UserRole = 'USER' | 'ADMIN';

export type AuthUser = {
  id: string;
  email: string;
  fullName: string;
  handle: string;
  role: UserRole;
  status: 'ACTIVE' | 'BLOCKED' | 'DELETED';
  emailVerified: boolean;
};

export type AuthSession = {
  accessToken: string;
  expiresAt: string;
  refreshToken: string;
  refreshExpiresAt: string;
  user: AuthUser;
};

export type LoginResult =
  | { step: 'DONE'; challengeId: null; session: AuthSession }
  | { step: 'MFA'; challengeId: string; session: null }
  | { step: 'PASSWORD_CHANGE'; challengeId: string; session: null };

export type SocialLoginResult =
  | { step: 'DONE'; session: AuthSession }
  | { step: 'REGISTERED'; session: null };

export type Club = { id: number; name: string; shortName: string; shieldUrl: string | null };

export type FavoriteClubs = { seasonYear: number | null; featured: Club[]; others: Club[] };

export type SignupProfile = {
  fullName: string;
  teamName: string;
  birthDate: string;
  favoriteClubId?: number;
  cpf?: string;
  phone?: string;
  state?: string;
  city?: string;
  marketingOptIn: boolean;
  acceptedTermsVersion: string;
};

export type Registration = SignupProfile & { email: string };

export type Registered = { email: string; initialPasswordFormat: string };

export type SocialProvider = 'apple' | 'google';

export type AuthStatus = 'loading' | 'signedOut' | 'signedIn';
