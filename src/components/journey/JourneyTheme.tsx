"use client";

import type { ReactNode } from "react";
import { Theme } from "@astryxdesign/core/theme";
import { journeyTheme } from "@/themes/journey";
import "@/themes/journey.css";

export function JourneyTheme({ children }: { children: ReactNode }) {
  return <Theme theme={journeyTheme} mode="light">{children}</Theme>;
}
