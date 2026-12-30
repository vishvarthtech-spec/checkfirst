import { defineTheme } from "@astryxdesign/core/theme";
import { neutralTheme } from "@astryxdesign/theme-neutral";

const body = "var(--font-journey-body, system-ui), sans-serif";
const heading = "var(--font-journey-heading, system-ui), sans-serif";

/** Checkfirst white, navy, purple and teal for the /v2 landing page. */
export const journeyTheme = defineTheme({
  name: "journey",
  extends: neutralTheme,
  tokens: {
    "--color-accent": "#8B42E6",
    "--color-on-accent": "#FFFFFF",
    "--color-text-accent": "#6A2EB8",
    "--color-text-primary": "#1A3A5C",
    "--color-text-secondary": "#526377",
    "--color-background-body": "#F6F5FB",
    "--color-background-surface": "#FFFFFF",
    "--font-family-body": body,
    "--font-family-heading": heading,
  },
  // The neutral theme switches touch devices to system fonts; keep ours.
  adaptations: {
    rules: [
      {
        when: { width: { below: "lg" }, pointer: "coarse" },
        value: { tokens: { "--font-family-body": body, "--font-family-heading": heading } },
      },
    ],
  },
});
