/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        canvas: "#f4efe8",
        surface: "#fffaf4",
        border: "#d7e1ef",
        ink: "#10213d",
        muted: "#61718b",
        primary: "#1d5fd0",
        primaryDark: "#174ca8",
        highlight: "#ecf4ff",
        softBlue: "#cfe0fb"
      },
      fontFamily: {
        display: ["Fraunces", "serif"],
        sans: ["Manrope", "sans-serif"]
      },
      boxShadow: {
        soft: "0 24px 80px rgba(24, 65, 135, 0.10)",
        card: "0 16px 40px rgba(17, 39, 78, 0.08)"
      },
      backgroundImage: {
        "hero-wash":
          "radial-gradient(circle at top left, rgba(255,255,255,0.45), transparent 38%), linear-gradient(135deg, #1f66db 0%, #1a4ea8 100%)"
      }
    }
  },
  plugins: []
};

