import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        tempo: {
          cream: '#FAF7F2',
          sand: '#F0EBE3',
          coral: '#FF8A80',
          peach: '#FFAB91',
          sage: '#A5D6A7',
          mint: '#80CBC4',
          lavender: '#B39DDB',
          sky: '#90CAF9',
          dusk: '#5C5470',
          night: '#2D2A3E',
          warning: '#FFB74D',
          danger: '#EF5350',
        },
      },
      fontFamily: {
        sans: ['var(--font-nunito)', 'system-ui', 'sans-serif'],
        display: ['var(--font-outfit)', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        tempo: '1.25rem',
      },
      boxShadow: {
        soft: '0 4px 24px -4px rgba(92, 84, 112, 0.12)',
        card: '0 2px 16px -2px rgba(92, 84, 112, 0.08)',
      },
    },
  },
  plugins: [],
};

export default config;
