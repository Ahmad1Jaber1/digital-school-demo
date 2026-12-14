/** @type {import('tailwindcss').Config} */
// AL-JADRIYA Robotics design tokens. Brand colours are CSS variables (RGB channels)
// so the branding switcher can override them at runtime.
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: { 950: '#0E1422', 900: '#141C2E', 800: '#1B2A44', 700: '#24365A', 600: '#34496F' },
        slate: { 700: '#2D3A4D' },
        gold: {
          50: 'rgb(var(--brand-soft-2) / <alpha-value>)',
          100: 'rgb(var(--brand-soft) / <alpha-value>)',
          300: 'rgb(var(--brand-light) / <alpha-value>)',
          500: 'rgb(var(--brand-primary) / <alpha-value>)',
          600: 'rgb(var(--brand-dark) / <alpha-value>)',
          700: 'rgb(var(--brand-darker) / <alpha-value>)',
        },
        teal: { 50: '#E6F4F7', 100: '#CDEAF0', 500: '#2AA3BA', 600: '#1E8FA5', 700: '#17738A' },
        surface: '#FFFFFF',
        bg: '#F5F7FA',
        line: '#E3E8EF',
        ink: { DEFAULT: '#1B2A44', soft: '#52607A', mute: '#8592A8' },
        success: { DEFAULT: '#22A06B', soft: '#E3F5EC' },
        warning: { DEFAULT: '#E8A317', soft: '#FDF3DC' },
        danger: { DEFAULT: '#D64545', soft: '#FBE6E6' },
        kid: { pink: '#FF7EB6', sky: '#4CC9F0', lime: '#8BD346', sun: '#FFC93C', grape: '#9B6DFF', coral: '#FF8A5B' },
      },
      fontFamily: {
        ar: ['Cairo', 'Inter', 'system-ui', 'sans-serif'],
        en: ['Inter', 'Cairo', 'system-ui', 'sans-serif'],
      },
      borderRadius: { '4xl': '2rem' },
      boxShadow: {
        card: '0 1px 2px rgba(20,28,46,.04), 0 4px 16px rgba(20,28,46,.06)',
        lift: '0 8px 30px rgba(20,28,46,.12)',
        gold: '0 6px 20px rgb(var(--brand-primary) / .35)',
        kid: '0 6px 0 rgba(0,0,0,.12)',
      },
      keyframes: {
        shake: { '0%,100%': { transform: 'translateX(0)' }, '20%,60%': { transform: 'translateX(-8px)' }, '40%,80%': { transform: 'translateX(8px)' } },
        scan: { '0%': { top: '6%' }, '50%': { top: '88%' }, '100%': { top: '6%' } },
        pulseRing: { '0%': { transform: 'scale(.8)', opacity: '.7' }, '100%': { transform: 'scale(2.2)', opacity: '0' } },
        shimmer: { '0%': { backgroundPosition: '-400px 0' }, '100%': { backgroundPosition: '400px 0' } },
      },
      animation: {
        shake: 'shake .45s ease-in-out',
        scan: 'scan 2.2s ease-in-out infinite',
        'pulse-ring': 'pulseRing 1.6s ease-out infinite',
        shimmer: 'shimmer 1.4s linear infinite',
      },
    },
  },
  plugins: [],
};
