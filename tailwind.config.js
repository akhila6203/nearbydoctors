/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    screens: {
      sm: "640px",
      md: "768px",
      lg: "1024px",
      xl: "1280px",
      "2xl": "1536px",
      "3xl": "1600px"
    },
    extend: {
      fontFamily: {
        // Single font family for the whole website
        sans: ["Inter", "ui-sans-serif", "system-ui", "-apple-system", "Segoe UI", "sans-serif"]
      },
      // Colors taken from the NearBy Doctors logo (green + navy)
      colors: {
        brand: {
          50: "#effcf6", 100: "#d5f7e8", 200: "#aaf0d2", 300: "#6fe4b7",
          400: "#2fd49c", 500: "#06c586", 600: "#05a06c", 700: "#03784f",
          800: "#025738", 900: "#013a26"
        },
        navy: { DEFAULT: "#00244a", light: "#0a3a6b" }
      },
      boxShadow: {
        soft: "0 14px 40px rgba(0, 36, 74, .09)",
        card: "0 6px 24px rgba(0, 36, 74, .06)"
      }
    }
  },
  plugins: []
};
