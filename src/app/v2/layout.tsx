import type { Metadata } from "next";
import { Bricolage_Grotesque, Figtree } from "next/font/google";
import { JourneyTheme } from "@/components/journey/JourneyTheme";

const heading = Bricolage_Grotesque({ subsets: ["latin"], variable: "--font-journey-heading" });
const body = Figtree({ subsets: ["latin"], variable: "--font-journey-body" });

export const metadata: Metadata = {
  title: "Follow an audit from spreadsheet to sign-off | ScheduleAI by Checkfirst",
  description: "Fly through a miniature world that shows how ScheduleAI plans audits and inspections.",
};

export default function JourneyLayout({ children }: LayoutProps<"/v2">) {
  return (
    <section className={`${heading.variable} ${body.variable}`}>
      <JourneyTheme>{children}</JourneyTheme>
    </section>
  );
}
