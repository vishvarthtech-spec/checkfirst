import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { C, type Kit } from "./kit";
import { TAU, clamp, ease, mix, rand } from "./math";

export type Station = {
  group: THREE.Group;
  labels: THREE.Sprite[];
  view: { azimuth: number; elevation: number; height: number; zoom?: number };
  /** p: scroll progress within the stop (0..1). t: seconds. */
  update: (p: number, t: number) => void;
};

type Build = (kit: Kit, group: THREE.Group) => Omit<Station, "group" | "labels"> & { labels?: THREE.Sprite[] };

/** Opening: a town whose routes draw themselves between audits. */
const town: Build = (kit, group) => {
  kit.add(group, kit.cylinder, kit.mat(0xd8d0ee), [0, 0.25, 0], [9.4, 0.5, 9.4]);
  const lots = Array.from({ length: 78 }, (_, i) => {
    const r = 1.4 + Math.sqrt(rand(i, 1)) * 7;
    const a = i * 2.39996;
    return { x: Math.cos(a) * r, z: Math.sin(a) * r, w: 0.75 + rand(i, 2) * 0.55, h: 0.9 + Math.pow(rand(i, 3), 2) * (6.2 - r * 0.45) };
  });
  kit.city(group, lots);
  const stops = [0, 7, 15, 24, 33, 41, 52, 60, 69].map((i) => new THREE.Vector3(lots[i].x, lots[i].h + 0.5, lots[i].z));
  const pins = kit.many(group, kit.sphere, stops.length, kit.glow(C.purple));
  const pulses = kit.many(group, kit.sphere, stops.length, kit.glow(C.white));
  const curves = stops.map((from, i) => {
    const to = stops[(i + 4) % stops.length];
    const top = from.clone().add(to).multiplyScalar(0.5);
    top.y = 4.5 + from.distanceTo(to) * 0.42;
    return new THREE.QuadraticBezierCurve3(from, top, to);
  });
  const tubes = curves.map((c) => kit.add(group, new THREE.TubeGeometry(c, 40, 0.05, 6), kit.glow(C.purple), [0, 0, 0]));
  const at = new THREE.Vector3();
  return {
    view: { azimuth: 0.5, elevation: 0.52, height: 2.2 },
    update(_p, t) {
      stops.forEach((s, i) => {
        const grow = clamp((t - 3) * 0.5 - i * 0.16 + (t > 12 ? 1 : 0));
        tubes[i].geometry.setDrawRange(0, Math.floor(40 * ease(grow)) * 36);
        pins.put(i, [s.x, s.y, s.z], Array(3).fill(0.26 + Math.sin(t * 2 + i) * 0.05));
        curves[i].getPoint((t * 0.13 + i * 0.27) % 1, at);
        pulses.put(i, [at.x, at.y, at.z], Array(3).fill(grow >= 1 ? 0.16 : 0.001));
      });
    },
  };
};

/** A month of pages funnels into 12 minutes of a clock. */
const clockTower: Build = (kit, group) => {
  kit.add(group, kit.box, kit.mat(C.slate), [0, 0.6, -0.4], [6, 1.2, 3]);
  kit.add(group, kit.box, kit.mat(0x5b7ba3), [0, 2, -0.6], [2.2, 3, 1.6]);
  const face = new THREE.Group();
  face.position.set(0, 7, 0);
  group.add(face);
  const rim = kit.add(face, new THREE.CylinderGeometry(4.9, 4.9, 1.1, 64), kit.mat(C.slate), [0, 0, -0.35]);
  rim.rotation.x = Math.PI / 2;
  const dial = kit.add(face, new THREE.CylinderGeometry(4.5, 4.5, 0.2, 64), kit.mat(C.white), [0, 0, 0.25]);
  dial.rotation.x = Math.PI / 2;
  const ticks = kit.many(face, kit.box, 60, kit.mat(C.ink));
  for (let i = 0; i < 60; i++) {
    const a = (i / 60) * TAU;
    const major = i % 5 === 0;
    ticks.put(i, [Math.sin(a) * 4.05, Math.cos(a) * 4.05, 0.42], [major ? 0.16 : 0.06, major ? 0.6 : 0.28, 0.08], [0, 0, -a]);
  }
  const wedge = kit.add(face, new THREE.CircleGeometry(3.55, 48, Math.PI / 2 - TAU / 5, TAU / 5), kit.glow(C.purple), [0, 0, 0.4]);
  const hand = new THREE.Group();
  hand.position.z = 0.55;
  face.add(hand);
  kit.add(hand, kit.box, kit.mat(C.red), [0, 1.7, 0], [0.22, 3.6, 0.14]);
  kit.add(hand, kit.sphere, kit.mat(C.ink), [0, 0, 0], [0.32, 0.32, 0.2]);
  const pages = kit.many(group, kit.box, 31);
  return {
    view: { azimuth: -0.32, elevation: 0.14, height: 6 },
    update(p, t) {
      const sweep = ease(p * 1.5 - 0.1);
      hand.rotation.z = -sweep * (TAU / 5);
      wedge.geometry.setDrawRange(0, Math.floor(48 * sweep) * 3);
      for (let i = 0; i < 31; i++) {
        const gone = ease(p * 2.3 - i * 0.035);
        const a = i * 0.62 + t * 0.12 + gone * 5;
        const r = mix(6.7 + (i % 3) * 0.7, 0.2, gone);
        pages.put(
          i,
          [Math.cos(a) * r, 7 + Math.sin(a) * r, 0.9 + (i % 4) * 0.35 + Math.sin(gone * Math.PI) * 2],
          [1.05 * (1 - gone * 0.9), 1.25 * (1 - gone * 0.9), 0.06],
          [Math.sin(t + i) * 0.25, Math.cos(t * 0.8 + i) * 0.3, a * 0.15],
          i % 7 > 4 ? C.red : i % 5 === 0 ? C.teal : C.white,
        );
      }
    },
  };
};

/** Paper towers that lean further the longer you look. */
const paperwork: Build = (kit, group) => {
  const stacks = [[-4.6, 1, 22], [-2, -2.4, 34], [0.4, 1.6, 42], [3.2, -1.4, 30], [5.4, 1.8, 20], [-6.8, -2.8, 14], [1.2, -4.6, 26]];
  const total = stacks.reduce((n, s) => n + s[2], 0);
  const sheets = kit.many(group, kit.box, total + 26);
  return {
    view: { azimuth: 0.4, elevation: 0.24, height: 4 },
    labels: [kit.label(group, "Cert expired?", [-4.4, 7, 1]), kit.label(group, "Final v7", [0.4, 10.6, 1.6]), kit.label(group, "Moved again", [5.2, 6.3, 2])],
    update(p, t) {
      let i = 0;
      stacks.forEach(([x, z, count], s) => {
        const lean = (0.004 + p * 0.0085) * (s % 2 ? -1 : 1);
        for (let n = 0; n < count; n++, i++) {
          const bend = n * n * lean * 0.38 + Math.sin(t * 1.3 + s) * n * n * 0.0006;
          sheets.put(
            i,
            [x + bend + (rand(i, 1) - 0.5) * 0.35, 0.12 + n * 0.225, z + (rand(i, 2) - 0.5) * 0.35],
            [2, 0.17, 1.5], [0, (rand(i, 3) - 0.5) * 0.7, -bend * 0.09],
            rand(i, 4) > 0.93 ? C.red : rand(i, 4) > 0.86 ? C.amber : rand(i, 5) > 0.5 ? C.white : C.lilac,
          );
        }
      });
      for (let n = 0; n < 26; n++, i++) {
        const a = n * 1.7 + t * (0.18 + rand(n) * 0.15);
        const r = 3 + rand(n, 2) * 6;
        const y = 2 + ((rand(n, 3) * 11 + t * 0.35) % 11);
        sheets.put(i, [Math.cos(a) * r, y, Math.sin(a) * r * 0.7], [1.3, 0.04, 0.95], [t * 0.7 + n, a, Math.sin(t + n)], n % 6 === 0 ? C.red : C.white);
      }
    },
  };
};

/** Candidates walk through rule gates. Two make it to the podium. */
const gates: Build = (kit, group) => {
  kit.add(group, kit.box, kit.mat(0xd8d0ee), [0, 0.15, 0], [20, 0.3, 7.6]);
  const xs = [-5.8, -2.6, 0.6, 3.8];
  const lamps = xs.map((x) => {
    [-3.3, 3.3].forEach((z) => kit.add(group, kit.box, kit.mat(C.slate), [x, 2.3, z], [0.6, 4.4, 0.6]));
    kit.add(group, kit.box, kit.mat(C.slate), [x, 4.7, 0], [0.7, 0.6, 7.2]);
    const lamp = kit.add(group, kit.box, new THREE.MeshBasicMaterial({ color: C.slate }), [x, 5.15, 0], [0.4, 0.3, 6.4]);
    return lamp.material as THREE.MeshBasicMaterial;
  });
  kit.add(group, kit.cylinder, kit.mat(C.white), [7.8, 0.6, 0], [1.9, 0.7, 1.9]);
  const people = kit.many(group, kit.person(), 12);
  const off = new THREE.Color(C.slate);
  const on = new THREE.Color(C.teal);
  return {
    view: { azimuth: 0.55, elevation: 0.38, height: 2.3, zoom: 1.2 },
    labels: [kit.label(group, "Lead", [7.4, 5, -0.9], 0.9), kit.label(group, "Co-auditor", [8.4, 3.9, 1.6], 0.9)],
    update(p, t) {
      const front = mix(-9.5, 8.5, ease(p * 1.35));
      xs.forEach((x, g) => lamps[g].color.copy(off).lerp(on, clamp((front - x) * 1.2)));
      for (let i = 0; i < 12; i++) {
        const winner = i === 4 || i === 7;
        const lane = ((i % 6) - 2.5) * 1.05;
        const gate = Math.floor(rand(i, 6) * 4);
        const limit = winner ? 7.8 : xs[gate] - 0.95 - (i > 5 ? 0.9 : 0);
        const x = Math.min(front - (i > 5 ? 1.1 : 0), limit);
        const arrived = winner ? ease((x - 5) / 2.6) : 0;
        const stopped = !winner && x >= limit - 0.01;
        const z = winner ? mix(lane, i === 4 ? -0.75 : 0.75, arrived) : lane;
        const walk = stopped || arrived > 0.95 ? 0 : Math.abs(Math.sin(x * 3 + i)) * 0.18;
        people.put(
          i, [x, 0.3 + walk + arrived * 0.65, z], [0.95, stopped ? 0.86 : 0.95, 0.95], [0, Math.sin(t + i) * 0.2, 0],
          i === 4 ? C.purple : i === 7 ? C.teal : stopped ? 0xaab4c4 : C.white,
        );
      }
    },
  };
};

/** Five weeks of bookings pop out of a calendar laid on the ground. */
const calendar: Build = (kit, group) => {
  kit.add(group, kit.box, kit.mat(0xd8d0ee), [0, 0.2, 0], [15.6, 0.4, 11.6]);
  const slabs = kit.many(group, kit.box, 35);
  const jobs = kit.many(group, kit.box, 35);
  const bad = [5, 23];
  const check = [10, 29];
  return {
    view: { azimuth: -0.38, elevation: 0.72, height: 1, zoom: 1.14 },
    labels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d, i) => kit.label(group, d, [(i - 3) * 2.1, 1, 6.6], 0.62)),
    update(p, t) {
      for (let i = 0; i < 35; i++) {
        const c = i % 7;
        const r = Math.floor(i / 7);
        const x = (c - 3) * 2.1;
        const z = (r - 2) * 2.1;
        const weekend = c > 4;
        slabs.put(i, [x, 0.5, z], [1.9, 0.3, 1.9], [0, 0, 0], weekend ? 0xe6e0f5 : 0xb9addd);
        const alert = bad.includes(i) || check.includes(i);
        const booked = bad.includes(i) || (!weekend && rand(i, 4) > 0.12);
        const up = booked ? ease(p * 2.6 + 0.35 - (c + r) * 0.11) : 0;
        const h = (0.7 + rand(i, 2) * 2.1) * up;
        const color = bad.includes(i) ? C.red : check.includes(i) ? C.amber : rand(i, 5) > 0.5 ? C.teal : 0x9be4e5;
        const hop = alert ? Math.abs(Math.sin(t * 1.8 + i)) * 0.35 * up : 0;
        jobs.put(i, [x, 0.66 + h / 2 + hop, z], [1.45 * up + 0.001, h + 0.001, 1.45 * up + 0.001], [0, (1 - up) * 1.5, 0], color);
      }
    },
  };
};

/** Paper planes carry dates between planner and client. */
const mail: Build = (kit, group) => {
  [[-6.6, 6, C.purple], [6.6, 4.6, C.teal]].forEach(([x, h, color]) => {
    kit.city(group, [{ x, z: 0, w: 2.6, h }, { x: x + 2, z: -1.6, w: 1.6, h: h * 0.55 }, { x: x - 1.9, z: 1, w: 1.4, h: h * 0.4 }]);
    kit.add(group, kit.box, kit.mat(color), [x, h + 0.2, 0], [3, 0.4, 3]);
  });
  const planes = kit.many(group, kit.plane(), 18, new THREE.MeshStandardMaterial({ color: 0xffffff, side: THREE.DoubleSide, flatShading: true, roughness: 0.7 }));
  const aim = new THREE.Object3D();
  const next = new THREE.Vector3();
  const place = (u: number, back: boolean, lane: number, out: THREE.Vector3) => {
    const s = back ? 1 - u : u;
    out.set(mix(-6.2, 6.2, s), mix(6.6, 5.2, s) + Math.sin(u * Math.PI) * (back ? 1.2 + lane * 0.4 : 3 + lane * 0.45), (back ? 2.2 : -1.2) * Math.sin(u * Math.PI) + (lane - 1) * 0.9 * Math.sin(u * Math.PI));
  };
  return {
    view: { azimuth: 0.22, elevation: 0.2, height: 4.6, zoom: 1.08 },
    labels: [kit.label(group, "Planner", [-6.6, 7.8, 0]), kit.label(group, "Client", [6.6, 6.4, 0])],
    update(_p, t) {
      for (let i = 0; i < 18; i++) {
        const back = i % 2 === 1;
        const u = (t * 0.09 + i / 18 + rand(i) * 0.03) % 1;
        place(u, back, i % 3, aim.position);
        place(Math.min(1, u + 0.02), back, i % 3, next);
        aim.lookAt(next);
        const size = Math.min(1, Math.sin(u * Math.PI) * 4) * 0.85;
        planes.put(i, aim.position.toArray(), [size, size, size], [aim.rotation.x, aim.rotation.y, aim.rotation.z], back ? C.teal : i % 6 === 0 ? C.purple : C.white);
      }
    },
  };
};

/** Containers shuffle along so a crane can set one down on the wanted day. */
const crane: Build = (kit, group) => {
  kit.add(group, kit.box, kit.mat(0xd8d0ee), [0, 0.15, 0], [19, 0.3, 5]);
  [-1.1, 1.1].forEach((z) => kit.add(group, kit.box, kit.mat(C.lilac), [0, 0.4, z], [18.6, 0.16, 0.2]));
  const cars = kit.many(group, kit.box, 6);
  const gantry = new THREE.Group();
  group.add(gantry);
  [-2.6, 2.6].forEach((z) => kit.add(gantry, kit.box, kit.mat(C.red), [0, 4.2, z], [0.5, 8.4, 0.5]));
  kit.add(gantry, kit.box, kit.mat(C.red), [0, 8.5, 0], [0.8, 0.7, 6.6]);
  const cable = kit.add(gantry, kit.box, kit.mat(C.white), [0, 6, 0], [0.09, 1, 0.09]);
  const load = kit.add(gantry, kit.box, kit.mat(C.purple), [0, 5, 0], [2.3, 1.6, 2.4]);
  const colors = [C.teal, C.white, C.deepTeal, C.white, C.teal, C.deepTeal];
  const label = kit.label(gantry, "Preferred date", [0, 7, 1.5], 0.95);
  return {
    view: { azimuth: 0.45, elevation: 0.3, height: 3.4, zoom: 1.08 },
    labels: [label],
    update(p, t) {
      const open = ease(p * 2.3 - 0.15);
      const down = ease(p * 2.3 - 1);
      for (let i = 0; i < 6; i++) {
        const x = i < 3 ? (i - 3) * 2.62 : (i - 3 + open) * 2.62;
        cars.put(i, [x, 1.3, 0], [2.3, 1.6, 2.4], [0, 0, 0], colors[i]);
      }
      const y = mix(5.6 + Math.sin(t) * 0.12, 1.3, down);
      gantry.position.x = mix(-5, 0, ease(p * 2.6));
      load.position.y = y;
      load.rotation.y = Math.sin(t * 0.9) * 0.1 * (1 - down);
      cable.scale.y = 8.2 - y - 0.8;
      cable.position.y = (8.2 + y + 0.8) / 2;
      label.position.y = y + 1.9;
    },
  };
};

/** A road closes; one van detours and the others never notice. */
const detour: Build = (kit, group) => {
  kit.add(group, kit.box, kit.mat(0xd8d0ee), [0, 0.15, 0], [16, 0.3, 12]);
  [-4, 0, 4].forEach((z) => kit.add(group, kit.box, kit.mat(C.slate), [0, 0.34, z], [15.4, 0.1, 1.5]));
  [-5, 0, 5].forEach((x) => kit.add(group, kit.box, kit.mat(C.slate), [x, 0.35, 0], [1.5, 0.1, 11.4]));
  kit.city(group, [[-2.5, -2], [2.5, -2], [-2.5, 2], [2.5, 2], [-6.9, -2], [6.9, 2], [6.9, -2], [-6.9, 2]].map(([x, z], i) => ({ x, z, w: 1.7 - (i > 3 ? 0.5 : 0), h: 1.2 + rand(i, 7) * 1.8 })));
  const vans = kit.many(group, kit.box, 26);
  const barrier = kit.add(group, kit.box, kit.mat(C.red), [1.7, 1, 0], [0.35, 0.7, 1.9]);
  const path = [[-7, 0], [0, 0], [0, 4], [5, 4], [5, 0], [7, 0]];
  const lengths = path.slice(1).map(([x, z], i) => Math.hypot(x - path[i][0], z - path[i][1]));
  const total = lengths.reduce((a, b) => a + b, 0);
  const parked = [[-7, -4, 0], [-2.4, -4, 0], [2.6, -4, 0], [7, -4, 0], [-5, 3.2, 1], [-5, -2, 1], [5, -2.2, 1], [-2.6, 4, 0], [0, -2.2, 1], [-7, 4, 0], [2.4, 4.0, 2], [-2.3, 4.0, 2]].slice(0, 10);
  const van = (i: number, x: number, z: number, turn: number, color: number) => {
    vans.put(i * 2, [x, 0.85, z], [1.5, 0.75, 0.85], [0, turn, 0], color);
    vans.put(i * 2 + 1, [x - Math.cos(turn) * 0.15, 1.4, z + Math.sin(turn) * 0.15], [0.85, 0.45, 0.75], [0, turn, 0], C.ink);
  };
  return {
    view: { azimuth: -0.45, elevation: 0.68, height: 0.8 },
    labels: [kit.label(group, "Auditor off sick", [2, 3.4, 0], 0.9)],
    update(p, t) {
      parked.forEach(([x, z, up], i) => van(i, x, z, up ? Math.PI / 2 : 0, i % 3 ? C.teal : C.white));
      let d = ease(p * 1.3 - 0.1) * total;
      let s = 0;
      while (s < lengths.length - 1 && d > lengths[s]) d -= lengths[s++];
      const [ax, az] = path[s];
      const [bx, bz] = path[s + 1];
      const k = clamp(d / lengths[s]);
      van(10, mix(ax, bx, k), mix(az, bz, k), -Math.atan2(bz - az, bx - ax), C.purple);
      for (let i = 22; i < 26; i++) vans.put(i, [0, -5, 0], [0.001, 0.001, 0.001]);
      barrier.position.y = 0.75 + Math.abs(Math.sin(t * 2)) * 0.08;
    },
  };
};

/** The same nine visits: a tangle of trips untangles into one loop. */
const untangle: Build = (kit, group) => {
  kit.add(group, kit.cylinder, kit.mat(0xd8d0ee), [0, 0.2, 0], [9, 0.4, 9]);
  const pins = Array.from({ length: 9 }, (_, i) => {
    const a = (i / 9) * TAU;
    const r = 5 + rand(i, 3) * 2.4;
    return new THREE.Vector3(Math.cos(a) * r, 0.75, Math.sin(a) * r);
  });
  pins.forEach((v, i) => {
    kit.add(group, kit.cylinder, kit.mat(C.white), [v.x, 1.1, v.z], [0.12, 1.6, 0.12]);
    kit.add(group, kit.sphere, kit.mat(i % 3 ? C.teal : C.red), [v.x, 2.2, v.z], [0.55, 0.55, 0.55]);
  });
  const lift = (order: number[], y: number) => order.map((n, i) => pins[n].clone().setY(0.8 + (i % 3) * y));
  const messy = new THREE.CatmullRomCurve3(lift([0, 4, 8, 3, 7, 2, 6, 1, 5], 1.3), true, "catmullrom", 0.8);
  const tidy = new THREE.CatmullRomCurve3(lift([0, 1, 2, 3, 4, 5, 6, 7, 8], 0), true);
  // Evenly spaced points, so the beads never bunch up.
  const messyPath = messy.getSpacedPoints(600);
  const tidyPath = tidy.getSpacedPoints(600);
  const sample = (path: THREE.Vector3[], u: number, out: THREE.Vector3) => {
    const n = u * 600;
    const i = Math.floor(n);
    out.lerpVectors(path[i], path[Math.min(i + 1, 600)], n - i);
  };
  const beads = kit.many(group, kit.sphere, 260, kit.glow(C.purple));
  const from = new THREE.Vector3();
  const to = new THREE.Vector3();
  return {
    view: { azimuth: 0.35, elevation: 0.7, height: 1 },
    update(p, t) {
      for (let i = 0; i < 260; i++) {
        const u = (i / 260 + t * 0.012) % 1;
        sample(messyPath, u, from);
        sample(tidyPath, u, to);
        const k = ease(p * 1.9 - 0.3 - rand(i) * 0.15);
        from.lerp(to, k);
        const size = 0.13 + (i % 13 === 0 ? 0.16 : 0);
        beads.put(i, [from.x, from.y + Math.sin(k * Math.PI) * 2, from.z], [size, size, size]);
      }
    },
  };
};

/** Four plots, one for each kind of body. */
const districts: Build = (kit, group) => {
  const plots = [[-4.2, -3.6], [4.2, -3.6], [-4.2, 4.2], [4.2, 4.2]].map(([x, z]) => {
    const plot = new THREE.Group();
    plot.position.set(x, 0, z);
    group.add(plot);
    kit.add(plot, kit.cylinder, kit.mat(0xd8d0ee), [0, 0.3, 0], [3.7, 0.6, 3.7]);
    return plot;
  });
  // Certification: a factory.
  kit.add(plots[0], kit.box, kit.mat(C.white), [0, 1.5, 0.3], [4, 1.9, 2.4]);
  [-1.2, 0, 1.2].forEach((x) => kit.add(plots[0], new THREE.CylinderGeometry(0.01, 0.85, 0.9, 4), kit.mat(C.red), [x, 2.85, 0.3]));
  [-1.2, 0.1].forEach((x) => kit.add(plots[0], kit.cylinder, kit.mat(C.purple), [x, 2.6, -1.6], [0.34, 4, 0.34]));
  // Food: silos beside a glasshouse.
  [-1.6, 0, 1.6].forEach((x, i) => {
    kit.add(plots[1], kit.cylinder, kit.mat(i === 1 ? C.purple : C.white), [x, 2.1, -0.9], [0.72, 3, 0.72]);
    kit.add(plots[1], kit.sphere, kit.mat(C.slate), [x, 3.6, -0.9], [0.72, 0.5, 0.72]);
  });
  const glass = kit.add(plots[1], new THREE.CylinderGeometry(1, 1, 4.2, 20, 1, false, 0, Math.PI), kit.mat(C.teal, 0.25), [0, 0.6, 1.5]);
  glass.rotation.z = Math.PI / 2;
  // Inspection: a suspension bridge.
  kit.add(plots[2], kit.box, kit.mat(C.white), [0, 1.7, 0], [6.4, 0.28, 1.4]);
  [-1.8, 1.8].forEach((x) => kit.add(plots[2], kit.box, kit.mat(C.red), [x, 2.2, 0], [0.42, 3.6, 1.7]));
  const cable = new THREE.QuadraticBezierCurve3(new THREE.Vector3(-1.8, 4, 0.7), new THREE.Vector3(0, 0.6, 0.7), new THREE.Vector3(1.8, 4, 0.7));
  kit.add(plots[2], new THREE.TubeGeometry(cable, 24, 0.07, 6), kit.mat(C.purple), [0, 0, 0]);
  // Accreditation: a columned hall.
  kit.add(plots[3], kit.box, kit.mat(C.white), [0, 0.8, 0], [4.8, 0.4, 3.2]);
  [-1.8, -0.6, 0.6, 1.8].forEach((x) => [-1.1, 1.1].forEach((z) => kit.add(plots[3], kit.cylinder, kit.mat(C.white), [x, 2, z], [0.24, 2, 0.24])));
  const roof = kit.add(plots[3], new THREE.CylinderGeometry(1, 1, 3.2, 3), kit.mat(C.teal), [0, 3.35, 0], [2.7, 1, 0.75]);
  roof.rotation.set(Math.PI / 2, 0, 0);
  roof.scale.set(2.8, 1, 0.8);
  return {
    view: { azimuth: -0.42, elevation: 0.55, height: 1.6, zoom: 1.08 },
    labels: [
      kit.label(group, "Certification", [-4.2, 5.6, -3.6], 0.85), kit.label(group, "Food safety", [4.2, 5.3, -3.6], 0.85),
      kit.label(group, "Inspection", [-4.2, 5.2, 4.2], 0.85), kit.label(group, "Accreditation", [4.2, 5.2, 4.2], 0.85),
    ],
    update(_p, t) {
      plots.forEach((plot, i) => { plot.position.y = Math.sin(t * 0.8 + i * 1.5) * 0.14 + 0.14; });
    },
  };
};

/** Six drones working from one control tower. */
const drones: Build = (kit, group) => {
  kit.add(group, kit.cylinder, kit.mat(0xd8d0ee), [0, 0.2, 0], [7.6, 0.4, 7.6]);
  kit.add(group, new THREE.CylinderGeometry(0.8, 1.5, 5, 10), kit.mat(C.white), [0, 2.8, 0]);
  kit.add(group, new THREE.CylinderGeometry(2, 1.3, 1.3, 10), kit.mat(C.purple), [0, 5.9, 0]);
  kit.add(group, kit.cylinder, kit.mat(C.white), [0, 6.7, 0], [2.2, 0.3, 2.2]);
  const crates = kit.many(group, kit.box, 6);
  const beamMaterial = new THREE.MeshBasicMaterial({ color: C.teal, transparent: true, opacity: 0.16, depthWrite: false });
  const fleet = Array.from({ length: 6 }, (_, i) => {
    const drone = new THREE.Group();
    group.add(drone);
    kit.add(drone, kit.box, kit.mat(i === 0 ? C.purple : i === 1 ? C.red : C.white), [0, 0, 0], [1.1, 0.4, 1.1]);
    const rotors = [[-0.8, -0.8], [0.8, -0.8], [-0.8, 0.8], [0.8, 0.8]].map(([x, z]) => kit.add(drone, kit.box, kit.mat(C.teal), [x, 0.35, z], [1, 0.05, 0.14]));
    const beam = kit.add(drone, new THREE.ConeGeometry(1.1, 1, 20, 1, true), beamMaterial, [0, -1.9, 0], [1, 3.4, 1]);
    beam.castShadow = beam.receiveShadow = false;
    return { drone, rotors };
  });
  return {
    view: { azimuth: 0.4, elevation: 0.34, height: 3.6 },
    update(_p, t) {
      fleet.forEach(({ drone, rotors }, i) => {
        const a = (i / 6) * TAU + t * 0.16;
        const y = 4.4 + Math.sin(t * 1.2 + i * 1.9) * 0.45;
        drone.position.set(Math.cos(a) * 5.9, y, Math.sin(a) * 5.9);
        drone.rotation.set(Math.sin(t + i) * 0.08, -a, Math.cos(t + i) * 0.08);
        rotors.forEach((r, n) => { r.rotation.y = t * 22 * (n % 2 ? 1 : -1); });
        crates.put(i, [Math.cos(a) * 5.9, 0.8, Math.sin(a) * 5.9], [0.9, 0.8, 0.9], [0, -a, 0], i % 2 ? C.slate : C.deepTeal);
      });
    },
  };
};

/** Three walls rise around the data they protect. */
const vault: Build = (kit, group) => {
  kit.add(group, kit.cylinder, kit.mat(0xd8d0ee), [0, 0.2, 0], [8.6, 0.4, 8.6]);
  const rings = [{ r: 7.7, n: 40, h: 2, c: C.slate }, { r: 5.6, n: 30, h: 3.1, c: C.deepTeal }, { r: 3.6, n: 20, h: 4.2, c: C.teal }];
  const walls = kit.many(group, kit.box, 90);
  const core = kit.add(group, new THREE.OctahedronGeometry(1.35), kit.mat(C.purple, 0.35), [0, 3, 0]);
  kit.halo(group, [0, 3, 0], 8);
  return {
    view: { azimuth: -0.38, elevation: 0.52, height: 1.9 },
    update(p, t) {
      let i = 0;
      rings.forEach(({ r, n, h, c }, ring) => {
        for (let s = 0; s < n; s++, i++) {
          const a = (s / n) * TAU + (t * 0.05 + ring) * (ring % 2 ? -1 : 1);
          const up = ease(p * 4 + 0.7 - ring * 0.35 - (s / n) * 0.5);
          const tall = h * (0.12 + 0.88 * up) * (s % 2 ? 1 : 0.86);
          walls.put(i, [Math.cos(a) * r, 0.4 + tall / 2, Math.sin(a) * r], [0.5, tall, ((TAU * r) / n) * 0.86], [0, -a, 0], c);
        }
      });
      core.rotation.y = t * 0.5;
      core.position.y = 3.2 + Math.sin(t * 1.2) * 0.2;
    },
  };
};

/** Four terraces up to go-live, each planting a flag. */
const summit: Build = (kit, group) => {
  const levels = [1, 2.3, 3.6, 5];
  const flags = levels.map((h, i) => {
    const x = (i - 1.5) * 4;
    const z = i % 2 ? -1.2 : 1.2;
    kit.add(group, new THREE.CylinderGeometry(2.1, 2.6, h, 9), kit.mat([C.slate, C.deepTeal, 0x9be4e5, C.teal][i]), [x, h / 2, z]);
    const flag = new THREE.Group();
    flag.position.set(x, h, z);
    group.add(flag);
    kit.add(flag, kit.cylinder, kit.mat(C.white), [0, 1.4, 0], [0.09, 2.8, 0.09]);
    const cloth = kit.add(flag, kit.box, kit.mat(i === 3 ? C.purple : C.white), [0.85, 2.3, 0], [1.6, 0.95, 0.07]);
    return { flag, cloth };
  });
  const climb = new THREE.CatmullRomCurve3(levels.map((h, i) => new THREE.Vector3((i - 1.5) * 4, h + 0.45, i % 2 ? -1.2 : 1.2)));
  const walker = kit.many(group, kit.person(), 1);
  const at = new THREE.Vector3();
  return {
    view: { azimuth: 0.3, elevation: 0.24, height: 3.8, zoom: 1.06 },
    labels: ["Demo", "Scope", "Pilot", "Live"].map((n, i) => kit.label(group, n, [(i - 1.5) * 4, levels[i] + 4, i % 2 ? -1.2 : 1.2], 0.9)),
    update(p, t) {
      flags.forEach(({ flag, cloth }, i) => {
        flag.scale.setScalar(Math.max(0.001, ease(p * 5 + 0.7 - i * 0.4)));
        cloth.rotation.y = Math.sin(t * 2.4 + i) * 0.22;
      });
      const u = ease(p * 1.6);
      climb.getPoint(u, at);
      walker.put(0, [at.x - 0.7, at.y - 0.45 + Math.abs(Math.sin(u * 28)) * 0.35, at.z + 0.8], [0.62, 0.62, 0.62], [0, 0, 0], C.red);
    },
  };
};

/** This month's muddle flips over and its bookings drop into an orderly next month. */
const nextMonth: Build = (kit, group) => {
  const W = 14;
  const H = 12;
  const TOP = 13;
  const cell = (i: number) => [((i % 5) - 2) * 2.65, 9 - Math.floor(i / 5) * 2.2];
  kit.halo(group, [0, 7.5, -6], 30);
  kit.add(group, kit.cylinder, kit.mat(0xd8d0ee), [0, 0.2, 0.6], [9, 0.4, 6]);
  kit.add(group, kit.box, kit.mat(C.slate), [0, 0.7, -0.1], [W + 0.6, 0.7, 2.2]);

  // One sheet: navy heading, weekday names and twenty empty days, hung from its top edge.
  const sheet = (title: string, z: number, depth: number, heading: number) => {
    const page = new THREE.Group();
    page.position.set(0, TOP, z);
    group.add(page);
    const face = depth / 2;
    kit.add(page, kit.box, kit.mat(C.white), [0, -H / 2, 0], [W, H, depth]);
    kit.add(page, kit.box, kit.mat(heading), [0, -0.95, face], [W, 1.9, 0.1]);
    kit.sign(page, title, [0, -1, face + 0.08], 1.5, "#FFFFFF");
    ["Mon", "Tue", "Wed", "Thu", "Fri"].forEach((d, i) => kit.sign(page, d, [(i - 2) * 2.65, -2.45, face + 0.03], 0.72, "#1A3A5C"));
    const days = kit.many(page, kit.box, 20, kit.mat(0xe9e4f7));
    for (let i = 0; i < 20; i++) {
      const [x, y] = cell(i);
      days.put(i, [x, y - TOP, face], [2.42, 1.95, 0.08]);
    }
    return page;
  };
  sheet("Next month", 0, 0.5, C.purple);
  const old = sheet("This month", 0.48, 0.12, C.ink);
  const rings = kit.many(group, new THREE.TorusGeometry(0.42, 0.09, 8, 24), 8, kit.mat(C.slate));
  for (let i = 0; i < 8; i++) rings.put(i, [(i - 3.5) * 1.7, TOP + 0.05, 0.25], [1, 1, 1], [0, Math.PI / 2, 0]);

  const slots = Array.from({ length: 20 }, (_, i) => i).filter((i) => i !== 7 && i !== 14);
  const jobs = kit.many(group, new RoundedBoxGeometry(2.12, 1.6, 0.46, 3, 0.14), slots.length);
  const messy = [C.red, C.amber, 0x9fb0c6, 0x9fb0c6, C.amber, 0x9fb0c6].map((c) => new THREE.Color(c));
  const tidy = [C.teal, 0x9be4e5, 0xa874ee].map((c) => new THREE.Color(c));
  const color = new THREE.Color();

  const badge = new THREE.Group();
  badge.position.set(W / 2, 12.1, 1.3);
  group.add(badge);
  kit.add(badge, kit.cylinder, kit.mat(C.purple), [0, 0, 0], [1.75, 0.45, 1.75]).rotation.x = Math.PI / 2;
  kit.add(badge, kit.box, kit.glow(C.white), [-0.5, -0.17, 0.3], [0.32, 0.95, 0.2]).rotation.z = Math.PI / 4;
  kit.add(badge, kit.box, kit.glow(C.white), [0.27, 0.1, 0.3], [0.32, 1.65, 0.2]).rotation.z = -Math.PI / 4;

  let arrived = -1;
  return {
    view: { azimuth: 0.3, elevation: 0.1, height: 7.2, zoom: 1.1 },
    update(p, t) {
      // Scroll drives it, but it also plays through by itself for visitors who land here from a link.
      if (p < 0.05) arrived = -1;
      else if (p > 0.15 && arrived < 0) arrived = t;
      const q = Math.max(clamp((p - 0.2) / 0.5), arrived < 0 ? 0 : clamp((t - arrived - 0.8) / 5));

      const angle = -ease((q - 0.04) / 0.46) * (TAU - 0.16);
      old.rotation.x = angle;
      old.position.z = mix(0.48, -0.5, ease((-angle - 1.8) / 2)); // comes to rest behind the board
      const carry = Math.max(angle, -1.4);
      slots.forEach((slot, i) => {
        // Where the booking sits on the old sheet, carried along as that sheet lifts.
        const mx = (rand(i, 21) - 0.5) * 10.6;
        const my = -(4 + rand(i, 22) * 6.6);
        const mz = 0.34 + i * 0.06; // one layer each: overlapping faces at equal depth flicker
        const k = ease((q - 0.2 - i * 0.021) / 0.28);
        const [x, y] = cell(slot);
        jobs.put(
          i,
          [
            mix(mx, x, k),
            mix(TOP + my * Math.cos(carry) - mz * Math.sin(carry), y, k),
            mix(0.48 + my * Math.sin(carry) + mz * Math.cos(carry), 0.5, k) + Math.sin(k * Math.PI) * 1.2,
          ],
          [1, 1, 1],
          [carry * (1 - k), 0, (rand(i, 23) - 0.5) * 0.9 * (1 - k)],
          color.lerpColors(messy[i % messy.length], tidy[slot % tidy.length], k).getHex(),
        );
      });

      const pop = ease((q - 0.84) / 0.16);
      badge.scale.setScalar(Math.max(0.001, pop * (1 + Math.sin(pop * Math.PI) * 0.35)));
      badge.rotation.y = (1 - pop) * 2.5 + Math.sin(t * 1.1) * 0.14;
    },
  };
};

/** Order matches the order of [data-stop] sections on the page. */
export function buildStations(kit: Kit): Station[] {
  return [
    town, clockTower, paperwork, gates, calendar, mail, crane, detour, untangle, districts, drones, vault, summit, nextMonth,
  ].map((build) => {
    const group = new THREE.Group();
    const built = build(kit, group);
    return { ...built, group, labels: built.labels ?? [] };
  });
}
