import { defineTheme } from "@astryxdesign/core/theme";
import { neutralTheme } from "@astryxdesign/theme-neutral";

const montserrat = "var(--font-montserrat, system-ui), sans-serif";

export const checkfirstTheme = defineTheme({
  name: "checkfirst",
  extends: neutralTheme,
  tokens: {
    "--color-accent": "#8B42E6",
    "--color-on-accent": "#FFFFFF",
    "--color-text-accent": "#6A2EB8",
    "--color-text-primary": "#1A3A5C",
    "--color-text-secondary": "#526377",
    "--font-family-body": montserrat,
    "--font-family-heading": montserrat,
  },
  // The neutral theme switches touch devices to system fonts; keep the brand font.
  adaptations: {
    rules: [
      {
        when: { width: { below: "lg" }, pointer: "coarse" },
        value: { tokens: { "--font-family-body": montserrat, "--font-family-heading": montserrat } },
      },
    ],
  },
});
