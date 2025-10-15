/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        navy: '#0a2540',
        gold: '#d4af37',
        light: '#f5f6f7',
        text: '#0d1b2a',
        'navy-50': '#f0f3f7',
        'navy-100': '#d9e2ec',
        'navy-200': '#b3c5d9',
        'navy-300': '#8da8c6',
        'navy-400': '#678bb3',
        'navy-500': '#4f73a0',
        'navy-600': '#3d5c8d',
        'navy-700': '#2b457a',
        'navy-800': '#1a2e67',
        'navy-900': '#0a2540',
        'gold-50': '#fefcf3',
        'gold-100': '#fdf7dc',
        'gold-200': '#fbefba',
        'gold-300': '#f8e797',
        'gold-400': '#f5df74',
        'gold-500': '#f2d751',
        'gold-600': '#d4af37',
        'gold-700': '#b8951f',
        'gold-800': '#9c7c07',
        'gold-900': '#806200'
      }
    },
  },
  plugins: [],
}