/**
 * The page's 3D story: 360 "audit cards" that regroup into one formation per
 * section. A formation is a pure function of card index, scroll progress within
 * its section (p, 0..1) and time (t, seconds).
 */
export const COUNT = 360;

export type Card = {
  x: number; y: number; z: number;
  rx: number; ry: number; rz: number;
  scale: number;
  color: number;
};

export type Formation = {
  place: (i: number, p: number, t: number, out: Card) => void;
  /** Resting pose of the whole group. */
  tilt: [number, number, number];
  zoom: number;
  /** Extra scale on phones, for sections with taller copy. */
  phoneZoom?: number;
  labels?: { text: string; at: [number, number, number]; size?: number }[];
};

const WHITE = 0xffffff;
const MIST = 0xcbbfe8;
const GREY = 0xa9b4c6;
const PURPLE = 0x8b42e6;
const LILAC = 0xb98af2;
const TEAL = 0x35c4c5;
const NAVY = 0x1a3a5c;
const GREEN = 0x3fbf8f;
const AMBER = 0xf5b23d;
const RED = 0xe8536b;

const TAU = Math.PI * 2;
const GOLDEN = Math.PI * (3 - Math.sqrt(5));

/** Deterministic 0..1 noise, so every visit looks the same. */
export function rand(i: number, salt = 0) {
  const s = Math.sin(i * 127.1 + salt * 311.7 + 17.3) * 43758.5453;
  return s - Math.floor(s);
}

export const ease = (v: number) => {
  const c = Math.min(1, Math.max(0, v));
  return c * c * c * (c * (c * 6 - 15) + 10);
};

function set(o: Card, x: number, y: number, z: number, scale: number, color: number, rx = 0, ry = 0, rz = 0) {
  o.x = x; o.y = y; o.z = z;
  o.rx = rx; o.ry = ry; o.rz = rz;
  o.scale = scale; o.color = color;
}

export const GLOBE_RADIUS = 3.1;
export const GLOBE_SPIN = 0.07;

export function globePoint(i: number): [number, number, number] {
  const y = 1 - (2 * (i + 0.5)) / COUNT;
  const r = Math.sqrt(1 - y * y);
  return [Math.cos(i * GOLDEN) * r, y, Math.sin(i * GOLDEN) * r];
}

const globe: Formation = {
  tilt: [0.28, 0, -0.12],
  zoom: 0.98,
  phoneZoom: 0.74,
  place(i, _p, t, o) {
    const [gx, gy, gz] = globePoint(i);
    const a = t * GLOBE_SPIN;
    const x = gx * Math.cos(a) + gz * Math.sin(a);
    const z = gz * Math.cos(a) - gx * Math.sin(a);
    const k = rand(i);
    const lift = GLOBE_RADIUS + (k > 0.86 ? 0.16 : 0);
    const color = k > 0.93 ? TEAL : k > 0.86 ? PURPLE : k > 0.42 ? MIST : WHITE;
    set(o, x * lift, gy * lift, z * lift, k > 0.86 ? 0.36 : 0.27, color, -Math.asin(gy), Math.atan2(x, z), 0);
  },
};

/** A clock face: 12 of its 60 minutes filled in. */
const clock: Formation = {
  tilt: [-0.25, -0.42, 0.04],
  zoom: 1,
  phoneZoom: 0.68,
  place(i, p, t, o) {
    if (i < 180) {
      const minute = i % 60;
      const ring = Math.floor(i / 60);
      const a = Math.PI / 2 - (minute / 60) * TAU;
      const r = 3.35;
      const major = minute % 5 === 0;
      set(o, Math.cos(a) * r, Math.sin(a) * r, -ring * 0.22, major ? 0.38 : 0.24, minute < 12 ? PURPLE : major ? NAVY : MIST, 0, 0, a);
      return;
    }
    const j = i - 180;
    const row = Math.floor(j / 12);
    const minute = j % 12;
    const fill = ease(p * 2.2 - minute * 0.07 + 0.35);
    const a = Math.PI / 2 - ((minute + 0.5) / 60) * TAU;
    const r = 0.45 + row * 0.18;
    const wave = Math.sin(t * 1.4 - row * 0.4) * 0.04;
    set(o, Math.cos(a) * r, Math.sin(a) * r, 0.18 + wave + (1 - fill) * 1.2, (0.12 + row * 0.016) * fill, row > 11 ? TEAL : row % 2 ? LILAC : PURPLE, 0, 0, a);
  },
};

const chaos: Formation = {
  tilt: [0.1, -0.2, 0],
  zoom: 0.9,
  place(i, p, t, o) {
    const k = rand(i, 4);
    const drift = t * (0.12 + rand(i, 5) * 0.2);
    const r = 0.8 + Math.cbrt(rand(i, 1)) * 3.5;
    const a = rand(i, 2) * TAU + t * 0.03;
    const h = (rand(i, 3) - 0.5) * 7;
    set(
      o,
      Math.cos(a) * r,
      h + Math.sin(drift * 3 + i) * 0.14 - p * (k - 0.5) * 1.4,
      Math.sin(a) * r * 0.7,
      0.3 + rand(i, 6) * 0.34,
      k > 0.94 ? RED : k > 0.88 ? AMBER : k > 0.5 ? GREY : WHITE,
      rand(i, 7) * TAU + drift, rand(i, 8) * TAU + drift * 0.7, rand(i, 9) * TAU,
    );
  },
  labels: [
    { text: "Double-booked", at: [-2.1, 2.5, 2.2] },
    { text: "Who is free?", at: [1.9, 0.5, 2.8] },
    { text: "Date moved", at: [-1.5, -2.1, 2.6] },
  ],
};

/** Lead and co-auditor inside a ring of 36 passed rules; the excluded recede. */
const match: Formation = {
  tilt: [-0.12, -0.38, 0],
  zoom: 0.88,
  place(i, p, t, o) {
    const join = ease(p * 1.8);
    if (i < 2) {
      const side = i === 0 ? -1 : 1;
      set(o, side * (0.72 + (1 - join) * 1.1), 0, 1 + Math.sin(t + i) * 0.05, 1.32, i === 0 ? PURPLE : TEAL, 0, side * (1 - join) * -0.7, 0);
      return;
    }
    if (i < 38) {
      const n = i - 2;
      const a = Math.PI / 2 - (n / 36) * TAU;
      const passed = ease(p * 3 + 0.6 - n / 24);
      set(o, Math.cos(a) * 2.15, Math.sin(a) * 2.15, 0.5, 0.26 + passed * 0.08, passed > 0.5 ? GREEN : MIST, 0, 0, a);
      return;
    }
    const j = i - 38;
    const ring = Math.floor(j / 54);
    const per = ring === 5 ? 52 : 54;
    const a = ((j % 54) / per) * TAU + ring * 0.3 + t * 0.02 * (ring % 2 ? 1 : -1);
    const r = 2.75 + ring * 0.36;
    set(o, Math.cos(a) * r, Math.sin(a) * r, -0.4 - ring * 0.5, 0.25, rand(i) > 0.5 ? GREY : MIST, 0, 0, a);
  },
  labels: [
    { text: "Lead", at: [-0.72, -0.72, 1.35], size: 1.1 },
    { text: "Co-auditor", at: [0.78, -0.72, 1.35], size: 1.1 },
  ],
};

/** 14 days by 25 auditors, graded green, amber or red. */
const wall: Formation = {
  tilt: [-0.5, -0.42, 0.1],
  zoom: 0.84,
  place(i, p, t, o) {
    const cols = 14;
    const col = i % cols;
    const row = Math.floor(i / cols);
    const k = rand(i, 12);
    const weekend = col % 7 > 4;
    const x = (col - 6.5) * 0.52;
    const y = (12.4 - row) * 0.29;
    const empty = weekend ? k < 0.96 : k > 0.74;
    if (empty) {
      set(o, x, y, -0.1, 0.4, 0xeeeaf6);
      return;
    }
    const color = weekend || k < 0.05 ? RED : k < 0.13 ? AMBER : k < 0.55 ? GREEN : 0x8edcbc;
    const graded = ease(p * 3.2 + 0.7 - (col + row * 0.4) / 9);
    const alert = color === RED || color === AMBER;
    const bob = alert ? 0.3 + Math.sin(t * 1.6 + i) * 0.07 : 0.1;
    set(o, x, y, bob * graded + 0.05, 0.46, graded > 0.5 ? color : WHITE);
  },
  labels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((text, c) => ({
    text,
    at: [(c * 2 - 6) * 0.52, 4.1, 0.2] as [number, number, number],
    size: 0.8,
  })),
};

/** Messages circulating between planner and client. */
const loop: Formation = {
  tilt: [0.32, -0.3, 0.06],
  zoom: 0.92,
  place(i, _p, t, o) {
    if (i < 80) {
      const hub = i < 40 ? -1 : 1;
      const n = i % 40;
      const y = 1 - (2 * (n + 0.5)) / 40;
      const r = Math.sqrt(1 - y * y);
      const a = n * GOLDEN + t * 0.25 * hub;
      const x = Math.cos(a) * r;
      const z = Math.sin(a) * r;
      set(o, hub * 2.05 + x * 0.62, y * 0.62, z * 0.62, 0.3, hub < 0 ? PURPLE : TEAL, -Math.asin(y), Math.atan2(x, z), 0);
      return;
    }
    const n = i - 80;
    const lane = n % 4;
    const u = (Math.floor(n / 4) / 70 + t * 0.018) * TAU;
    const x = Math.sin(u) * 3.6;
    const y = Math.sin(u * 2) * 1.75;
    const dx = Math.cos(u) * 3.6;
    const dy = Math.cos(u * 2) * 3.5;
    const len = Math.hypot(dx, dy);
    const off = (lane - 1.5) * 0.24;
    set(
      o,
      x - (dy / len) * off, y + (dx / len) * off,
      Math.cos(u) * 0.9 + Math.sin(u * 3 + lane) * 0.08,
      0.25,
      rand(i) > 0.9 ? AMBER : rand(i) > 0.62 ? LILAC : WHITE,
      0, 0.25, Math.atan2(dy, dx),
    );
  },
  labels: [
    { text: "Planner", at: [-2.05, -1.05, 0.7], size: 1.1 },
    { text: "Client", at: [2.05, -1.05, 0.7], size: 1.1 },
  ],
};

const BOARD_COLS = 8;
const BOARD_ROWS = 9;
const BOARD_CELLS = BOARD_COLS * BOARD_ROWS;
const boardX = (c: number) => (c - (BOARD_COLS - 1) / 2) * 0.88;
const boardY = (r: number) => ((BOARD_ROWS - 1) / 2 - r) * 0.68;
const boardColor = (i: number) => (rand(i, 21) > 0.6 ? 0xa9e3cb : rand(i, 22) > 0.7 ? 0xcfeeed : WHITE);

/** Cards beyond the board form its solid backing, five to a cell. */
function backing(i: number, o: Card) {
  const j = i - BOARD_CELLS;
  const cell = j % BOARD_CELLS;
  const layer = Math.floor(j / BOARD_CELLS);
  set(o, boardX(cell % BOARD_COLS), boardY(Math.floor(cell / BOARD_COLS)), -0.3 - layer * 0.17, 0.8, layer === 0 ? 0xeeeaf6 : MIST);
}

/** The wanted slot clears as two bookings step aside. */
const makeRoom: Formation = {
  tilt: [-0.55, -0.4, 0.12],
  zoom: 0.92,
  place(i, p, t, o) {
    if (i >= BOARD_CELLS) return backing(i, o);
    const c = i % BOARD_COLS;
    const r = Math.floor(i / BOARD_COLS);
    const shift = ease(p * 2.2 - 0.1);
    const drop = ease(p * 2.2 - 0.95);
    if (r === 4 && (c === 3 || c === 4)) {
      const hop = Math.sin(shift * Math.PI) * 0.7;
      set(o, boardX(c + shift), boardY(r), 0.05 + hop, 0.78, LILAC);
    } else if (r === 4 && c === 5) {
      // The free slot the row slides into is supplied by the incoming booking.
      set(o, boardX(3), boardY(4), 2.6 - drop * 2.4 + Math.sin(t * 1.5) * 0.06 * (1 - drop), 0.86, PURPLE);
    } else {
      set(o, boardX(c), boardY(r), 0, 0.78, boardColor(i));
    }
  },
  labels: [{ text: "Preferred date", at: [boardX(3), boardY(4) + 0.62, 3], size: 1 }],
};

/** One booking crosses the board. Nothing else stirs. */
const change: Formation = {
  tilt: [-0.55, 0.36, -0.1],
  zoom: 0.92,
  place(i, p, t, o) {
    if (i >= BOARD_CELLS) return backing(i, o);
    const c = i % BOARD_COLS;
    const r = Math.floor(i / BOARD_COLS);
    if (r === 6 && c === 1) {
      const m = ease(p * 1.5 - 0.15);
      const hop = Math.sin(m * Math.PI);
      set(o, boardX(1 + 5 * m), boardY(6 - 4 * m), 0.16 + hop * 1.7, 0.84, PURPLE, hop * 0.5, hop * 0.5, Math.sin(t) * 0.04 * hop);
      return;
    }
    const vacant = r === 2 && c === 6;
    set(o, boardX(c), boardY(r), 0, vacant ? 0.001 : 0.78, boardColor(i));
  },
};

/** Nine stacks, 8 to 72 cards tall, rising with scroll. */
const bars: Formation = {
  tilt: [0.3, -0.52, 0],
  zoom: 1,
  place(i, p, t, o) {
    let col = 0;
    while (4 * (col + 1) * (col + 2) <= i) col++;
    const n = i - 4 * col * (col + 1);
    const grow = 0.35 + 0.65 * ease(p * 1.9 + 0.25 - col * 0.06);
    const top = n >= (col + 1) * 8 - 3;
    set(
      o,
      (col - 4) * 0.74, -2.8 + n * 0.08 * grow, 0,
      0.56,
      top ? (col > 5 ? TEAL : LILAC) : col === 8 ? PURPLE : col > 5 ? LILAC : n % 2 ? WHITE : MIST,
      Math.PI / 2, 0, Math.sin(t * 0.8 + col) * 0.02,
    );
  },
};

/** Four families of work, one cluster each. */
const clusters: Formation = {
  tilt: [0.2, -0.3, 0],
  zoom: 1,
  place(i, _p, t, o) {
    const g = i % 4;
    const n = Math.floor(i / 4);
    const cx = g % 2 ? 1.75 : -1.75;
    const cy = (g < 2 ? 1.65 : -1.65) + Math.sin(t * 0.7 + g * 1.6) * 0.1;
    const y = 1 - (2 * (n + 0.5)) / 90;
    const r = Math.sqrt(1 - y * y);
    const a = n * GOLDEN + t * 0.18 * (g % 2 ? 1 : -1);
    const x = Math.cos(a) * r;
    const z = Math.sin(a) * r;
    const base = [PURPLE, TEAL, AMBER, NAVY][g];
    set(o, cx + x * 1.12, cy + y * 1.12, z * 1.12, 0.31, rand(i, 3) > 0.45 ? base : WHITE, -Math.asin(y), Math.atan2(x, z), 0);
  },
  labels: [
    { text: "Certification", at: [-1.75, 0.2, 1.1] },
    { text: "Food safety", at: [1.75, 0.2, 1.1] },
    { text: "Inspection", at: [-1.75, -3.1, 1.1] },
    { text: "Accreditation", at: [1.75, -3.1, 1.1] },
  ],
};

/** Six agents orbiting one shared engine. */
const orbits: Formation = {
  tilt: [0.45, -0.2, 0.1],
  zoom: 1,
  place(i, _p, t, o) {
    if (i < 120) {
      const y = 1 - (2 * (i + 0.5)) / 120;
      const r = Math.sqrt(1 - y * y);
      const a = i * GOLDEN + t * 0.12;
      const x = Math.cos(a) * r;
      const z = Math.sin(a) * r;
      set(o, x * 1.3, y * 1.3, z * 1.3, 0.32, rand(i) > 0.7 ? LILAC : PURPLE, -Math.asin(y), Math.atan2(x, z), 0);
      return;
    }
    const n = i - 120;
    const g = n % 6;
    const j = Math.floor(n / 6);
    const a = (g / 6) * TAU + t * 0.14;
    const cx = Math.cos(a) * 3.1;
    const cz = Math.sin(a) * 3.1;
    const y = 1 - (2 * (j + 0.5)) / 40;
    const r = Math.sqrt(1 - y * y);
    const b = j * GOLDEN + t * 0.5;
    const x = Math.cos(b) * r;
    const z = Math.sin(b) * r;
    set(o, cx + x * 0.5, y * 0.5 + Math.sin(a * 2) * 0.5, cz + z * 0.5, 0.2, g === 0 ? TEAL : g === 1 ? AMBER : j % 3 ? WHITE : LILAC, -Math.asin(y), Math.atan2(x, z), 0);
  },
};

/** The finest centred grid that fits a silhouette with at most COUNT points. */
function fillShape(inside: (x: number, y: number) => boolean, half: number) {
  let step = 0.6;
  let points: [number, number][] = [];
  for (let next = step; next > 0.1; next *= 0.995) {
    const found: [number, number][] = [];
    for (let y = half; y >= -half; y -= next * 0.8)
      for (let x = -Math.floor(half / next) * next; x <= half; x += next) if (inside(x, y)) found.push([x, y]);
    if (found.length > COUNT) break;
    points = found;
    step = next;
  }
  return { points, step };
}

function distToSegment(x: number, y: number, ax: number, ay: number, bx: number, by: number) {
  const dx = bx - ax;
  const dy = by - ay;
  const u = Math.min(1, Math.max(0, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy)));
  return Math.hypot(x - ax - u * dx, y - ay - u * dy);
}

const inTick = (x: number, y: number, w: number, s: number) =>
  Math.min(
    distToSegment(x, y, -1.5 * s, 0, -0.45 * s, -1.05 * s),
    distToSegment(x, y, -0.45 * s, -1.05 * s, 1.6 * s, 1.2 * s),
  ) < w;

const shieldFill = fillShape((x, y) => {
  if (y > 2.9) return false;
  const width = y > 0.7 ? 2.75 : 2.75 * (1 - Math.pow((0.7 - y) / 4.2, 1.9));
  return Math.abs(x) <= width;
}, 3.5);

const shield: Formation = {
  tilt: [-0.08, -0.45, 0],
  zoom: 1,
  place(i, _p, t, o) {
    const [x, y] = shieldFill.points[i % shieldFill.points.length];
    const tick = inTick(x, y, 0.36, 0.95);
    const wave = Math.sin(t * 1.1 + x * 0.9 + y * 0.6) * 0.05;
    set(o, x, y, 0.9 - x * x * 0.16 + (tick ? 0.32 : 0) + wave, shieldFill.step * (i < shieldFill.points.length ? 0.94 : 0.8), tick ? TEAL : rand(i) > 0.8 ? LILAC : PURPLE, 0, x * 0.28, 0);
  },
};

/** Four steps from custom demo to go-live. */
const stairs: Formation = {
  tilt: [0.42, -0.62, 0],
  zoom: 1,
  place(i, p, t, o) {
    const steps = [36, 72, 108, 144];
    let s = 0;
    let n = i;
    while (n >= steps[s]) n -= steps[s++];
    const x = (n % 3) - 1;
    const z = Math.floor(n / 3) % 4;
    const y = Math.floor(n / 12);
    const up = ease(p * 5 + 0.9 - s * 0.3);
    set(
      o,
      (s - 1.5) * 1.72 + x * 0.54, -2.2 + (y * 0.36 + 0.18) * (0.4 + 0.6 * up), (z - 1.5) * 0.5 + Math.sin(t * 0.7 + s) * 0.015,
      0.52,
      y === steps[s] / 12 - 1 ? [LILAC, LILAC, PURPLE, TEAL][s] : (x + z + y) % 2 ? WHITE : MIST,
    );
  },
  labels: [
    { text: "Demo", at: [-2.58, -0.35, 0.4] },
    { text: "Scope", at: [-0.86, 0.75, 0.4] },
    { text: "Pilot", at: [0.86, 1.85, 0.4] },
    { text: "Live", at: [2.58, 2.95, 0.4] },
  ],
};

const tickFill = fillShape((x, y) => inTick(x, y, 0.62, 1.75), 4);

const tick: Formation = {
  tilt: [-0.05, -0.4, 0],
  zoom: 1,
  place(i, _p, t, o) {
    const [x, y] = tickFill.points[i % tickFill.points.length];
    const wave = Math.sin(t * 1.3 - x * 1.1) * 0.12;
    const k = (x + 3.2) / 6.4;
    set(o, x, y, wave + (i % 2) * 0.1, tickFill.step * (i < tickFill.points.length ? 0.96 : 0.8), k > 0.78 ? TEAL : rand(i) > 0.75 ? LILAC : PURPLE, 0, wave, 0);
  },
};

/** Order matches the data-scene numbers used in the page sections. */
export const formations: Formation[] = [
  globe, clock, chaos, match, wall, loop, makeRoom, change, bars, clusters, orbits, shield, stairs, tick,
];
