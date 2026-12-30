/** Copy that only the /v2 page shows. Everything else comes from landing.ts. */
import { faq, links } from "./landing";

export const tour = {
  title: "See it move in 50 seconds",
  body: "A short film follows nine audits in four cities from unplanned to booked, with each rule checked and each choice explained.",
  action: "Take the product tour",
  href: links.tour,
};

export const nextSteps = {
  title: "How the call works",
  items: [
    { name: "Before", detail: "Send us your schemes and your biggest planning headache." },
    { name: "During", detail: "ScheduleAI runs your scenario while you watch." },
    { name: "After", detail: "You receive a projected outcome and a proposal for a custom demo." },
  ],
};

export const questions = [
  ...faq.items,
  { q: "Will it pass our IT and security review?", a: "It is ISO/IEC 27001 certified, GDPR compliant, hosted on AWS in Ireland and independently penetration tested, with a 99.9% uptime SLA. The full documents are in the trust centre." },
  { q: "Who writes to clients about dates?", a: "ScheduleAI does. It asks for preferred and excluded dates, sends reminders and tries the next contact. Confirmations go out once a planner approves." },
  { q: "What support follows go-live?", a: "You get 60 days of hypercare. After that, critical issues are answered within an hour at any time and restored within eight." },
  { q: "Do you build AI agents?", a: "Yes, on the same engine. They take on jobs such as rebooking a refused audit, and a planner approves every change. You can turn AI off." },
];
