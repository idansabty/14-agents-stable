/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        paper: "#FAF8F3",
        ink: {
          DEFAULT: "#1A1815",
          soft: "#52493E",
          mute: "#9C9489",
          subtle: "#B5AC9F",
        },
        rule: "#E8E2D5",
        accent: {
          DEFAULT: "#0E4D3E", // deep forest — used for OpenAI agents
          soft: "#E8F0EC",
        },
        warm: {
          DEFAULT: "#B45309", // amber — used for Claude agents
          soft: "#FEF3E2",
        },
      },
      fontFamily: {
        display: ['"Frank Ruhl Libre"', "Times New Roman", "serif"],
        body: ['"Heebo"', "system-ui", "sans-serif"],
        mono: ['"JetBrains Mono"', "Courier New", "monospace"],
      },
      letterSpacing: {
        widest2: "0.25em",
        widest3: "0.3em",
      },
    },
  },
  plugins: [],
};
