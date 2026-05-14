/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
      },
      fontSize: {
        'page-title': ['15px', { lineHeight: '1.35', fontWeight: '600' }],
        'section': ['13px', { lineHeight: '1.4', fontWeight: '500' }],
        'table': ['13px', { lineHeight: '1.4' }],
        'muted': ['12px', { lineHeight: '1.35' }],
        'micro': ['11px', { lineHeight: '1.35' }],
      },
      colors: {
        gdcn: {
          green: '#16a34a',
          amber: '#d97706',
          red: '#dc2626',
          blue: '#2563eb',
          indigo: '#4f46e5',
          page: '#f4f4f5',
          shell: '#ffffff',
          border: '#e5e7eb',
          muted: '#6b7280',
          heading: '#111827',
        },
      },
      boxShadow: {
        shell: '0 10px 40px rgba(15, 23, 42, 0.06)',
        card: '0 1px 2px rgba(15, 23, 42, 0.05)',
        elevated: '0 3px 10px rgba(15, 23, 42, 0.07)',
      },
    },
  },
  plugins: [],
};
