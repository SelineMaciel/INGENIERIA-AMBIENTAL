/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        institutional: {
          950: '#0A251A',
          900: '#0F3625',
          800: '#14452F',
          700: '#1B5E3F',
          600: '#2E6F40',
          500: '#3B8450',
          100: '#E8F2EC',
          50: '#F3F8F5',
        },
        graphite: {
          950: '#101820',
          900: '#1F2933',
          800: '#323F4B',
          700: '#3E4C59',
          600: '#52606D',
          500: '#616E7C',
          400: '#7B8794',
          300: '#9AA5B1',
          200: '#CBD2D9',
          100: '#E4E7EB',
          50: '#F5F7FA',
        },
      },
      fontFamily: {
        sans: ['"IBM Plex Sans"', 'system-ui', '-apple-system', 'sans-serif'],
        serif: ['"IBM Plex Serif"', 'Georgia', 'serif'],
        mono: ['"IBM Plex Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
    },
  },
  plugins: [],
};
