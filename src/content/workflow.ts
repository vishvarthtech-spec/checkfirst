/**
 * Sample data for the product windows in the /v2 workflow section.
 * Step 1 (text and spreadsheet) is transcribed from the supplied screenshot;
 * steps 2 to 7 use illustrative names and dates.
 */
export const today = {
  title: "A month of spreadsheets.",
  body: "Qualifications in one file, availability in another, travel in someone's head. One cancellation and it starts again.",
};

export const caption = "Illustrative product scenes on sample data.";

export const sheet = {
  file: "planning_Q4_FINAL_v7.xlsx",
  columns: ["Auditor", "Mon", "Tue", "Wed", "Thu", "Fri", "Notes"],
  rows: [
    ["T. Klein", "ISO 9001", "call client", "ISO 9001", "?", "check cert", "FSSC"],
    ["M. Rodrigues", "—", "BRCGS", "BRCGS", "moved", "—", "2d"],
    ["A. Müller", "IATF", "TBC", "Kessler Werke", "Kessler Werke", "ISO 9001", "call client"],
    ["J. Weber", "—", "TBC", "14001", "BRCGS", "Stuttgart", "moved"],
    ["L. Schulz", "2d", "check cert", "?", "ISO 9001", "TBC", "BRCGS"],
    ["S. Becker", "—", "?", "Stuttgart", "—", "TBC", "TBC"],
    ["E. Clarke", "?", "moved", "TBC", "BRCGS", "Stuttgart", "TBC"],
    ["L. Ortega", "ISO 9001", "14001", "TBC", "14001", "?", "FSSC"],
    ["P. Martin", "moved", "?", "?", "x", "—", "moved"],
    ["G. Rossi", "TBC", "ISO 9001", "—", "?", "2d", "call client"],
  ],
  /** Row -1 is the header. A note hangs off the right of its cell. */
  flags: [
    { row: -1, col: 2, note: "Who's free Tuesday?" },
    { row: 0, col: 3, note: "Cert expired?" },
    { row: 2, col: 3 },
    { row: 2, col: 4, note: "Double-booked" },
    { row: 6, col: 2, note: "Client moved the date" },
  ] as { row: number; col: number; note?: string }[],
  stats: [
    { value: "37", label: "emails waiting for a reply" },
    { value: "4", label: "conflicts found by hand" },
    { value: "3 planners", label: "edited it today" },
  ],
};

export const matching = {
  window: "Find a team",
  job: "ISO 9001 initial audit, two days in October",
  needs: ["Quality management lead", "Sector code 29"],
  people: [
    { name: "Ana Duarte", place: "London, 12 km", skill: "Quality lead", result: "Lead", ok: true },
    { name: "Ben Fisher", place: "Reading, 64 km", skill: "Sector code 29", result: "Co-auditor", ok: true },
    { name: "Carla Neri", place: "Leeds, 310 km", skill: "Quality, not lead", result: "Not lead-qualified", ok: false },
    { name: "David Osei", place: "Cardiff, 240 km", skill: "Quality lead", result: "External, internal first", ok: false },
    { name: "Elin Berg", place: "Exeter, 270 km", skill: "Quality lead, sector 29", result: "Already booked", ok: false },
  ],
  stats: [
    { value: "35+", label: "rules checked" },
    { value: "2 of 2", label: "roles covered" },
  ],
};

export type Booking = { row: number; day: number; job: string; state: "good" | "warn" | "bad" | "moved" | "left" };
export const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
export const auditors = ["Ana Duarte", "Ben Fisher", "Carla Neri", "David Osei", "Elin Berg"];

export const drafted = {
  window: "Schedule",
  bookings: [
    { row: 0, day: 0, job: "9001", state: "good" }, { row: 0, day: 1, job: "14001", state: "good" }, { row: 0, day: 3, job: "9001", state: "good" },
    { row: 1, day: 0, job: "BRCGS", state: "good" }, { row: 1, day: 2, job: "9001", state: "good" }, { row: 1, day: 4, job: "9001", state: "warn" },
    { row: 2, day: 1, job: "45001", state: "bad" }, { row: 2, day: 2, job: "9001", state: "good" }, { row: 2, day: 3, job: "FSSC", state: "good" },
    { row: 3, day: 0, job: "27001", state: "good" }, { row: 3, day: 3, job: "14001", state: "good" }, { row: 3, day: 5, job: "9001", state: "bad" },
    { row: 4, day: 1, job: "9001", state: "good" }, { row: 4, day: 2, job: "BRCGS", state: "warn" }, { row: 4, day: 4, job: "9001", state: "good" },
  ] as Booking[],
  notes: [
    { state: "bad", text: "Carla, Tue: ISO 45001 needs a lead" },
    { state: "bad", text: "David, Sat: booked on a weekend" },
    { state: "warn", text: "Ben, Fri: competency expires soon" },
    { state: "warn", text: "Elin, Wed: before the audit window" },
  ],
  stats: [
    { value: "11", label: "on track" },
    { value: "2", label: "to check" },
    { value: "2", label: "rule breaks" },
  ],
};

export const chasing = {
  window: "Client dates",
  log: [
    { when: "Mon 09:00", text: "Asked the client for dates", by: "ScheduleAI" },
    { when: "Thu 09:00", text: "Sent a reminder", by: "ScheduleAI" },
    { when: "Mon 09:00", text: "Tried the quality manager", by: "ScheduleAI" },
    { when: "Mon 11:40", text: "Prefers 17 to 19, not 9 to 12", by: "Client" },
    { when: "Mon 11:47", text: "Approved the 18th", by: "Planner" },
  ],
  month: "November",
  /** 1 November 2026 is a Sunday, so the Monday-first grid starts six cells in. */
  offset: 6,
  length: 30,
  excluded: [9, 10, 11, 12],
  preferred: [17, 19],
  booked: 18,
  stats: [
    { value: "1 click", label: "from a planner" },
    { value: "4–6 h", label: "saved per planner each week at one marketplace" },
  ],
};

export const makingRoom = {
  window: "Create availability",
  ask: "The client wants Mon 4 January. Ana is already booked.",
  moves: [
    { job: "Harbour site, stage 1", from: "14 Jan", to: "4 Jan", why: "The preferred date" },
    { job: "Engineering site, surveillance", from: "4 Jan", to: "15 Jan", why: "Still inside its window" },
  ],
  others: ["Same team, Tue 5 January", "Another internal lead, Wed 6 January"],
  stats: [
    { value: "2", label: "bookings move" },
    { value: "0", label: "changes before approval" },
  ],
};

export const replanned = {
  window: "Schedule",
  away: { row: 1, days: [2, 3] },
  bookings: [
    { row: 0, day: 0, job: "9001", state: "good" }, { row: 0, day: 1, job: "14001", state: "good" }, { row: 0, day: 3, job: "9001", state: "good" },
    { row: 1, day: 0, job: "BRCGS", state: "good" }, { row: 1, day: 2, job: "9001", state: "left" }, { row: 1, day: 4, job: "9001", state: "good" },
    { row: 2, day: 0, job: "45001", state: "good" }, { row: 2, day: 2, job: "9001", state: "good" }, { row: 2, day: 3, job: "FSSC", state: "good" },
    { row: 3, day: 0, job: "27001", state: "good" }, { row: 3, day: 3, job: "14001", state: "good" }, { row: 3, day: 4, job: "9001", state: "good" },
    { row: 4, day: 1, job: "9001", state: "good" }, { row: 4, day: 2, job: "9001", state: "moved" }, { row: 4, day: 4, job: "BRCGS", state: "good" },
  ] as Booking[],
  notes: [
    { state: "left", text: "Ben is off sick Wed and Thu" },
    { state: "moved", text: "Elin takes the audit, same day" },
  ],
  stats: [
    { value: "1", label: "booking moved" },
    { value: "13", label: "untouched" },
  ],
};

export const optimising = {
  window: "Improvements, ranked",
  sum: [
    { label: "External auditor", value: "€4,400" },
    { label: "Internal auditor", value: "€3,000" },
    { label: "Saved", value: "€1,400" },
  ],
  ideas: [
    { name: "Bring one audit in-house", detail: "Qualified and free on the date" },
    { name: "Group two nearby visits", detail: "One trip where there were two" },
    { name: "Move to a better date", detail: "Still inside the audit window" },
  ],
  stats: [{ value: "0", label: "booked until a planner approves" }],
};
