import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: ['class'],
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        border: 'hsl(var(--border))',
        input: 'hsl(var(--input))',
        ring: 'hsl(var(--ring))',
        background: 'hsl(var(--background))',
        foreground: 'hsl(var(--foreground))',
        primary: {
          DEFAULT: 'hsl(var(--primary))',
          foreground: 'hsl(var(--primary-foreground))',
        },
        secondary: {
          DEFAULT: 'hsl(var(--secondary))',
          foreground: 'hsl(var(--secondary-foreground))',
        },
        destructive: {
          DEFAULT: 'hsl(var(--destructive))',
          foreground: 'hsl(var(--destructive-foreground))',
        },
        muted: {
          DEFAULT: 'hsl(var(--muted))',
          foreground: 'hsl(var(--muted-foreground))',
        },
        accent: {
          DEFAULT: 'hsl(var(--accent))',
          foreground: 'hsl(var(--accent-foreground))',
        },
        popover: {
          DEFAULT: 'hsl(var(--popover))',
          foreground: 'hsl(var(--popover-foreground))',
        },
        card: {
          DEFAULT: 'hsl(var(--card))',
          foreground: 'hsl(var(--card-foreground))',
        },
        sos: {
          deep: '#15101f',
          night: '#1e1a38',
          teal: '#2e2a50',
          'teal-lt': '#6655ee',
          panel: '#1e1a38',
          'panel-lt': '#2e2a50',
          'panel-dk': '#1a1020',
          gold: '#ff9944',
          'gold-lt': '#ffcc44',
          'gold-dk': '#994411',
          text: '#c8c0e8',
          'text-dim': '#8d83c0',
          cream: '#c8c0e8',
        },
        office: {
          bg: '#0a1628',
          surface: '#e8dcc8',
          surface2: '#f5efe3',
          border: '#a07828',
          accent: '#d4a843',
          accent2: '#f0d078',
          green: '#3a8a9e',
          amber: '#d4a843',
          red: '#c04040',
          blue: '#3a8a9e',
          purple: '#6a5a8e',
          pink: '#c06080',
        },
      },
      borderRadius: {
        lg: 'var(--radius)',
        md: 'calc(var(--radius) - 2px)',
        sm: 'calc(var(--radius) - 4px)',
      },
      fontFamily: {
        sans: ['Nunito', 'system-ui', 'sans-serif'],
        display: ['Fredoka One', 'cursive'],
        pixel: ['Fredoka One', 'cursive'],
        mono: ['JetBrains Mono', 'Menlo', 'monospace'],
      },
      keyframes: {
        'accordion-down': { from: { height: '0' }, to: { height: 'var(--radix-accordion-content-height)' } },
        'accordion-up': { from: { height: 'var(--radix-accordion-content-height)' }, to: { height: '0' } },
        'fade-in': { from: { opacity: '0' }, to: { opacity: '1' } },
        'slide-up': { from: { opacity: '0', transform: 'translateY(8px)' }, to: { opacity: '1', transform: 'translateY(0)' } },
        'pulse-ring': { '0%,100%': { boxShadow: '0 0 0 0 rgba(58,138,158,0.4)' }, '50%': { boxShadow: '0 0 0 4px rgba(58,138,158,0)' } },
        wave: { '0%,100%': { transform: 'scaleY(1)' }, '50%': { transform: 'scaleY(2)' } },
        'bounce-gentle': { '0%,100%': { transform: 'translateY(0)' }, '50%': { transform: 'translateY(-4px)' } },
        twinkle: { '0%,100%': { opacity: '0.3' }, '50%': { opacity: '0.9' } },
      },
      animation: {
        'accordion-down': 'accordion-down 0.2s ease-out',
        'accordion-up': 'accordion-up 0.2s ease-out',
        'fade-in': 'fade-in 0.3s ease',
        'slide-up': 'slide-up 0.3s ease',
        'pulse-ring': 'pulse-ring 1.5s infinite',
        wave: 'wave 0.6s ease infinite',
        'bounce-gentle': 'bounce-gentle 2s ease infinite',
        twinkle: 'twinkle 3s ease infinite',
      },
      boxShadow: {
        game: 'inset 0 1px 0 rgba(255,255,255,0.5), 0 4px 0 #a07828, 0 6px 12px rgba(0,0,0,0.35)',
        'game-inset': 'inset 0 2px 6px rgba(0,0,0,0.15)',
      },
    },
  },
  plugins: [require('tailwindcss-animate')],
};

export default config;
