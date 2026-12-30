"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { LinkProvider } from "@astryxdesign/core/Link";
import { Theme } from "@astryxdesign/core/theme";
import { checkfirstTheme } from "@/themes/checkfirst";

export function Providers({ children }: { children: ReactNode }) {
  return (
    <Theme theme={checkfirstTheme} mode="light">
      <LinkProvider component={Link}>{children}</LinkProvider>
    </Theme>
  );
}
