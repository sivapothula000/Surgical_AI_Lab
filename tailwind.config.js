/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        lab: {
          bg: '#060A13',
          surface: '#0B1220',
          panel: '#10192B',
          elevated: '#162138',
          border: '#1E2D4A',
          borderBright: '#2C426B',
          cyan: '#06B6D4',
          blue: '#3B82F6',
          violet: '#8B5CF6',
          orange: '#F97316',
          emerald: '#10B981',
          rose: '#F43F5E',
          text: '#E2E8F0',
          muted: '#94A3B8',
          dim: '#64748B',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'ui-monospace', 'monospace'],
      },
    },
  },
  plugins: [],
};
