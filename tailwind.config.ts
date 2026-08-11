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
      keyframes: {
        fadeIn: { from: { opacity: '0' }, to: { opacity: '1' } },
        fadeInUp: { from: { opacity: '0', transform: 'translateY(6px)' }, to: { opacity: '1', transform: 'translateY(0)' } },
        scaleIn: { from: { opacity: '0', transform: 'scale(.96)' }, to: { opacity: '1', transform: 'scale(1)' } },
        slideUp: { from: { transform: 'translateY(100%)' }, to: { transform: 'translateY(0)' } },
      },
      animation: {
        'fade-in': 'fadeIn .2s ease both',
        'fade-in-up': 'fadeInUp .25s ease both',
        'scale-in': 'scaleIn .18s cubic-bezier(.2,.8,.2,1) both',
        'slide-up': 'slideUp .22s cubic-bezier(.2,.8,.2,1) both',
      },
    },
  },
  plugins: [],
};
export default config;
