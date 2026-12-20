/** @type {import('tailwindcss').Config} */

module.exports = {
  content: ['./src/**/*.{js,jsx,ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Nunito-Regular'],
        body: ['Nunito-Regular'],
        light: ['Nunito-Regular'],
        normal: ['Nunito-Regular'],
        regular: ['Nunito-Regular'],
        medium: ['Nunito-Medium'],
        semibold: ['Nunito-Bold'],
        bold: ['Nunito-Bold'],
        extrabold: ['Nunito-Black'],
        black: ['Nunito-Black'],
      },
      colors: {
        primary: {
          DEFAULT: '#FF8A00',
        },
        secondary: {
          DEFAULT: '#0057FF',
        },
        tertiary: {
          DEFAULT: '#00E094',
        },
        folly: {
          DEFAULT: '#FF4365',
        },
        light: {
          DEFAULT: '#F5F5F5',
        },
        dark: {
          DEFAULT: '#0D1117',
        },
      },
    },
  },
  plugins: [],
};
