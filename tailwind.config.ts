import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        archivo: ['Archivo', 'sans-serif'],
      },
      colors: {
        cream: '#FFFEF0',
        accent: '#FF6B6B',
        'accent-hover': '#E55A5A',
      },
      boxShadow: {
        'brutal': '8px 8px 0 0 #000',
        'brutal-sm': '4px 4px 0 0 #000',
        'brutal-hover': '12px 12px 0 0 #000',
      },
    },
  },
  plugins: [],
}
export default config