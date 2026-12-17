/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        navy: {
          DEFAULT: '#0d1b2a',
          mid: '#1a2e45',
          card: '#162236',
        },
        gold: {
          DEFAULT: '#d4a017',
          light: '#f0c040',
        },
        accent: '#4fc3f7',
        success: '#43e97b',
        danger: '#ff6b6b',
      },
      fontFamily: {
        sans: ['DM Sans', 'sans-serif'],
        serif: ['Playfair Display', 'serif'],
      },
      boxShadow: {
        'card': '0 8px 32px rgba(0,0,0,0.35)',
        'card-hover': '0 12px 40px rgba(0,0,0,0.4)',
        'gold': '0 4px 16px rgba(212,160,23,0.35)',
      },
      borderRadius: {
        'card': '12px',
      },
      animation: {
        'fade-in': 'fadeIn 0.35s ease forwards',
        'spin': 'spin 0.8s linear infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0', transform: 'translateY(12px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        spin: {
          to: { transform: 'rotate(360deg)' },
        },
      },
    },
  },
  plugins: [],
}