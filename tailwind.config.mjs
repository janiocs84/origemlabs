/** @type {import('tailwindcss').Config} */
const config = {
  // Referência de paths do projeto.
  // No Tailwind v4 o scan real é feito por @source em globals.css.
  content: [
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/**/*.{js,ts,jsx,tsx,mdx}",
  ],
};

export default config;
