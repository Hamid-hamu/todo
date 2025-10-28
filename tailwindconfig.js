/** @type {import('tailwindcss').Config} */
const config = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',     // App Router (Next.js 13+)
    './pages/**/*.{js,ts,jsx,tsx,mdx}',   // Pages directory (if you have one)
    './components/**/*.{js,ts,jsx,tsx,mdx}', // Components
  ],
  theme: {
    extend: {},
  },
  plugins: [],
};

export default config;
