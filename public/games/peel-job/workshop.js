import * as T from "./three.js";

export const focal = 1110;
export const tau = Math.PI * 2;
export function group(parent, x = 0, y = 0, z = 0) {
  const g = new T.Group();
  g.position.set(x, y, z);
  parent.add(g);
  return g;
}

function canvasMap(w, h, paint, color = true) {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  paint(canvas.getContext("2d"), w, h);
  const map = new T.CanvasTexture(canvas);
  if (color) map.colorSpace = T.SRGBColorSpace;
  return map;
}

// Reflections of the overhead strip boxes and the spill from the opposite bay.
export function studio() {
  const map = canvasMap(512, 256, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h);
    for (const [p, col] of [
      [0, "#f4fbff"],
      [0.25, "#b5c9df"],
      [0.48, "#495666"],
      [0.51, "#121622"],
      [0.76, "#566175"],
      [1, "#191d29"],
    ])
      g.addColorStop(p, col);
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 8; i++) {
      c.fillStyle = i % 2 ? "#303845" : "#ffffff";
      c.fillRect(i * 64, 58, 46, 42);
      c.fillRect(i * 64 + 18, 118, 10, 46);
    }
    c.fillStyle = "#0a1021";
    c.fillRect(0, 145, 512, 38);
    c.fillStyle = "#fff2d5";
    c.fillRect(10, 183, 270, 14);
  });
  map.mapping = T.EquirectangularReflectionMapping;
  return map;
}

function brushedMaps(texture, image) {
  let seed = 329;
  const random = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
  const field = new Float32Array(256 * 256);
  for (let y = 0; y < 256; y++) {
    const streak = random() * 0.45;
    for (let x = 0; x < 256; x++) field[y * 256 + x] = streak + random() * 0.55;
  }
  const channel = (color, rgb) =>
    texture(
      256,
      256,
      (c, w, h) => {
        const img = c.createImageData(w, h);
        field.forEach((v, i) => img.data.set([...rgb(v, field[(i + 256) % field.length] - v), 255], 4 * i));
        c.putImageData(img, 0, 0);
      },
      color,
    );
  return {
    map: image
      ? texture(1024, 1024, (c) => c.drawImage(image, 0, 0))
      : channel(true, (v) => Array(3).fill(199 + v * 56)),
    roughnessMap: channel(false, (v) => Array(3).fill(148 + v * 104)),
    normalMap: channel(false, (v, d) => [128 + (v - 0.5) * 22, 128 + d * 122, 248]),
    normalScale: new T.Vector2(0.35, 0.35),
  };
}

// Geometry, material and texture ownership is per room. Rebuild only on a new
// contract or a change between the wide and tall playfields.
export function workshop(scene, accent, assets) {
  const resources = new Set(),
    shapes = new Map();
  function use(res) {
    resources.add(res);
    return res;
  }
  function texture(...args) {
    return use(canvasMap(...args));
  }
  function pbr(color, metalness = 0.65, roughness = 0.35, params = {}) {
    return use(new T.MeshStandardMaterial({ color, metalness, roughness, ...params }));
  }
  function enamel(color) {
    return use(
      new T.MeshPhysicalMaterial({
        color,
        metalness: 0.38,
        roughness: 0.21,
        clearcoat: 1,
        clearcoatRoughness: 0.14,
      }),
    );
  }
  function flat(color, params = {}) {
    return use(new T.MeshBasicMaterial({ color, toneMapped: false, ...params }));
  }
  const brushed = brushedMaps(texture, assets.steel);
  const steel = pbr(0xd6e0eb, 0.87, 0.31, brushed),
    rim = pbr(0xe4ebf1, 0.9, 0.18),
    graphite = pbr(0x293443, 0.79, 0.53, brushed),
    iron = pbr(0x17222f, 0.6, 0.56),
    rubber = pbr(0x10131a, 0.03, 0.84),
    brass = pbr(0xffaf37, 0.65, 0.28),
    gold = pbr(0xffb723, 0.82, 0.24, { ...brushed, emissive: 0x9a5200 }),
    edge = pbr(0xffdc65, 0.8, 0.15, { emissive: 0x9a6300 }),
    glass = pbr(0x143344, 0.65, 0.11),
    lamp = flat(accent),
    white = flat(0xfff8df),
    red = flat(0xff293b);
  const deck = assets.floor
    ? pbr(0x777889, 0.48, 0.49, {
        map: texture(512, 512, (c) => c.drawImage(assets.floor, 0, 0, 512, 512)),
        normalMap: brushed.normalMap,
        roughnessMap: brushed.roughnessMap,
      })
    : graphite;
  function shape(key, build) {
    if (!shapes.has(key)) shapes.set(key, use(build()));
    return shapes.get(key);
  }
  function mesh(parent, geometry, material, x, y, z) {
    const model = new T.Mesh(geometry, material);
    model.position.set(x, y, z);
    parent.add(model);
    return model;
  }
  function box(p, m, x, y, z, w, h, d, r = 0) {
    const geom = r
      ? shape([w, h, d, r].join("/"), () => new T.RoundedBoxGeometry(w, h, d, 1, r))
      : shape("box", () => new T.BoxGeometry());
    const model = mesh(p, geom, m, x, y, z);
    if (!r) model.scale.set(w, h, d);
    return model;
  }
  function disc(p, m, x, y, z, r, d, sides = 48) {
    const geom = shape("c" + sides, () => new T.CylinderGeometry(1, 1, 1, sides).rotateX(Math.PI / 2));
    const model = mesh(p, geom, m, x, y, z);
    model.scale.set(r, r, d);
    return model;
  }
  function ball(p, m, x, y, z, w, h = w, d = w) {
    const model = mesh(
      p,
      shape("ball", () => new T.SphereGeometry(1, 32, 16)),
      m,
      x,
      y,
      z,
    );
    model.scale.set(w, h, d);
    return model;
  }
  function ring(p, m, x, y, z, r, t) {
    return mesh(
      p,
      shape("r" + r + "/" + t, () => new T.TorusGeometry(r, t, 10, 64)),
      m,
      x,
      y,
      z,
    );
  }
  function plane(p, m, x, y, z, w, h) {
    const model = mesh(
      p,
      shape("plane", () => new T.PlaneGeometry()),
      m,
      x,
      y,
      z,
    );
    model.scale.set(w, h, 1);
    return model;
  }
  function decal(p, text, x, y, z, w, h, color = "#fff6df", reverse = false) {
    const map = texture(512, 128, (c) => {
      c.translate(256, 64);
      if (reverse) c.scale(-1, 1);
      c.font = "900 106px Arial";
      c.textBaseline = "middle";
      c.textAlign = "center";
      c.fillStyle = color;
      c.fillText(text, 0, 6, 510);
    });
    return plane(p, flat(0xffffff, { map, transparent: true, depthWrite: false }), x, y, z, w, h);
  }
  const falloff = texture(128, 128, (c) => {
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, "#fff");
    g.addColorStop(0.22, "#ffffff80");
    g.addColorStop(0.6, "#ffffff1e");
    g.addColorStop(1, "#fff0");
    c.fillStyle = g;
    c.fillRect(0, 0, 128, 128);
  });
  function glow(p, col, x, y, z, w, h = w, opacity = 0.65) {
    return plane(
      p,
      flat(col, { map: falloff, transparent: true, opacity, blending: T.AdditiveBlending, depthWrite: false }),
      x,
      y,
      z,
      w,
      h,
    );
  }
  function shadow(p, x, y, z, w, h, opacity = 0.94) {
    const o = plane(
      p,
      flat(0x01040a, { map: falloff, transparent: true, opacity, depthWrite: false }),
      x,
      y,
      z,
      w,
      h,
    );
    o.rotation.x = -Math.PI / 2;
    return o;
  }
  // Bake rigid siblings together to avoid compiling per-instance shader variants.
  function batch(root) {
    const sets = new Map();
    for (const obj of root.children) {
      if (!obj.isMesh || obj.material.transparent) continue;
      const key = obj.material.id + "/" + !!obj.geometry.index;
      if (!sets.has(key)) sets.set(key, []);
      sets.get(key).push(obj);
    }
    for (const parts of sets.values()) {
      if (parts.length < 3) continue;
      const geometries = parts.map((part) => {
        part.updateMatrix();
        return part.geometry.clone().applyMatrix4(part.matrix);
      });
      const geometry = T.mergeGeometries(geometries);
      root.remove(...parts);
      root.add(new T.Mesh(use(geometry), parts[0].material));
    }
  }
  function dispose() {
    scene.clear();
    for (const res of resources) res.dispose();
  }
  return {
    deck,
    use,
    texture,
    pbr,
    enamel,
    flat,
    steel,
    rim,
    graphite,
    iron,
    rubber,
    brass,
    gold,
    edge,
    glass,
    lamp,
    white,
    red,
    mesh,
    box,
    disc,
    ball,
    ring,
    plane,
    decal,
    glow,
    shadow,
    batch,
    dispose,
  };
}
