/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        display: ['"Outfit"', '"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      colors: {
        // Official AgriSmart 6-Color System
        palette: {
          navy: '#101828',        // Midnight Navy (Text / Headers)
          freshGreen: '#16A34A',  // Fresh Green (Primary / Success)
          smartBlue: '#3B82F6',   // Smart Blue (AI / Highlights)
          cloudWhite: '#F8FAFC',  // Cloud White (Background)
          slateGray: '#64748B',   // Slate Gray (Secondary Text)
          amber: '#F59E0B',       // Amber (Warnings / Accents)
        },
        agri: {
          bg: '#F8FAFC',          // Cloud White (Background)
          card: '#FFFFFF',
          darkBg: '#101828',      // Midnight Navy
          primary: '#16A34A',     // Fresh Green
          text: '#101828',        // Midnight Navy
          muted: '#64748B',       // Slate Gray
          border: '#E2E8F0',
          ai: '#3B82F6',          // Smart Blue
          accent: '#F59E0B',      // Amber
          50: '#F0FDF4',
          100: '#DCFCE7',
          500: '#16A34A',
          600: '#15803D',
          700: '#166534',
          800: '#14532D',
        },
        role: {
          farmer: {
            deep: '#14532D',
            primary: '#16A34A',
            light: '#86EFAC',
          },
          consumer: {
            deep: '#78350F',
            primary: '#F59E0B',
            light: '#FDE68A',
          },
          shop: {
            deep: '#164E63',
            primary: '#06B6D4',
            light: '#A5F3FC',
          },
          equipment: {
            deep: '#713F12',
            primary: '#EAB308',
            light: '#FEF08A',
          },
          service: {
            deep: '#4C1D95',
            primary: '#A855F7',
            light: '#E9D5FF',
          },
          delivery: {
            deep: '#1E3A8A',
            primary: '#3B82F6',
            light: '#BFDBFE',
          },
          aquaculture: {
            deep: '#134E4A',
            primary: '#14B8A6',
            light: '#99F6E4',
          },
        }
      }
    },
  },
  plugins: [],
}
