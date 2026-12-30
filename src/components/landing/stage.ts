import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import {
  COUNT, GLOBE_RADIUS, GLOBE_SPIN, ease, formations, globePoint, rand, type Card,
} from "./formations";

export type Stage = { setPaused: (paused: boolean) => void; dispose: () => void };

const STAGGER = 0.55;
/** Pixel-ratio ceilings; slower GPUs step down until frames arrive on time. */
const QUALITY = [2, 1.5, 1.2, 1];
const mix = THREE.MathUtils.lerp;
const clamp = THREE.MathUtils.clamp;
const newCard = (): Card => ({ x: 0, y: 0, z: 0, rx: 0, ry: 0, rz: 0, scale: 0, color: 0 });

/** The face of an audit card: an avatar dot and two lines of detail. */
function cardTexture() {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 160;
  const g = c.getContext("2d")!;
  g.fillStyle = "white";
  g.fillRect(0, 0, 256, 160);
  g.fillStyle = "rgba(20, 40, 80, 0.2)";
  g.beginPath();
  g.arc(58, 80, 24, 0, Math.PI * 2);
  g.roundRect(100, 58, 110, 14, 7);
  g.roundRect(100, 88, 70, 14, 7);
  g.fill();
  const texture = new THREE.CanvasTexture(c);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

function labelSprite(text: string, size: number, family: string) {
  const c = document.createElement("canvas");
  const g = c.getContext("2d")!;
  const font = `600 44px ${family}`;
  g.font = font;
  c.width = Math.ceil(g.measureText(text).width) + 64;
  c.height = 88;
  g.font = font;
  g.fillStyle = "white";
  g.beginPath();
  g.roundRect(2, 2, c.width - 4, 84, 42);
  g.fill();
  g.fillStyle = "#1A3A5C";
  g.textBaseline = "middle";
  g.fillText(text, 32, 46);
  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  const sprite = new THREE.Sprite(
    new THREE.SpriteMaterial({ map, transparent: true, depthTest: false, depthWrite: false, toneMapped: false }),
  );
  const h = 0.4 * size;
  sprite.scale.set((h * c.width) / c.height, h, 1);
  sprite.renderOrder = 10;
  return sprite;
}

/** Curved routes from auditors to audits, with a pulse travelling along each. */
function buildRoutes() {
  const group = new THREE.Group();
  const line = new THREE.MeshBasicMaterial({ color: 0x8b42e6, transparent: true });
  const pulseMaterial = new THREE.MeshBasicMaterial({ color: 0x1b8d8e, transparent: true });
  const pulseGeometry = new THREE.SphereGeometry(0.055, 12, 12);
  const pulses: { mesh: THREE.Mesh; curve: THREE.Curve<THREE.Vector3>; offset: number }[] = [];
  const pins = Array.from({ length: COUNT }, (_, i) => i).filter((i) => rand(i) > 0.86);
  pins.forEach((pin, n) => {
    const a = new THREE.Vector3(...globePoint(pin));
    const target = pins
      .filter((q) => q !== pin)
      .map((q) => new THREE.Vector3(...globePoint(q)))
      .filter((b) => a.angleTo(b) > 0.5 && a.angleTo(b) < 1.3)[n % 3];
    if (!target) return;
    const lift = GLOBE_RADIUS * (1.18 + a.angleTo(target) * 0.22);
    const middle = a.clone().add(target).normalize().multiplyScalar(lift);
    const curve = new THREE.QuadraticBezierCurve3(
      a.clone().multiplyScalar(GLOBE_RADIUS + 0.2), middle, target.clone().multiplyScalar(GLOBE_RADIUS + 0.2),
    );
    group.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 28, 0.012, 5), line));
    const mesh = new THREE.Mesh(pulseGeometry, pulseMaterial);
    group.add(mesh);
    pulses.push({ mesh, curve, offset: rand(pin, 9) });
  });
  return { group, pulses, materials: [line, pulseMaterial] };
}

export function createStage(canvas: HTMLCanvasElement, reducedMotion: boolean): Stage {
  const small = window.matchMedia("(max-width: 860px)");
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "high-performance" });
  renderer.toneMapping = THREE.NoToneMapping;
  renderer.shadowMap.enabled = !small.matches;
  renderer.shadowMap.type = THREE.PCFShadowMap;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 60);
  camera.position.z = 16;

  const pmrem = new THREE.PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const environment = pmrem.fromScene(room, 0.04);
  room.dispose();
  pmrem.dispose();
  scene.environment = environment.texture;
  scene.environmentIntensity = 0.36;

  const sun = new THREE.DirectionalLight(0xffffff, 2.1);
  sun.position.set(-4, 7, 9);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.camera.left = sun.shadow.camera.bottom = -6;
  sun.shadow.camera.right = sun.shadow.camera.top = 6;
  sun.shadow.normalBias = 0.03;
  sun.shadow.radius = 5;
  scene.add(sun, sun.target);

  const world = new THREE.Group();
  scene.add(world);

  const geometry = new RoundedBoxGeometry(1, 0.62, 0.14, 2, 0.05);
  const texture = cardTexture();
  const material = new THREE.MeshStandardMaterial({ map: texture, roughness: 0.38, metalness: 0 });
  const cards = new THREE.InstancedMesh(geometry, material, COUNT);
  cards.frustumCulled = false;
  cards.castShadow = cards.receiveShadow = true;
  cards.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  world.add(cards);

  // A pale core keeps the far side of the globe from showing through.
  const core = new THREE.Mesh(
    new THREE.SphereGeometry(GLOBE_RADIUS - 0.12, 48, 32),
    new THREE.MeshStandardMaterial({ color: 0xe6dcf8, roughness: 0.9 }),
  );
  core.receiveShadow = true;
  world.add(core);
  const routes = buildRoutes();
  world.add(routes.group);

  let disposed = false;
  const labels: { sprite: THREE.Sprite; scene: number }[] = [];
  const heading = document.querySelector("h1") ?? document.body;
  const family = getComputedStyle(heading).fontFamily;
  document.fonts.load(`600 44px ${family}`).catch(() => []).then(() => {
    if (disposed) return;
    formations.forEach((f, index) =>
      f.labels?.forEach((l) => {
        const sprite = labelSprite(l.text, l.size ?? 1, family);
        sprite.position.set(...l.at);
        labels.push({ sprite, scene: index });
        world.add(sprite);
      }),
    );
  });

  // --- Scroll mapping -------------------------------------------------------
  type Mark = { scene: number; from: number; to: number };
  let marks: Mark[] = [];
  let covers: { top: number; bottom: number }[] = [];
  let width = 1;
  let height = 1;
  let quality = small.matches ? 1 : 0;
  let slowFrames = 0;
  let sampled = 0;

  const measure = () => {
    width = window.innerWidth;
    height = canvas.clientHeight || window.innerHeight;
    const y = window.scrollY;
    const box = (el: Element) => {
      const r = el.getBoundingClientRect();
      return { top: r.top + y, bottom: r.bottom + y };
    };
    marks = [...document.querySelectorAll<HTMLElement>("[data-scene]")].map((el) => {
      const { top, bottom } = box(el);
      return { scene: Number(el.dataset.scene), from: top, to: Math.max(top, bottom - height) };
    });
    covers = [...document.querySelectorAll("[data-cover]")].map(box);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, QUALITY[quality]));
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  };

  /** Scene position as a float, e.g. 3.4 is 40% of the way from scene 3 to 4. */
  const locate = () => {
    const y = window.scrollY;
    if (!marks.length || y <= marks[0].to) return marks[0]?.scene ?? 0;
    for (let m = 0; m < marks.length - 1; m++) {
      const a = marks[m];
      const b = marks[m + 1];
      if (y <= a.to) return a.scene;
      if (y < b.from) return a.scene + (y - a.to) / (b.from - a.to);
    }
    return marks[marks.length - 1].scene;
  };
  const progressOf = (index: number) => {
    const m = marks[index];
    if (!m) return 0;
    const lead = height * 0.35;
    return clamp((window.scrollY - m.from + lead) / (m.to - m.from + lead * 2), 0, 1);
  };

  // --- Frame loop -----------------------------------------------------------
  const a = newCard();
  const b = newCard();
  const colorA = new THREE.Color();
  const colorB = new THREE.Color();
  const dummy = new THREE.Object3D();
  const qa = new THREE.Quaternion();
  const qb = new THREE.Quaternion();
  const euler = new THREE.Euler();
  const pointer = { x: 0, y: 0 };
  const lean = { x: 0, y: 0 };
  const progress = formations.map(() => 0);
  const delays = Array.from({ length: COUNT }, (_, i) => rand(i, 31));
  let position = 0;
  let clock = 4;
  let last = 0;
  let paused = reducedMotion;
  let frame = 0;
  let first = true;

  const draw = (now: number) => {
    frame = requestAnimationFrame(draw);
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    const y = window.scrollY;
    if (covers.some((c) => c.top <= y && c.bottom >= y + height)) return;

    // Sample two-second windows; drop quality when a third of the frames run late.
    sampled++;
    if (dt > 0.022) slowFrames++;
    if (sampled >= 90) {
      if (slowFrames > 30) {
        const ratio = renderer.getPixelRatio();
        while (quality < QUALITY.length - 1 && QUALITY[quality] >= ratio) quality++;
        if (QUALITY[quality] < ratio) measure();
        else if (renderer.shadowMap.enabled) {
          sun.castShadow = false;
          renderer.shadowMap.enabled = false;
          material.needsUpdate = true;
        }
      }
      sampled = slowFrames = 0;
    }

    if (!paused) clock += dt;
    const target = locate();
    // Reduced motion: cut between settled formations instead of flying cards.
    position = reducedMotion ? Math.round(target) : first ? target : THREE.MathUtils.damp(position, target, 7, dt);
    formations.forEach((_, i) => {
      const p = reducedMotion ? 1 : progressOf(i);
      progress[i] = first || reducedMotion ? p : THREE.MathUtils.damp(progress[i], p, 6, dt);
    });
    first = false;

    const from = clamp(Math.floor(position), 0, formations.length - 1);
    const to = Math.min(from + 1, formations.length - 1);
    const f = clamp(position - from, 0, 1);
    const A = formations[from];
    const B = formations[to];

    for (let i = 0; i < COUNT; i++) {
      A.place(i, progress[from], clock, a);
      const m = f <= 0 ? 0 : ease(f * (1 + STAGGER) - delays[i] * STAGGER);
      qa.setFromEuler(euler.set(a.rx, a.ry, a.rz, "YXZ"));
      colorA.setHex(a.color);
      if (m > 0) {
        B.place(i, progress[to], clock, b);
        const arc = Math.sin(m * Math.PI);
        const spread = 1 + arc * 0.22;
        a.x = mix(a.x, b.x, m) * spread;
        a.y = mix(a.y, b.y, m) * spread;
        a.z = mix(a.z, b.z, m) + arc * (0.4 + delays[i] * 1.6);
        a.scale = mix(a.scale, b.scale, m);
        qb.setFromEuler(euler.set(b.rx, b.ry, b.rz, "YXZ"));
        qa.slerp(qb, m);
        colorA.lerp(colorB.setHex(b.color), m);
      }
      dummy.position.set(a.x, a.y, a.z);
      dummy.quaternion.copy(qa);
      dummy.scale.setScalar(Math.max(a.scale, 0.0001));
      dummy.updateMatrix();
      cards.setMatrixAt(i, dummy.matrix);
      cards.setColorAt(i, colorA);
    }
    cards.instanceMatrix.needsUpdate = true;
    if (cards.instanceColor) cards.instanceColor.needsUpdate = true;

    const globeWeight = 1 - ease(clamp(position * 2.4, 0, 1));
    core.visible = routes.group.visible = globeWeight > 0.001;
    core.scale.setScalar(Math.max(globeWeight, 0.001));
    routes.group.rotation.y = clock * GLOBE_SPIN;
    routes.materials[0].opacity = globeWeight * 0.5;
    routes.materials[1].opacity = globeWeight;
    routes.pulses.forEach(({ mesh, curve, offset }) => curve.getPoint((clock * 0.16 + offset) % 1, mesh.position));

    labels.forEach(({ sprite, scene: s }) => {
      const weight = 1 - ease(clamp(Math.abs(position - s) * 3.2, 0, 1));
      sprite.visible = weight > 0.01;
      sprite.material.opacity = weight;
    });

    // Desktop: stage sits right of the copy. Mobile: above it.
    const k = ease(f);
    const visibleH = 2 * Math.tan((camera.fov * Math.PI) / 360) * camera.position.z;
    const visibleW = visibleH * camera.aspect;
    const stacked = small.matches;
    const room3d = stacked ? Math.min(visibleW * 0.86, visibleH * 0.44) : Math.min(visibleW * 0.46, visibleH * 0.84);
    const phone = stacked ? mix(A.phoneZoom ?? 1, B.phoneZoom ?? 1, k) : 1;
    const scale = (room3d / 7.9) * mix(A.zoom, B.zoom, k) * phone;
    world.scale.setScalar(scale);
    // Stacked scenes hang from just under the header, whatever their size.
    world.position.set(stacked ? 0 : visibleW * 0.235, stacked ? visibleH * 0.4 - scale * 3.95 : -visibleH * 0.02, 0);
    sun.target.position.copy(world.position);

    if (!paused) {
      lean.x = THREE.MathUtils.damp(lean.x, pointer.y * 0.09, 4, dt);
      lean.y = THREE.MathUtils.damp(lean.y, pointer.x * 0.16, 4, dt);
    }
    world.rotation.set(
      mix(A.tilt[0], B.tilt[0], k) + lean.x,
      mix(A.tilt[1], B.tilt[1], k) + lean.y,
      mix(A.tilt[2], B.tilt[2], k),
    );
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
      disposed = true;
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("pointermove", onPointer);
      scene.traverse((o) => {
        if (o instanceof THREE.Mesh || o instanceof THREE.Sprite) {
          o.geometry.dispose();
          const mats = Array.isArray(o.material) ? o.material : [o.material];
          mats.forEach((mat) => { mat.map?.dispose(); mat.dispose(); });
        }
      });
      cards.dispose();
      sun.dispose();
      environment.dispose();
      renderer.dispose();
    },
  };
}
