import type { Config } from 'tailwindcss';

// Los colores no son valores fijos — apuntan a las CSS custom properties
// definidas por tema en src/app/globals.css (igual que el prototipo original
// usaba var(--primary), var(--surface), etc.). Así "bg-primary" o
// "text-text-soft" cambian solos según el tema activo, sin tocar componentes.
const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  darkMode: ['class'],
  theme: {
    extend: {
      colors: {
        surface: 'var(--surface)',
        'surface-alt': 'var(--surface-alt)',
        border: 'var(--border)',
        text: 'var(--text)',
        'text-soft': 'var(--text-soft)',
        primary: 'var(--primary)',
        'primary-dark': 'var(--primary-dark)',
        accent: 'var(--accent)',
        positive: 'var(--positive)',
        negative: 'var(--negative)',
        'person-a': 'var(--person-a)',
        'person-b': 'var(--person-b)',
      },
      borderRadius: {
        DEFAULT: 'var(--radius)',
        sm: 'var(--radius-sm)',
      },
      fontFamily: {
        display: 'var(--font-display)',
        body: 'var(--font-body)',
        mono: 'var(--font-mono)',
      },
      boxShadow: {
        DEFAULT: 'var(--shadow)',
      },
    },
  },
  plugins: [],
};
export default config;
