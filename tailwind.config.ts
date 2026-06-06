import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        ink: "#17211b",
        leaf: "#1f7a4d",
        mint: "#dff6ea",
        paper: "#fbfaf7",
        line: "#e2ded5",
      },
      boxShadow: {
        soft: "0 18px 45px rgba(23, 33, 27, 0.08)",
      },
    },
  },
  plugins: [],
};

export default config;
