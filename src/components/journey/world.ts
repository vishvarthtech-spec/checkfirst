import * as THREE from "three";
import { clamp, damp, ease, mix, rand } from "./math";
import { C, createKit } from "./kit";
import { buildStations } from "./stations";

export type World = { setPaused: (paused: boolean) => void; dispose: () => void };

const SPACING = 62;
const QUALITY = [2, 1.5, 1.2, 1];
const pathX = (z: number) => Math.sin((-z / SPACING) * 0.9) * 16;

/**
 * One continuous landscape. Scroll position flies the camera along a lit route;
 * each stop grows out of the ground on arrival and folds away on departure.
 */
export function createWorld(canvas: HTMLCanvasElement, reducedMotion: boolean): World {
  const small = window.matchMedia("(max-width: 860px)");
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  renderer.toneMapping = THREE.NoToneMapping;
  renderer.shadowMap.enabled = !small.matches;
  renderer.shadowMap.type = THREE.PCFShadowMap;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(C.sky);
  const fog = new THREE.Fog(C.sky, 34, 100);
  scene.fog = fog;
  const camera = new THREE.PerspectiveCamera(34, 1, 0.5, 260);

  scene.add(new THREE.HemisphereLight(0xffffff, 0xcfc6ea, 1.75));
  const sun = new THREE.DirectionalLight(0xffffff, 1.9);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1536, 1536);
  sun.shadow.camera.left = sun.shadow.camera.bottom = -17;
  sun.shadow.camera.right = sun.shadow.camera.top = 17;
  sun.shadow.camera.far = 90;
  sun.shadow.normalBias = 0.05;
  scene.add(sun, sun.target);

  const family = getComputedStyle(document.querySelector("h1") ?? document.body).fontFamily;
  const kit = createKit(family);
  const stations = buildStations(kit);
  stations.forEach((s, i) => {
    s.group.position.set(pathX(-i * SPACING), 0, -i * SPACING);
    scene.add(s.group);
  });
  const end = -(stations.length - 1) * SPACING;

  // --- Landscape ------------------------------------------------------------
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(420, -end + 420), kit.mat(C.ground, 1));
  ground.rotation.x = -Math.PI / 2;
  ground.position.z = end / 2;
  ground.receiveShadow = true;
  scene.add(ground);

  const dummy = new THREE.Object3D();
  const treeCount = 620;
  const trees = new THREE.InstancedMesh(new THREE.ConeGeometry(1, 2.6, 6), kit.mat(0xffffff, 1), treeCount);
  const leaf = new THREE.Color();
  for (let i = 0; i < treeCount; i++) {
    const z = 50 + (end - 110) * rand(i, 1);
    const side = rand(i, 2) > 0.5 ? 1 : -1;
    const size = 0.7 + rand(i, 3) * 1.3;
    dummy.position.set(pathX(z) + side * (28 + Math.pow(rand(i, 4), 1.4) * 60), 1.3 * size, z);
    // Open ground behind the closing copy.
    dummy.scale.setScalar(z < end + 12 && dummy.position.x > pathX(end) - 12 ? 0 : size);
    dummy.updateMatrix();
    trees.setMatrixAt(i, dummy.matrix);
    trees.setColorAt(i, leaf.setHex(rand(i, 5) > 0.93 ? C.teal : rand(i, 6) > 0.5 ? 0xcbbdf0 : 0xb5e6e8));
  }
  trees.frustumCulled = false;
  scene.add(trees);

  // The route every audit follows, with traffic moving along it.
  const route = new THREE.CatmullRomCurve3(
    Array.from({ length: stations.length * 2 + 3 }, (_, i) => {
      const z = 60 - i * (SPACING / 2);
      return new THREE.Vector3(pathX(z) + (i % 2 ? 5 : 0), 0, z);
    }),
  );
  const road = new THREE.Mesh(new THREE.TubeGeometry(route, 500, 0.16, 6), kit.glow(C.purple));
  road.scale.y = 0.35;
  scene.add(road);
  const trafficCount = 90;
  const traffic = new THREE.InstancedMesh(new THREE.SphereGeometry(0.3, 10, 8), kit.glow(C.white), trafficCount);
  traffic.frustumCulled = false;
  scene.add(traffic);

  // --- Scroll mapping -------------------------------------------------------
  let marks: { from: number; to: number; side: number }[] = [];
  let covers: { top: number; bottom: number }[] = [];
  let width = 1;
  let height = 1;
  let quality = small.matches ? 1 : 0;
  let slow = 0;
  let sampled = 0;

  const measure = () => {
    width = window.innerWidth;
    height = canvas.clientHeight || window.innerHeight;
    const box = (el: Element) => {
      const r = el.getBoundingClientRect();
      return { top: r.top + window.scrollY, bottom: r.bottom + window.scrollY };
    };
    marks = [...document.querySelectorAll<HTMLElement>("[data-stop]")].map((el) => {
      const { top, bottom } = box(el);
      return { from: top, to: Math.max(top, bottom - height), side: el.dataset.side === "right" ? -1 : 1 };
    });
    covers = [...document.querySelectorAll("[data-cover]")].map(box);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, QUALITY[quality]));
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.fov = small.matches ? 48 : 34;
  };

  const locate = () => {
    const y = window.scrollY;
    for (let m = 0; m < marks.length; m++) {
      if (y <= marks[m].to) {
        if (m === 0 || y >= marks[m].from) return m;
        const left = marks[m - 1].to;
        return m - 1 + (y - left) / (marks[m].from - left);
      }
    }
    return Math.max(0, marks.length - 1);
  };
  const progressOf = (i: number) => {
    const m = marks[i];
    if (!m) return 0;
    const lead = height * 0.3;
    return clamp((window.scrollY - m.from + lead) / (m.to - m.from + lead * 2));
  };

  // --- Frame loop -----------------------------------------------------------
  const progress = stations.map(() => 0);
  const eyeA = new THREE.Vector3();
  const eyeB = new THREE.Vector3();
  const lookA = new THREE.Vector3();
  const lookB = new THREE.Vector3();
  const pointer = { x: 0, y: 0 };
  const lean = { x: 0, y: 0 };
  let position = 0;
  let clock = 3;
  let last = 0;
  let paused = reducedMotion;
  let first = true;
  let frame = 0;

  const pose = (i: number, distance: number, eye: THREE.Vector3, look: THREE.Vector3) => {
    const s = stations[i];
    const p = reducedMotion ? 0.5 : progress[i];
    const azimuth = s.view.azimuth + (p - 0.5) * 0.42 + lean.x;
    const elevation = s.view.elevation - lean.y;
    look.copy(s.group.position);
    look.y += s.view.height;
    const r = distance * (s.view.zoom ?? 1);
    eye.set(
      look.x + Math.sin(azimuth) * Math.cos(elevation) * r,
      Math.max(2.5, look.y + Math.sin(elevation) * r),
      look.z + Math.cos(azimuth) * Math.cos(elevation) * r,
    );
  };

  const draw = (now: number) => {
    frame = requestAnimationFrame(draw);
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    const y = window.scrollY;
    if (covers.some((c) => c.top <= y && c.bottom >= y + height)) return;

    sampled++;
    if (dt > 0.022) slow++;
    if (sampled >= 90) {
      if (slow > 30) {
        const ratio = renderer.getPixelRatio();
        while (quality < QUALITY.length - 1 && QUALITY[quality] >= ratio) quality++;
        if (QUALITY[quality] < ratio) measure();
      }
      sampled = slow = 0;
    }

    if (!paused) clock += dt;
    const target = locate();
    position = reducedMotion ? Math.round(target) : first ? target : damp(position, target, 5.5, dt);
    stations.forEach((_, i) => {
      const p = reducedMotion ? 1 : progressOf(i);
      progress[i] = first || reducedMotion ? p : damp(progress[i], p, 6, dt);
    });
    first = false;

    stations.forEach((s, i) => {
      const grown = 1 - ease((Math.abs(position - i) - 0.3) / 0.55);
      s.group.visible = grown > 0.002;
      if (!s.group.visible) return;
      s.group.scale.set(0.6 + 0.4 * grown, Math.max(grown, 0.001), 0.6 + 0.4 * grown);
      s.update(progress[i], clock);
      s.labels.forEach((l) => { l.material.opacity = ease((grown - 0.75) * 4); });
    });

    if (!paused) {
      lean.x = damp(lean.x, pointer.x * 0.07, 3, dt);
      lean.y = damp(lean.y, pointer.y * 0.035, 3, dt);
    }
    const a = clamp(Math.floor(position), 0, stations.length - 1);
    const b = Math.min(a + 1, stations.length - 1);
    const k = ease(position - a);
    const stacked = small.matches;
    // Distance that fits a 17-unit-wide stop into its share of the screen.
    const halfFov = Math.tan((camera.fov * Math.PI) / 360);
    const distance = Math.max(stacked ? 26 : 25, (stacked ? 18.5 : 35) / (2 * halfFov * camera.aspect));
    pose(a, distance, eyeA, lookA);
    pose(b, distance, eyeB, lookB);
    const arc = Math.sin(k * Math.PI);
    camera.position.lerpVectors(eyeA, eyeB, k);
    camera.position.y += arc * 9;
    lookA.lerp(lookB, k);
    camera.up.set(Math.sin((position - a) * Math.PI * 2) * 0.06 * arc, 1, 0);
    camera.lookAt(lookA);
    fog.near = distance * 1.25;
    fog.far = distance * 3.4;

    // Shift the picture so the stop sits beside the copy, or above it on phones.
    const sideOf = (i: number) => marks[i]?.side ?? 1;
    const shiftX = stacked ? 0 : mix(sideOf(a), sideOf(b), k) * width * 0.245;
    camera.setViewOffset(width, height, -shiftX, stacked ? height * 0.215 : 0, width, height);

    sun.position.set(lookA.x - 16, 30, lookA.z + 18);
    sun.target.position.copy(lookA);
    for (let i = 0; i < trafficCount; i++) {
      route.getPoint((i / trafficCount + clock * 0.0022) % 1, dummy.position);
      dummy.scale.setScalar(1);
      dummy.rotation.set(0, 0, 0);
      dummy.updateMatrix();
      traffic.setMatrixAt(i, dummy.matrix);
    }
    traffic.instanceMatrix.needsUpdate = true;
    renderer.render(scene, camera);
  };

  const onPointer = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    pointer.x = (e.clientX / width) * 2 - 1;
    pointer.y = (e.clientY / height) * 2 - 1;
  };
  const observer = new ResizeObserver(measure);
  observer.observe(document.body);
  observer.observe(canvas);
  window.addEventListener("pointermove", onPointer, { passive: true });
  measure();
  frame = requestAnimationFrame(draw);

  return {
    setPaused: (value) => { paused = value; },
    dispose() {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("pointermove", onPointer);
      scene.traverse((o) => {
        if (o instanceof THREE.InstancedMesh) o.dispose();
        if (o instanceof THREE.Mesh) o.geometry.dispose();
      });
      kit.dispose();
      sun.dispose();
      renderer.dispose();
    },
  };
}
