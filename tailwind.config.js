/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        izy: {
          bg: '#07061A',
          'bg-soft': '#0E0B2A',
          blue: '#1E5BFF',
          'blue-bright': '#4A7FFF',
          violet: '#7B2FE8',
          magenta: '#B845FF',
          safety: '#FFC83D',
        },
      },
      fontFamily: {
        serif: ['Instrument Serif', 'Georgia', 'serif'],
        mono: ['JetBrains Mono', 'monospace'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
