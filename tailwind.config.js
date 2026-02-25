/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#faf8f7',
          100: '#f5f1ee',
          200: '#e8dfd8',
          300: '#dcc9c0',
          400: '#c4a398',
          500: '#b8937f',
          600: '#a67f66',
          700: '#8f6b57',
          800: '#785847',
          900: '#63473c',
        },
        accent: {
          50: '#fef7f1',
          100: '#fce9de',
          200: '#f8d4ba',
          300: '#f5bf97',
          400: '#f0a473',
          500: '#eb8e50',
          600: '#d4723c',
          700: '#b85a2d',
          800: '#9c4724',
          900: '#81381b',
        },
      },
      fontFamily: {
        sans: ['Poppins', 'system-ui', 'sans-serif'],
        serif: ['Playfair Display', 'serif'],
      },
      spacing: {
        '128': '32rem',
      },
      animation: {
        fadeIn: 'fadeIn 0.3s ease-in-out',
        slideUp: 'slideUp 0.3s ease-out',
        pulse: 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { transform: 'translateY(10px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
      },
    },
  },
  plugins: [require('@tailwindcss/forms')],
}
