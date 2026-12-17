/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
      colors: {
        bg: {
          primary: 'var(--bg-primary)',
          secondary: 'var(--bg-secondary)',
          card: 'var(--bg-card)',
          elevated: 'var(--bg-elevated)',
        },
        text: {
          primary: 'var(--text-primary)',
          secondary: 'var(--text-secondary)',
          muted: 'var(--text-muted)',
        },
        border: {
          subtle: 'var(--border-subtle)',
          strong: 'var(--border-strong)',
        },
        brand: {
          cyan: '#06B6D4',
          emerald: '#10B981',
        },
      },
      boxShadow: {
        glow: '0 0 28px -4px rgba(6, 182, 212, 0.45), 0 8px 20px -6px rgba(16, 185, 129, 0.35)',
        'glow-lg': '0 0 40px -4px rgba(6, 182, 212, 0.55), 0 12px 28px -6px rgba(16, 185, 129, 0.45)',
        card: 'var(--shadow-card)',
      },
      borderRadius: {
        '2xl': '1rem',
        '3xl': '1.5rem',
      },
    },
  },
  plugins: [],
};
