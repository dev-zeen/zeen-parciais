/** @type {import('tailwindcss').Config} */

module.exports = {
  content: ['./src/**/*.{js,jsx,ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      // Satoshi estática: Regular é o padrão; semibold vira Medium e extrabold/black viram Bold.
      fontFamily: {
        sans: ['Satoshi-Regular'],
        body: ['Satoshi-Regular'],
        light: ['Satoshi-Regular'],
        normal: ['Satoshi-Regular'],
        regular: ['Satoshi-Regular'],
        medium: ['Satoshi-Medium'],
        semibold: ['Satoshi-Medium'],
        bold: ['Satoshi-Bold'],
        extrabold: ['Satoshi-Bold'],
        black: ['Satoshi-Bold'],
      },
      // Raio geral do app (radius.md em src/styles/tokens.ts). Em px porque o rem do NativeWind é 14.
      borderRadius: { lg: '8px' },
      // Espelho da paleta de src/styles/tokens.ts para as telas antigas em NativeWind.
      colors: {
        primary: { DEFAULT: '#FF8A00' },
        secondary: { DEFAULT: '#A78BFA' },
        success: { DEFAULT: '#36CFA0' },
        info: { DEFAULT: '#55A7F7' },
        accent: { DEFAULT: '#F5BFCB' },
        neutral: { DEFAULT: '#8B95A7' },
        light: { DEFAULT: '#F6F7F9' },
        dark: { DEFAULT: '#0E1116' },
      },
    },
  },
  // O peso vem só da família (font-medium, font-bold). Sem `fontWeight` o Android não aplica
  // negrito sintético sobre a Satoshi estática.
  corePlugins: { fontWeight: false },
  plugins: [],
};
