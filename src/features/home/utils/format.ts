const money = new Intl.NumberFormat('pt-BR', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});
const count = new Intl.NumberFormat('pt-BR');

export const formatMoney = (value: number) => `Z$ ${money.format(value)}`;

export const formatPoints = (value: number) => money.format(value);

export const formatCount = (value: number) => count.format(value);

export function initialsOf(name: string) {
  const words = name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .split(/\s+/)
    .filter((word) => word.length > 2 || /^[A-Z0-9]/.test(word));
  const letters = (words.length > 1 ? [words[0], words[words.length - 1]] : [name]).map((word) =>
    word.charAt(0).toUpperCase()
  );
  return letters.join('').slice(0, 2) || 'FB';
}
