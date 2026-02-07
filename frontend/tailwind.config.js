/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      animation: {
        'flicker': 'flicker 3s linear infinite',
        'electric': 'electric 1.5s ease-in-out infinite',
        'pulse-slow': 'pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'float': 'float 6s ease-in-out infinite',
        'scanline': 'scanline 8s linear infinite',
        'glitch': 'glitch 1s linear infinite',
        'spin-slow': 'spin 3s linear infinite',
      },
      fontFamily: {
        display: ["'Orbitron'", "sans-serif"],
        mono: ["'Share Tech Mono'", "monospace"],
        horror: ["'Creepster'", "cursive"],
      },
      backgroundImage: {
        'circuit-pattern': "url('https://www.transparenttextures.com/patterns/circuit-board.png')",
      },
      colors: {
        primary: "#00ff88", // More intense Neon Green
        "primary-dim": "#00cc6a",
        "background-light": "#050f0a",
        "background-dark": "#020504",
        "accent-dark": "#08140f",
        'neon-green': '#39FF14',
        'dark-bg': '#0a0a0a',
        'dark-panel': '#1a1a1a',
        'electric-blue': '#00D9FF',
        'toxic-purple': '#B026FF',
        'blood-red': '#FF0040',
      },
      keyframes: {
        'pulse-glow': {
          '0%, 100%': {
            opacity: '1',
            filter: 'drop-shadow(0 0 8px currentColor)',
          },
          '50%': {
            opacity: '0.7',
            filter: 'drop-shadow(0 0 16px currentColor)',
          },
        },
        'flicker': {
          '0%, 100%': { opacity: '1' },
          '41.99%': { opacity: '1' },
          '42%': { opacity: '0.8' },
          '43%': { opacity: '1' },
          '45.99%': { opacity: '1' },
          '46%': { opacity: '0.6' },
          '46.5%': { opacity: '1' },
        },
        'electric': {
          '0%, 100%': {
            transform: 'translateY(0)',
            filter: 'brightness(1)',
          },
          '50%': {
            transform: 'translateY(-2px)',
            filter: 'brightness(1.2)',
          },
        },
      },
    },
  },
  plugins: [],
}
