/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#eefcf6',
          100: '#d5f7e8',
          200: '#adeed3',
          300: '#75e0b8',
          400: '#3ecb98',
          500: '#18b07d',
          600: '#0f8f66',
          700: '#0e7254',
          800: '#0f5b45',
          900: '#0e4b3a',
        },
        ink: {
          900: '#0b1220',
          800: '#121a2b',
          700: '#1a2438',
        },
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card: '0 4px 24px rgba(15, 23, 42, 0.06)',
        'card-hover': '0 12px 32px rgba(15, 23, 42, 0.12)',
      },
      borderRadius: {
        xl2: '1.25rem',
      },
    },
  },
  plugins: [],
}
