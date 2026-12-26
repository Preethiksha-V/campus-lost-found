/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        vit: {
          navy: '#0A2540',      // Official VIT Deep Navy
          blue: '#1E40AF',      // Accent Royal Blue
          indigo: '#3B82F6',    // Light Indigo
          light: '#F8FAFC',     // Background Slate
          accent: '#D97706',    // Golden Accent
          emerald: '#059669',   // Success Green
          crimson: '#DC2626'    // Warning/Alert Red
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
