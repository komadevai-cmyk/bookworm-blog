import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        bw: {
          paper: '#FAF7F2',
          parchment: '#F3E9DB',
          ink: '#2A1217',
          inkSoft: '#4A2C33',
          muted: '#6B555B',
          lime: '#93C73E',
          limeDark: '#3A6311',
          navy: '#1E3A8A',
          crimson: '#A31D1B',
          border: 'rgba(42, 18, 23, 0.14)',
        },
      },
      fontFamily: {
        sans: [
          'var(--font-sans-jp)',
          '"Hiragino Sans"',
          '"Hiragino Kaku Gothic ProN"',
          '"Noto Sans JP"',
          '"Yu Gothic"',
          'Meiryo',
          'sans-serif',
        ],
        serif: [
          'var(--font-serif-jp)',
          '"Noto Serif JP"',
          '"Yu Mincho"',
          '"Hiragino Mincho ProN"',
          'serif',
        ],
      },
    },
  },
  plugins: [],
};

export default config;
