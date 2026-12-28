/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          DEFAULT: "#2f5d50", // verde elegante principale
          dark: "#1f3f36",    // verde scuro per l'hover dei pulsanti
          light: "#eef3f1",   // verde salvia chiarissimo per card/sfondi
          accent: "#6b9080"   // verde salvia medio per dettagli
        },
        ink: "#111827",       // nero elegante per i testi
        paper: "#ffffff"      // bianco puro per lo sfondo
      }
    }
  },
  plugins: []
};
