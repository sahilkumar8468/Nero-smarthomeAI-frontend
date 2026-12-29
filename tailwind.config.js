/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          950: '#080E1B',
          900: '#0D1628',
          800: '#121F35',
          700: '#1A2B48',
        },
        brand: {
          primary: '#328BFF',
          accent: '#20D9E8',
          success: '#27D99A',
          warning: '#FFB84D',
          danger: '#FF5B75',
          text: '#F3F7FF',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['Space Grotesk', 'Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        glow: '0 0 24px rgba(32, 217, 232, 0.16)',
        'glow-blue': '0 0 24px rgba(50, 139, 255, 0.22)',
      },
    },
  },
  plugins: [],
}
