/**
 * Nome do clube para exibição. Na API do Cartola, `nome` e `nome_fantasia` vêm como a
 * sigla ("FLA") e `apelido` é o apelido da torcida ("Mengão"), então usamos uma lista
 * pela sigla e, para clubes fora dela, o `slug` formatado ("sao-paulo" → "Sao Paulo").
 */
import type { Club } from '@/models/Club';

/** Clubes da Série A 2026, pela sigla (`abreviacao`) */
export const CLUB_NAMES: Record<string, string> = {
  BAH: 'Bahia',
  BOT: 'Botafogo',
  CAM: 'Atlético-MG',
  CAP: 'Athletico-PR',
  CFC: 'Coritiba',
  CHA: 'Chapecoense',
  COR: 'Corinthians',
  CRU: 'Cruzeiro',
  FLA: 'Flamengo',
  FLU: 'Fluminense',
  GRE: 'Grêmio',
  INT: 'Internacional',
  MIR: 'Mirassol',
  PAL: 'Palmeiras',
  RBB: 'Bragantino',
  REM: 'Remo',
  SAN: 'Santos',
  SAO: 'São Paulo',
  VAS: 'Vasco',
  VIT: 'Vitória',
};

const fromSlug = (slug: string) =>
  slug
    .split('-')
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');

export function clubName(club?: Pick<Club, 'abreviacao' | 'slug'>): string {
  if (!club) return '?';
  return (
    CLUB_NAMES[club.abreviacao] || (club.slug && fromSlug(club.slug)) || club.abreviacao || '?'
  );
}
