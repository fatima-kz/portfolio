/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        // Satin-glass palette
        satin: {
          DEFAULT: '#e8e9eb',
          light: '#f1f2f3',
          dark: '#d9dadc',
        },
        ink: {
          DEFAULT: '#0e0e0f',
          soft: '#2a2a2c',
          muted: '#6b6c70',
        },
        rule: 'rgba(14, 14, 15, 0.14)',
        signal: '#b2373d',
      },
      fontFamily: {
        sans: ['"Work Sans Variable"', 'Helvetica Neue', 'Arial', 'sans-serif'],
        mono: ['ui-monospace', 'monospace'],
      },
      letterSpacing: {
        label: '0.22em',
      },
      screens: {
        xs: '480px',
      },
    },
  },
  plugins: [],
};
