/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        teal: {
          50: '#eefbfa',
          100: '#d4f4f1',
          200: '#aae8e3',
          300: '#74d5cf',
          400: '#3fbab3',
          500: '#1f9c96',
          600: '#167d79',
          700: '#166462',
          800: '#16504f',
          900: '#154342',
        },
        ink: {
          900: '#152025',
          700: '#2b3a40',
          500: '#5b6b70',
          300: '#94a3a6',
        },
      },
      fontFamily: {
        sans: ['"Inter"', 'system-ui', 'sans-serif'],
        display: ['"Manrope"', '"Inter"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card: '0 1px 2px rgba(21, 32, 37, 0.06), 0 4px 12px rgba(21, 32, 37, 0.05)',
      },
      borderRadius: {
        xl2: '1.25rem',
      },
    },
  },
  plugins: [],
};
