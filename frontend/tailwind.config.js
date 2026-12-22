/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        ivory: {
          50: '#FCFBF7',
          100: '#F6F3EA',
          200: '#ECE7D8',
          300: '#DFD8C4',
        },
        forest: {
          950: '#102A23',
          900: '#183C32',
          800: '#214E41',
          700: '#2C6353',
          600: '#3A7A67',
        },
        sage: {
          50: '#F2F6F1',
          100: '#E7EFE5',
          200: '#DCE5DA',
          300: '#C4D3C1',
        },
        charcoal: {
          900: '#202420',
          700: '#3A403A',
          600: '#505850',
          500: '#687068',
        },
        gold: {
          300: '#DFCFA9',
          400: '#C9B27E',
          500: '#B49A64',
          600: '#947B47',
          700: '#756034',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        serif: ['Cormorant Garamond', 'Georgia', 'serif'],
      },
      boxShadow: {
        editorial: '0 2px 14px rgba(24, 60, 50, 0.06)',
        'editorial-hover': '0 8px 24px rgba(24, 60, 50, 0.1)',
      },
    },
  },
  plugins: [],
}
