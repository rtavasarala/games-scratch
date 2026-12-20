import * as T from "./three/three.webgpu.min.js";

export const tau = Math.PI * 2;

export function randomSource(seed) {
  return () => (seed = Math.imul(1664525, seed) + 1013904223 >>> 0) / 4294967296;
}

export function paintTexture(w, h, paint) {
  const image = document.createElement("canvas");
  image.width = w;
  image.height = h;
  paint(image.getContext("2d"), w, h);
  const texture = new T.CanvasTexture(image);
  texture.colorSpace = T.SRGBColorSpace;
  return texture;
}

// Softboxes and hot reflections from the stall, in linear HDR.
export function reflections() {
  const w = 256, h = 128, data = new Float32Array(w * h * 4);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const key = Math.abs(x - 48) < 16 && Math.abs(y - 91) < 9 ? 7 : 0;
      const rim = Math.abs(x - 168) < 6 && y > 48 && y < 102 ? 5 : 0;
      const lamps = (x % 24 < 3 && y > 54 && y < 62) ? 3 : 0;
      data.set([0.21 + key + rim + lamps, 0.13 + key * 0.8 + rim + lamps * 0.4,
        0.2 + key * 0.5 + rim * 2, 1], (w * y + x) * 4);
    }
  }
  const map = new T.DataTexture(Uint16Array.from(data, T.DataUtils.toHalfFloat), w, h, T.RGBAFormat, T.HalfFloatType);
  map.mapping = T.EquirectangularReflectionMapping;
  map.needsUpdate = true;
  return map;
}

function surface(kind) {
  const size = 256, random = randomSource(413);
  const values = new Float32Array(size * size);
  for (let i = 0; i < values.length; i++) {
    const x = i % size, y = i >> 8;
    const wave = Math.sin(tau * (y + 5 * Math.sin(x * tau / size)) / 8);
    values[i] = kind === "wood" ? wave * 0.25 + random() * 0.4 + 0.3 :
      kind === "soup" ? 0.48 + 0.2 * Math.cos(x * tau / 32 + Math.sin(y * tau / 16)) +
        wave * 0.15 + random() * 0.15 : random();
  }
  const albedo = new Uint8ClampedArray(size * size * 4);
  const normal = new Uint8ClampedArray(albedo.length), rough = new Uint8ClampedArray(albedo.length);
  for (let i = 0; i < values.length; i++) {
    const v = values[i], tone = 255 - (kind === "wood" ? 100 : 28) * v;
    albedo.set([tone, tone, tone, 255], 4 * i);
    normal.set([128 + 90 * (v - values[(i & ~255) + ((i + 1) & 255)]),
      128 + 90 * (v - values[(i + size) % values.length]), 255, 255], 4 * i);
    rough.set([255, 135 + 120 * v, 255, 255], 4 * i);
  }
  function texture(bytes) {
    const map = new T.DataTexture(new Uint8Array(bytes.buffer), size, size);
    map.wrapS = map.wrapT = T.RepeatWrapping;
    map.generateMipmaps = true;
    map.minFilter = T.LinearMipMapLinearFilter;
    map.magFilter = T.LinearFilter;
    map.needsUpdate = true;
    return map;
  }
  const map = texture(albedo);
  map.colorSpace = T.SRGBColorSpace;
  return { map, normalMap: texture(normal), roughnessMap: texture(rough) };
}

function porcelain() {
  return paintTexture(1024, 256, (c, w, h) => {
    c.fillStyle = "#ab1019";
    c.fillRect(0, 0, w, h);
    c.strokeStyle = "#ffe49b";
    c.lineWidth = 4;
    for (let j = 0; j < 3; j++)
      for (let x = -32 * (j % 2); x <= w; x += 64)
        for (let r = 11; r <= 32; r += 10) {
          c.beginPath();
          c.arc(x, 167 - j * 21, r, Math.PI, tau);
          c.stroke();
        }
    c.fillStyle = "#fff1cc";
    c.fillRect(0, 0, w, 84);
    c.fillRect(0, 175, w, 5);
    c.fillRect(0, 90, w, 4);
  });
}

export const standard = (color, roughness = 0.6, metalness = 0, options = {}) =>
  new T.MeshStandardMaterial({ color, roughness, metalness, ...options });
export const unlit = (color, options = {}) => new T.MeshBasicMaterial({ color, ...options });

export function artwork(material, name, repeat = 1) {
  new T.TextureLoader().load("/assets/ingame/noodleball/" + name + ".webp", texture => {
    texture.colorSpace = T.SRGBColorSpace;
    texture.wrapS = T.RepeatWrapping;
    texture.repeat.x = repeat;
    texture.anisotropy = 4;
    material.map.dispose();
    material.map = texture;
    material.color.set(0xffffff);
    material.needsUpdate = true;
  });
}

export function materials() {
  const grain = surface("grain"), soup = surface("soup");
  const porcelainMap = porcelain();
  const palette = {
    wood: standard(0x8d381e, 0.95, 0, surface("wood")),
    dark: standard(0x281a23, 0.43),
    gold: standard(0xffb430, 0.24, 0.72),
    ivory: standard(0xffefcd, 0.25),
    red: standard(0xcb1e0a, 0.24),
    green: standard(0x74c32c, 0.35),
    dough: standard(0xffe2a4, 0.65, 0, { ...grain, normalScale: new T.Vector2(0.2, 0.2) }),
    ceramic: new T.MeshPhysicalMaterial({ ...grain, map: porcelainMap, roughness: 0.33,
      normalScale: new T.Vector2(0.09, 0.09), clearcoat: 1, clearcoatRoughness: 0.1 }),
    broth: standard(0xff7b0c, 0.22, 0.12, { ...soup, normalScale: new T.Vector2(0.45, 0.45) }),
    noodle: standard(0xffbd2d, 0.23, 0, { emissive: 0x733100 }),
    ember: unlit(0xffc86a),
    halo: paintTexture(128, 128, c => {
      const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
      g.addColorStop(0, "#fff");
      g.addColorStop(0.4, "#ffffff50");
      g.addColorStop(1, "#ffffff00");
      c.fillStyle = g;
      c.fillRect(0, 0, 128, 128);
    }),
  };
  artwork(palette.ceramic, "ceramic-glaze", 2);
  artwork(palette.wood, "wood-counter");
  return palette;
}

export function place(parent, item, x = 0, y = 0, z = 0) {
  parent.add(item);
  item.position.set(x, y, z);
  return item;
}
export const group = (parent, ...p) => place(parent, new T.Group(), ...p);

export function mesh(parent, geometry, material, ...p) {
  const object = place(parent, new T.Mesh(geometry, material), ...p);
  object.receiveShadow = object.castShadow = !material.isMeshBasicMaterial;
  return object;
}

const cube = new T.BoxGeometry();
const ball = new T.SphereGeometry(1, 24, 16);
export function box(parent, mat, x, y, z, w, h, d) {
  const m = mesh(parent, cube, mat, x, y, z);
  m.scale.set(w, h, d);
  return m;
}

export function oval(parent, mat, x, y, z, a, b = a, c = a) {
  const m = mesh(parent, ball, mat, x, y, z);
  m.scale.set(a, b, c);
  return m;
}

export function ring(parent, mat, radius, tube, x, y, z, flat = false) {
  const m = mesh(parent, new T.TorusGeometry(radius, tube, 8, 56), mat, x, y, z);
  if (flat) m.rotation.x = Math.PI / 2;
  return m;
}

export function lathe(parent, mat, profile) {
  return mesh(parent, new T.LatheGeometry(profile.map(p => new T.Vector2(...p)), 64), mat);
}

export function glow(parent, map, color, size, opacity, ...p) {
  const sprite = place(parent, new T.Sprite(new T.SpriteMaterial({
    map, color, transparent: true, opacity, blending: T.AdditiveBlending, depthWrite: false,
  })), ...p);
  sprite.scale.setScalar(size);
  return sprite;
}

// Collapse repeated static meshes (eaves, windows, tassels) into instanced draws.
export function batch(root) {
  const sets = new Map();
  root.updateWorldMatrix(true, true);
  const inverse = root.matrixWorld.clone().invert();
  root.traverse(node => {
    if (!node.isMesh || node.isInstancedMesh) return;
    const key = node.geometry.id + ":" + node.material.id;
    if (!sets.has(key)) sets.set(key, []);
    sets.get(key).push(node);
  });
  for (const items of sets.values()) {
    if (items.length < 3) continue;
    const first = items[0];
    const instances = new T.InstancedMesh(first.geometry, first.material, items.length);
    instances.castShadow = first.castShadow;
    instances.receiveShadow = first.receiveShadow;
    items.forEach((item, i) => {
      instances.setMatrixAt(i, item.matrixWorld.premultiply(inverse));
      item.removeFromParent();
    });
    root.add(instances);
  }
}
