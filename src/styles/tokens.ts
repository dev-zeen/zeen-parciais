/**
 * Fonte única de cores, espaçamentos e tipografia do app.
 * Sem imports de react-native para poder ser lido pelo script de contraste
 * (scripts/check-contrast.mjs).
 */

export type ThemeName = 'light' | 'dark';

/**
 * Regras do design system (valem para o app inteiro):
 * 1. Laranja (`primary`) identifica a marca: ações principais, aba ativa e a rodada atual.
 *    Não use laranja para dizer se algo é bom ou ruim.
 * 2. Cores semânticas comunicam informação: `success` (verde) positivo, `danger` (coral) negativo,
 *    `info` (azul) informação, `warning` (âmbar) atenção. Sempre com texto ou ícone junto.
 * 3. Cada família tem quatro papéis:
 *    - `<cor>`: preenchimento e marcas gráficas (botão, barra, ponto, ícone sobre a superfície).
 *    - `<cor>Foreground`: texto e ícone sobre o preenchimento `<cor>`.
 *    - `<cor>Subtle`: fundo suave (badge, chip selecionado, faixa de aviso).
 *    - `<cor>Text`: a mesma cor escurecida (claro) ou clareada (escuro) para virar texto
 *      legível sobre `background`, `surface` e `<cor>Subtle` (WCAG AA, 4.5:1).
 */
export type Palette = {
  /** Fundo da tela */
  background: string;
  /** Cards e sheets */
  surface: string;
  /** Chips, campos e áreas rebaixadas dentro de um card */
  surfaceSecondary: string;
  /** Sheets, modais, toasts e menus sobre o conteúdo */
  surfaceElevated: string;
  /** Divisória e contorno suave de card */
  border: string;
  /** Contorno de botões, campos e controles, visível sobre o fundo (3:1) */
  borderStrong: string;

  textPrimary: string;
  textSecondary: string;
  /** Legendas e metadados; ainda AA sobre as superfícies */
  textMuted: string;

  /** Laranja da marca */
  primary: string;
  primaryForeground: string;
  primarySubtle: string;
  primaryText: string;

  /** Roxo suave: indicadores e destaques secundários */
  secondary: string;
  secondaryForeground: string;
  secondarySubtle: string;
  secondaryText: string;

  /** Rosa suave: elementos complementares (nunca texto sobre claro) */
  accent: string;
  accentForeground: string;
  accentSubtle: string;
  accentText: string;

  success: string;
  successForeground: string;
  successSubtle: string;
  successText: string;

  danger: string;
  dangerForeground: string;
  dangerSubtle: string;
  dangerText: string;

  info: string;
  infoForeground: string;
  infoSubtle: string;
  infoText: string;

  warning: string;
  warningForeground: string;
  warningSubtle: string;
  warningText: string;

  /** Cinza azulado: dados neutros e estados indisponíveis */
  neutral: string;
  neutralSubtle: string;

  /** Botão e controle desabilitado */
  disabled: string;
  disabledForeground: string;

  /** Card de destaque da marca (topo da Início, login) */
  hero: string;
  onHero: string;
  heroAccent: string;
  heroChip: string;
  onHeroMuted: string;

  /** Gráficos: cada série tem um papel fixo (ver `chart*` em docs do design system) */
  chartPrimary: string;
  chartPositive: string;
  chartNegative: string;
  chartInfo: string;
  chartSecondary: string;
  chartNeutral: string;
  chartGrid: string;

  overlay: string;
  /** Escurecimento leve: deixa a tela de trás legível (tutorial). */
  scrim: string;
  /** Sombra de superfícies elevadas */
  shadow: string;
};

/** Paleta base da marca (referência). Use os tokens semânticos de `palette` nos componentes. */
export const brandColors = {
  orange: '#F28C28',
  emerald: '#36CFA0',
  blue: '#55A7F7',
  purple: '#A78BFA',
  pink: '#F5BFCB',
  slate: '#8B95A7',
} as const;

export const palette: Record<ThemeName, Palette> = {
  light: {
    background: '#F6F7F9',
    surface: '#FFFFFF',
    surfaceSecondary: '#EEF0F4',
    surfaceElevated: '#FFFFFF',
    border: '#E3E6EC',
    borderStrong: '#7D8698',

    textPrimary: '#121722',
    textSecondary: '#4F5868',
    textMuted: '#626B7C',

    primary: brandColors.orange,
    primaryForeground: '#1F1205',
    primarySubtle: '#FDEBD8',
    primaryText: '#A14F00',

    secondary: brandColors.purple,
    secondaryForeground: '#1E1145',
    secondarySubtle: '#EFEAFE',
    secondaryText: '#6941C6',

    accent: brandColors.pink,
    accentForeground: '#4A1424',
    accentSubtle: '#FDEEF1',
    accentText: '#A3364F',

    success: brandColors.emerald,
    successForeground: '#04291D',
    successSubtle: '#DDF7EE',
    successText: '#0B7A57',

    danger: '#EF5D5D',
    dangerForeground: '#2A0606',
    dangerSubtle: '#FDE7E6',
    dangerText: '#B42318',

    info: brandColors.blue,
    infoForeground: '#04203D',
    infoSubtle: '#E3F0FE',
    infoText: '#1E63B5',

    warning: '#F5B83D',
    warningForeground: '#2B1D00',
    warningSubtle: '#FEF1D6',
    warningText: '#8A5A00',

    neutral: brandColors.slate,
    neutralSubtle: '#EEF0F4',

    disabled: '#DDE1E7',
    disabledForeground: '#576070',

    hero: '#FFF4E8',
    onHero: '#2A1700',
    heroAccent: '#A04E00',
    heroChip: '#FDE3C8',
    onHeroMuted: '#7A4A16',

    // Tons um pouco mais fortes que a paleta base: marcas gráficas pedem 3:1 sobre o card branco.
    chartPrimary: '#D9700F',
    chartPositive: '#1A9A74',
    chartNegative: '#E04848',
    chartInfo: '#2F86E0',
    chartSecondary: '#8A66F0',
    chartNeutral: '#7D8698',
    chartGrid: '#E3E6EC',

    overlay: 'rgba(10, 14, 22, 0.5)',
    scrim: 'rgba(10, 14, 22, 0.22)',
    shadow: '#0A0E16',
  },
  dark: {
    background: '#0E1116',
    surface: '#161A21',
    surfaceSecondary: '#1F242D',
    surfaceElevated: '#232934',
    border: '#2C323D',
    borderStrong: '#6B7486',

    textPrimary: '#F2F4F7',
    textSecondary: '#A4ACBA',
    textMuted: '#8B95A7',

    primary: brandColors.orange,
    primaryForeground: '#1F1205',
    primarySubtle: '#3A2410',
    primaryText: '#F7A353',

    secondary: brandColors.purple,
    secondaryForeground: '#1E1145',
    secondarySubtle: '#2A2250',
    secondaryText: brandColors.purple,

    accent: brandColors.pink,
    accentForeground: '#4A1424',
    accentSubtle: '#3D2229',
    accentText: brandColors.pink,

    success: brandColors.emerald,
    successForeground: '#04291D',
    successSubtle: '#0F3329',
    successText: brandColors.emerald,

    danger: '#EF5D5D',
    dangerForeground: '#2A0606',
    dangerSubtle: '#3D1716',
    dangerText: '#F58C86',

    info: brandColors.blue,
    infoForeground: '#04203D',
    infoSubtle: '#10284A',
    infoText: brandColors.blue,

    warning: '#F5B83D',
    warningForeground: '#2B1D00',
    warningSubtle: '#3A2C0B',
    warningText: '#F5B83D',

    neutral: brandColors.slate,
    neutralSubtle: '#262C36',

    disabled: '#2C323D',
    disabledForeground: '#9AA3B2',

    hero: '#3A2410',
    onHero: '#FFFFFF',
    heroAccent: '#F7A353',
    heroChip: '#4A2E14',
    onHeroMuted: '#F2D3AE',

    chartPrimary: brandColors.orange,
    chartPositive: brandColors.emerald,
    chartNegative: '#EF5D5D',
    chartInfo: brandColors.blue,
    chartSecondary: brandColors.purple,
    chartNeutral: brandColors.slate,
    chartGrid: '#2C323D',

    overlay: 'rgba(0, 0, 0, 0.6)',
    scrim: 'rgba(0, 0, 0, 0.35)',
    shadow: '#000000',
  },
};

/** Aplica transparência a um hex de 6 dígitos (ex.: área sob a linha do gráfico). */
export function withAlpha(hex: string, alpha: number): string {
  const value = hex.replace('#', '');
  const [r, g, b] = [0, 2, 4].map((start) => parseInt(value.slice(start, start + 2), 16));
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

/** Cores do campinho, iguais nos dois temas porque ficam sobre o gramado. */
export const field = {
  chipBg: '#FFFFFF',
  chipText: '#111111',
  chipBorder: '#D7DAE0',
  slotBg: 'rgba(255, 255, 255, 0.92)',
  slotBorder: '#FFFFFF',
  slotRing: '#C8D5CC',
  slotIcon: '#8FA597',
} as const;

export const spacing = {
  xxs: 4,
  xs: 8,
  sm: 12,
  md: 16,
  lg: 24,
  xl: 32,
} as const;

/** Larguras de janela (já sem a área segura) em que o layout muda. Valem para qualquer aparelho. */
export const breakpoints = {
  /** A partir daqui cabem duas colunas do tamanho de um celular */
  wide: 700,
  /** Abaixo desta altura a tela é "baixa" (celular deitado) */
  short: 500,
} as const;

const centered = (maxWidth: number) => ({ width: '100%', maxWidth, alignSelf: 'center' }) as const;

/** Largura máxima do conteúdo, centralizado. Em celular em pé não muda nada. */
export const contentWidth = {
  /** Formulários e cartões de diálogo */
  form: centered(560),
  /** Uma coluna de leitura, lista ou tabela */
  reading: centered(820),
  /** Telas em duas colunas */
  wide: centered(1200),
} as const;

/**
 * Raio geral do app: 8px em cards, botões, campos, sheets e avisos (sm, md e lg têm o mesmo valor).
 * `full` só para o que é redondo por natureza: avatar, ponto, chip, badge e botão só de ícone.
 */
export const radius = {
  sm: 8,
  md: 8,
  lg: 8,
  full: 999,
} as const;

/**
 * Satoshi em arquivos estáticos (`assets/fonts/Satoshi-{Regular,Medium,Bold}.ttf`).
 * - Regular (400): padrão de todo texto.
 * - Medium (500): labels, títulos secundários, botões e informações importantes.
 * - Bold (700): títulos principais e destaques pontuais (pontuação, patrimônio).
 * Não existe peso acima de 700 no app.
 */
export const fontFamilies = {
  regular: 'Satoshi-Regular',
  medium: 'Satoshi-Medium',
  bold: 'Satoshi-Bold',
} as const;

/** Família regular, usada quando o texto não define peso. */
export const fontFamily = fontFamilies.regular;

/**
 * Fontes próprias ignoram `fontWeight` (Android) e a fonte variável não troca de peso no aparelho.
 * Por isso cada peso usa um arquivo estático, escolhido pelo `fontWeight`.
 * 600 vira Medium e 800/900 viram Bold: o app não usa Semibold, Extra Bold nem Black.
 */
export function fontFor(weight?: string | number): string {
  const value = Number(weight === 'bold' ? 700 : weight === 'normal' ? 400 : (weight ?? 400));
  if (value >= 700) return fontFamilies.bold;
  if (value >= 500) return fontFamilies.medium;
  return fontFamilies.regular;
}

export const fontSize = {
  caption: 11,
  label: 12,
  body: 14,
  title: 16,
  heading: 20,
  display: 28,
} as const;

export const lineHeight = {
  caption: 14,
  label: 16,
  body: 20,
  title: 22,
  heading: 26,
  display: 34,
} as const;

export const motion = {
  press: 150,
  enter: 250,
} as const;

/**
 * Pares que precisam de contraste (WCAG 2.2): 4.5 para texto, 3 para contornos e marcas gráficas.
 * [frente, fundo, mínimo]. Conferidos por `node scripts/check-contrast.mjs`.
 */
const TEXT_SURFACES: (keyof Palette)[] = [
  'background',
  'surface',
  'surfaceSecondary',
  'surfaceElevated',
];
const FAMILIES = [
  'primary',
  'secondary',
  'accent',
  'success',
  'danger',
  'info',
  'warning',
] as const;

export const contrastPairs: [keyof Palette, keyof Palette, number][] = [
  ...(['textPrimary', 'textSecondary', 'textMuted'] as const).flatMap((text) =>
    TEXT_SURFACES.map((bg) => [text, bg, 4.5] as [keyof Palette, keyof Palette, number])
  ),
  ...FAMILIES.flatMap(
    (family) =>
      [
        [`${family}Foreground`, family, 4.5],
        [`${family}Text`, 'background', 4.5],
        [`${family}Text`, 'surface', 4.5],
        [`${family}Text`, `${family}Subtle`, 4.5],
        ['textPrimary', `${family}Subtle`, 4.5],
      ] as [keyof Palette, keyof Palette, number][]
  ),
  ['disabledForeground', 'disabled', 4.5],
  ['textSecondary', 'neutralSubtle', 4.5],
  ['borderStrong', 'background', 3],
  ['borderStrong', 'surface', 3],
  ['borderStrong', 'surfaceSecondary', 3],
  ['neutral', 'surface', 3],
  ['onHero', 'hero', 4.5],
  ['heroAccent', 'hero', 4.5],
  ['onHero', 'heroChip', 4.5],
  ['onHeroMuted', 'hero', 4.5],
  ['heroAccent', 'heroChip', 4.5],
  ['successText', 'hero', 4.5],
  ['dangerText', 'hero', 4.5],
  ...(
    [
      'chartPrimary',
      'chartPositive',
      'chartNegative',
      'chartInfo',
      'chartSecondary',
      'chartNeutral',
    ] as const
  ).flatMap(
    (series) =>
      [
        [series, 'surface', 3],
        [series, 'background', 3],
      ] as [keyof Palette, keyof Palette, number][]
  ),
];
