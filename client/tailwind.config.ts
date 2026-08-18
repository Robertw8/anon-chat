import type { Config } from 'tailwindcss';

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#1c2727',
        canvas: '#f4f2ec',
        paper: '#fffdf8',
        sage: {
          50: '#f2f7f3',
          100: '#e2eee5',
          300: '#9dc0a7',
          500: '#477d59',
          600: '#386648',
          700: '#2f523c',
        },
        amber: '#e7a93d',
      },
      boxShadow: {
        lift: '0 20px 60px rgba(36, 49, 46, 0.12)',
        bubble: '0 3px 12px rgba(33, 48, 44, 0.08)',
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        display: ['"DM Sans"', 'Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
} satisfies Config;
