/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      colors: {
        brand: {
          bg: '#FFFFFF',
          surface: '#F7F8FA',
          text: '#111827',
          muted: '#667085',
          primary: '#2563EB',
          ai: '#7C3AED',
          border: '#E5E7EB',
        },
      },
      boxShadow: {
        'subtle': '0 1px 2px 0 rgba(17, 24, 39, 0.04)',
        'card': '0 1px 3px 0 rgba(17, 24, 39, 0.04), 0 6px 20px -4px rgba(17, 24, 39, 0.05)',
        'elevated': '0 10px 30px -6px rgba(17, 24, 39, 0.08), 0 4px 12px -2px rgba(17, 24, 39, 0.04)',
        'preview': '0 24px 60px -15px rgba(17, 24, 39, 0.12), 0 0 0 1px rgba(229, 231, 235, 0.9)',
      },
    },
  },
  plugins: [],
};
