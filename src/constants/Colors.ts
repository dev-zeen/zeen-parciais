import { palette } from '@/styles/tokens';

/** Derivado de styles/tokens.ts; mantido para a navegação e para Themed.tsx. */
export default {
  light: {
    text: palette.light.textPrimary,
    background: palette.light.surface,
    backgroundFull: palette.light.background,
    tint: palette.light.primary,
    tabIconDefault: palette.light.textSecondary,
    tabIconSelected: palette.light.primary,
  },
  dark: {
    text: palette.dark.textPrimary,
    background: palette.dark.surface,
    backgroundFull: palette.dark.background,
    tint: palette.dark.primary,
    tabIconDefault: palette.dark.textSecondary,
    tabIconSelected: palette.dark.primary,
  },
};
