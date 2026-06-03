/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        mono: ['Space Mono', 'monospace'],
        sans: ['DM Sans', 'sans-serif'],
      },
      colors: {
        brand: {
          50: '#edfff4',
          100: '#d5ffea',
          200: '#aeffd6',
          300: '#70ffb4',
          400: '#2bef88',
          500: '#00d166',
          600: '#00a64f',
          700: '#007f3e',
          800: '#006434',
          900: '#00532b',
        },
        surface: {
          900: '#090c10',
          800: '#0e1117',
          700: '#151b24',
          600: '#1c2534',
          500: '#253045',
        },
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'slide-up': 'slideUp 0.4s ease-out',
        'fade-in': 'fadeIn 0.3s ease-out',
        shake: 'shake 0.4s ease-in-out',
      },
      keyframes: {
        slideUp: {
          '0%': { transform: 'translateY(20px)', opacity: 0 },
          '100%': { transform: 'translateY(0)', opacity: 1 },
        },
        fadeIn: { '0%': { opacity: 0 }, '100%': { opacity: 1 } },
        shake: {
          '0%,100%': { transform: 'translateX(0)' },
          '10%,30%,50%,70%,90%': { transform: 'translateX(-4px)' },
          '20%,40%,60%,80%': { transform: 'translateX(4px)' },
        },
      },
    },
  },
  plugins: [],
}
