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
        navy: '#0A1633',
        cyan: {
          lyra: '#14B8D4',
        },
        gold: {
          star: '#F5B700',
        },
        cloud: '#F4F7FB',
        ink: '#111827',
      },
      fontFamily: {
        heading: ['var(--font-jakarta)', 'sans-serif'],
        sans: ['var(--font-inter)', 'var(--font-ethiopic)', 'sans-serif'],
      },
      borderRadius: {
        lyra: '8px',
      },
    },
  },
  plugins: [],
};
export default config;
