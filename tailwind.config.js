/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        space: {
          black: '#050A14',
          deep: '#081020',
          panel: '#0B162C',
          border: '#1A2D4F',
        },
        xroad: {
          blue: '#0066FF',
          cyan: '#00C8FF',
          purple: '#6A3CFF',
          green: '#00D26A',
          red: '#FF4B4B',
        },
      },
      fontFamily: {
        display: ['"Space Grotesk"', 'system-ui', 'sans-serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'Monaco', 'Consolas', 'monospace'],
      },
      boxShadow: {
        'glow-blue': '0 0 24px rgba(0, 102, 255, 0.35)',
        'glow-cyan': '0 0 24px rgba(0, 200, 255, 0.35)',
        'glow-green': '0 0 24px rgba(0, 210, 106, 0.35)',
        'glow-purple': '0 0 24px rgba(106, 60, 255, 0.35)',
        'glow-red': '0 0 24px rgba(255, 75, 75, 0.35)',
      },
    },
  },
  plugins: [],
};
