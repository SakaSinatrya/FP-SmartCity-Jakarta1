/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
      colors: {
        civic: {
          primary: '#0F766E',
          navy: '#1E3A8A',
          bg: '#F8FAFC',
          border: '#E2E8F0',
        },
        waste: {
          organik: '#10B981',
          anorganik: '#2563EB',
          b3: '#DC2626',
          residu: '#64748B',
        },
        status: {
          normal: '#16A34A',
          warning: '#D97706',
          critical: '#DC2626',
        },
      },
    },
  },
  plugins: [],
};
