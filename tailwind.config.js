/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#C4763E',
          foreground: '#ffffff',
          50:  '#fdf3ea',
          100: '#fae0c4',
          200: '#f5c08a',
          300: '#ec9a50',
          400: '#C4763E',
          500: '#a85e2e',
          600: '#8c4a20',
          700: '#6f3818',
          800: '#542a11',
          900: '#3a1c0b',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
