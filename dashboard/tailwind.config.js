/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        bg: '#0a0a0a',
        s1: '#111111',
        s2: '#161616',
        s3: '#1c1c1c',
        brand: '#ff3c00',
        danger: '#ef4444',
        warn: '#f59e0b',
        success: '#22c55e',
        info: '#3b82f6',
        purple: '#a855f7',
        muted: '#777777',
        faint: '#333333',
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'monospace'],
      },
    },
  },
  plugins: [],
}

