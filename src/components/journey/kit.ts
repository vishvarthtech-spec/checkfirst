import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { rand } from "./math";

/** Checkfirst brand colours; amber and red only ever mean "check" and "rule break". */
export const C = {
  sky: 0xf6f5fb, ground: 0xe8e3f5, ink: 0x1a3a5c, slate: 0x3d5f89, white: 0xffffff, lilac: 0xdccff7,
  purple: 0x8b42e6, teal: 0x4cd2d3, deepTeal: 0x1b8d8e, amber: 0xf5a623, red: 0xe8536b,
};

export type Kit = ReturnType<typeof createKit>;

/** Shared geometry, materials and builders for the miniature world. */
export function createKit(fontFamily: string) {
  const materials = new Map<string, THREE.Material>();
  const textures: THREE.Texture[] = [];
  const extra: THREE.Material[] = [];

  const mat = (color: number, roughness = 0.75) => {
    const key = `m${color}-${roughness}`;
    if (!materials.has(key)) materials.set(key, new THREE.MeshStandardMaterial({ color, roughness, flatShading: true }));
    return materials.get(key)!;
  };
  const glow = (color: number) => {
    const key = `g${color}`;
    if (!materials.has(key)) materials.set(key, new THREE.MeshBasicMaterial({ color }));
    return materials.get(key)!;
  };

  const box = new THREE.BoxGeometry(1, 1, 1);
  const cylinder = new THREE.CylinderGeometry(1, 1, 1, 40);
  const sphere = new THREE.SphereGeometry(1, 24, 16);

  const add = (parent: THREE.Object3D, geometry: THREE.BufferGeometry, material: THREE.Material, at: number[], size: number[] = [1, 1, 1]) => {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(at[0], at[1], at[2]);
    mesh.scale.set(size[0], size[1], size[2]);
    mesh.castShadow = mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  };

  const dummy = new THREE.Object3D();
  const tint = new THREE.Color();
  /** Instanced mesh with a small per-item setter. */
  const many = (parent: THREE.Object3D, geometry: THREE.BufferGeometry, count: number, material: THREE.Material | THREE.Material[] = mat(0xffffff)) => {
    const mesh = new THREE.InstancedMesh(geometry, material, count);
    mesh.frustumCulled = false;
    mesh.castShadow = mesh.receiveShadow = true;
    parent.add(mesh);
    const put = (i: number, at: number[], size: number[] = [1, 1, 1], turn: number[] = [0, 0, 0], color?: number) => {
      dummy.position.set(at[0], at[1], at[2]);
      dummy.rotation.set(turn[0], turn[1], turn[2]);
      dummy.scale.set(size[0], size[1], size[2]);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
      mesh.instanceMatrix.needsUpdate = true;
      if (color !== undefined) {
        mesh.setColorAt(i, tint.setHex(color));
        mesh.instanceColor!.needsUpdate = true;
      }
    };
    return { mesh, put };
  };

  // Lit office windows, so the towns look occupied.
  const windows = () => {
    const c = document.createElement("canvas");
    c.width = 64;
    c.height = 128;
    const g = c.getContext("2d")!;
    g.fillStyle = "#000";
    g.fillRect(0, 0, 64, 128);
    for (let y = 0; y < 8; y++)
      for (let x = 0; x < 4; x++) {
        g.fillStyle = rand(x + y * 4, 3) > 0.45 ? "#e9dcfb" : "#0c1c30";
        g.fillRect(6 + x * 14, 8 + y * 15, 9, 9);
      }
    const texture = new THREE.CanvasTexture(c);
    texture.colorSpace = THREE.SRGBColorSpace;
    textures.push(texture);
    const side = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.8, emissive: 0xffffff, emissiveMap: texture, emissiveIntensity: 0.9 });
    extra.push(side);
    const roof = mat(0xffffff, 0.8);
    return [side, side, roof, roof, side, side];
  };
  const facade = windows();
  const city = (parent: THREE.Object3D, lots: { x: number; z: number; w: number; h: number }[]) => {
    const { put } = many(parent, box, lots.length, facade);
    lots.forEach((l, i) => put(i, [l.x, l.h / 2, l.z], [l.w, l.h, l.w], [0, 0, 0], rand(i, 8) > 0.82 ? 0xa874ee : rand(i, 9) > 0.5 ? C.slate : 0x5b7ba3));
  };

  const label = (parent: THREE.Object3D, text: string, at: number[], size = 1) => {
    const c = document.createElement("canvas");
    const g = c.getContext("2d")!;
    const font = `600 44px ${fontFamily}`;
    g.font = font;
    c.width = Math.ceil(g.measureText(text).width) + 60;
    c.height = 84;
    g.font = font;
    g.fillStyle = "#1A3A5C";
    g.beginPath();
    g.roundRect(0, 0, c.width, 84, 16);
    g.fill();
    g.fillStyle = "#FFFFFF";
    g.textBaseline = "middle";
    g.fillText(text, 30, 45);
    const map = new THREE.CanvasTexture(c);
    map.colorSpace = THREE.SRGBColorSpace;
    textures.push(map);
    const material = new THREE.SpriteMaterial({ map, transparent: true, depthTest: false, fog: false });
    extra.push(material);
    const sprite = new THREE.Sprite(material);
    sprite.position.set(at[0], at[1], at[2]);
    sprite.scale.set((0.95 * size * c.width) / 84, 0.95 * size, 1);
    sprite.renderOrder = 10;
    parent.add(sprite);
    return sprite;
  };

  /** Text printed flat on a surface, unlike the camera-facing labels. */
  const sign = (parent: THREE.Object3D, text: string, at: number[], size: number, color: string) => {
    const c = document.createElement("canvas");
    const g = c.getContext("2d")!;
    const font = `700 88px ${fontFamily}`;
    g.font = font;
    c.width = Math.ceil(g.measureText(text).width) + 16;
    c.height = 120;
    g.font = font;
    g.fillStyle = color;
    g.textBaseline = "middle";
    g.fillText(text, 8, 64);
    const map = new THREE.CanvasTexture(c);
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = 8;
    textures.push(map);
    const material = new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false });
    extra.push(material);
    const mesh = add(parent, new THREE.PlaneGeometry(1, 1), material, at, [(size * c.width) / c.height, size, 1]);
    mesh.castShadow = mesh.receiveShadow = false;
    return mesh;
  };

  const halo = (parent: THREE.Object3D, at: number[], size: number) => {
    const c = document.createElement("canvas");
    c.width = c.height = 256;
    const g = c.getContext("2d")!;
    const fade = g.createRadialGradient(128, 128, 20, 128, 128, 128);
    fade.addColorStop(0, "rgba(139,66,230,0.6)");
    fade.addColorStop(0.45, "rgba(139,66,230,0.2)");
    fade.addColorStop(1, "rgba(139,66,230,0)");
    g.fillStyle = fade;
    g.fillRect(0, 0, 256, 256);
    const map = new THREE.CanvasTexture(c);
    map.colorSpace = THREE.SRGBColorSpace;
    textures.push(map);
    const material = new THREE.SpriteMaterial({ map, transparent: true, depthWrite: false, fog: false });
    extra.push(material);
    const sprite = new THREE.Sprite(material);
    sprite.position.set(at[0], at[1], at[2]);
    sprite.scale.setScalar(size);
    parent.add(sprite);
    return sprite;
  };

  /** A person: body and head as one geometry. */
  const person = () => {
    const bodyPart = new THREE.CapsuleGeometry(0.42, 0.7, 4, 14).translate(0, 0.77, 0);
    const head = new THREE.SphereGeometry(0.34, 14, 10).translate(0, 1.95, 0);
    return mergeGeometries([bodyPart, head])!;
  };

  /** A folded paper plane pointing along +z. */
  const plane = () => {
    const g = new THREE.BufferGeometry();
    const nose = [0, 0, 1], left = [-0.75, 0.12, -0.8], right = [0.75, 0.12, -0.8], keel = [0, -0.35, -0.8], mid = [0, 0.05, -0.8];
    g.setAttribute("position", new THREE.Float32BufferAttribute([nose, left, mid, nose, mid, right, nose, mid, keel].flat(), 3));
    g.computeVertexNormals();
    return g;
  };

  return {
    mat, glow, add, many, city, label, sign, halo, person, plane, box, cylinder, sphere,
    dispose() {
      materials.forEach((m) => m.dispose());
      extra.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
      [box, cylinder, sphere].forEach((g) => g.dispose());
    },
  };
}
