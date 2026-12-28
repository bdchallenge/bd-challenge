/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Figtree Variable", "system-ui", "sans-serif"],
        display: ["Marcellus", "Georgia", "serif"]
      },
      colors: {
        brand: {
          DEFAULT: "#2f5d50", // verde principale
          dark: "#1f3f36",    // verde scuro: intestazione
          light: "#e6eee9",   // verde chiaro: segnaposto e barre
          accent: "#6b9080"   // verde salvia medio per dettagli
        },
        mint: "#f5f7f4",      // sfondo dell'app
        line: "#dfe5e0",      // bordi sottili
        wrong: "#9f3a38",     // risposta sbagliata
        gold: "#d4af5a",      // punti e livelli
        ink: "#111827"        // testi
      }
    }
  },
  plugins: []
};
