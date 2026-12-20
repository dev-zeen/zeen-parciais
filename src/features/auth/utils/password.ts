export const MIN_PASSWORD = 8;
export const MAX_PASSWORD = 72;

export const passwordRules = (password: string) => [
  { label: `Pelo menos ${MIN_PASSWORD} caracteres`, ok: password.length >= MIN_PASSWORD },
  {
    label: `No máximo ${MAX_PASSWORD} caracteres`,
    ok: password.length > 0 && password.length <= MAX_PASSWORD,
  },
];

export function passwordProblem(password: string): string | null {
  if (password.length < MIN_PASSWORD) return `Use pelo menos ${MIN_PASSWORD} caracteres.`;
  if (password.length > MAX_PASSWORD) return `Use no máximo ${MAX_PASSWORD} caracteres.`;
  return null;
}
