import * as T from "./three.js";
import { studio, workshop, group, focal } from "./workshop.js";
import { vault, truck, payload, sentry } from "./models.js";
import { districtRoom, lights } from "./district.js";

// Use the same camera projection as the physics plane, even for raised labels.
function sticker(scene, k, rule, index, { job, W, H }) {
  const { w, h, color, name } = rule;
  const sheet = group(scene);
  const vinyl = k.texture(512, 192, (c, w, h) => {
    c.beginPath();
    c.roundRect(4, 4, w - 8, h - 8, 34);
    const g = c.createLinearGradient(0, 0, 18, h);
    g.addColorStop(0, "#ffffff");
    g.addColorStop(0.12, color);
    g.addColorStop(0.46, color);
    g.addColorStop(0.51, "#ffffffc0");
    g.addColorStop(0.58, color);
    g.addColorStop(1, color);
    c.fillStyle = g;
    c.fill();
    c.lineWidth = 8;
    c.strokeStyle = "#07141d";
    c.stroke();
    c.strokeStyle = "#ffffffa0";
    c.lineWidth = 4;
    c.beginPath();
    c.roundRect(13, 13, w - 26, h - 26, 28);
    c.stroke();
  });
  const surface = k.pbr(0xffffff, 0.05, 0.38, {
    map: vinyl,
    emissive: 0xffffff,
    emissiveMap: vinyl,
    emissiveIntensity: 0.06,
    alphaTest: 0.5,
    fog: false,
  });
  const geo = k.use(new T.PlaneGeometry(w, h, 44, 20));
  const pos = geo.attributes.position;
  const rest = pos.array.slice();
  k.mesh(sheet, geo, surface, 0, 0, 0);
  const backing = k.mesh(sheet, geo, k.pbr(0xfff9de, 0, 0.56, { side: T.DoubleSide, fog: false }), 0, 0, -0.4);
  backing.scale.set(0.98, 0.94, 1);
  const shade = k.plane(
    sheet,
    k.flat(0x010309, { map: vinyl, transparent: true, opacity: 0.75, depthWrite: false }),
    0,
    -5,
    -1,
    w * 1.03,
    h * 1.05,
  );
  let prev;
  function animate({ held, drag, elapsed, reduced }) {
    const lift = held === rule;
    sheet.visible = !lift || !!drag;
    if (!sheet.visible) return;
    const { x, y } = lift ? drag : rule;
    const z = lift ? 235 : 150;
    const ratio = 1 - z / focal;
    sheet.position.set(W / 2 + (x - W / 2) * ratio, -H * 0.33 - (y - H * 0.33) * ratio, z);
    const pop =
      rule.stamp != null && !reduced
        ? 1 - 0.22 * Math.cos((elapsed - rule.stamp) * 32) * Math.exp((rule.stamp - elapsed) * 12)
        : 1;
    sheet.scale.setScalar(ratio * (lift ? 1.12 : pop));
    sheet.rotation.z = lift ? 0.14 : index === 1 ? -0.055 : 0.045;
    shade.position.y = lift ? -13 : -5;
    const fold = lift ? 28 : 16 + (reduced ? 0 : Math.sin(elapsed * 3 + index) * 2);
    if (fold === prev) return;
    prev = fold;
    for (let i = 0; i < pos.count; i++) {
      const px = rest[3 * i],
        py = rest[3 * i + 1];
      const d = Math.max(0, (px - py - (w + h) * 0.5 + fold) * Math.SQRT1_2);
      const radius = fold * 0.159;
      const angle = Math.min(Math.PI, d / radius);
      const curl = (d - radius * Math.sin(angle) + Math.max(0, d - Math.PI * radius)) * Math.SQRT1_2;
      pos.setXYZ(i, px - curl, py + curl, radius * (1 - Math.cos(angle)));
    }
    pos.needsUpdate = true;
    geo.computeVertexNormals();
  }
  // Keep the lettering at HUD resolution even when the GPU loses a texture.
  function label(c, { held, drag }) {
    if (!sheet.visible) return;
    const { x, y } = held === rule ? drag : rule;
    const size = sheet.scale.x / (1 - sheet.position.z / focal);
    c.save();
    c.translate(x, y);
    c.rotate(-sheet.rotation.z);
    c.scale(job.reverse ? -size : size, size);
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.font = "900 " + Math.round(h * 0.49) + "px Arial, sans-serif";
    c.lineWidth = 3;
    c.strokeStyle = color;
    c.strokeText(name, 0, 1, w - 24);
    c.fillStyle = "#07141d";
    c.fillText(name, 0, 1, w - 24);
    c.restore();
  }
  return { animate, label };
}

function build(scene, state) {
  const { district, safe, van, F, bar, coins, drone, rules } = state;
  const k = workshop(scene, district.light, state.assets);
  const updateLights = lights(scene, k, state);
  const updateRoom = districtRoom(scene, k, state);
  const updateDoor = vault(scene, k, safe, district.light);
  const updateVan = truck(scene, k, van, F);
  const updateDrone = sentry(scene, k, drone);
  const updateCargo = [...coins, bar].map((a) => payload(scene, k, a, a === bar, state));
  scene.traverse((obj) => {
    if (obj.isMesh && obj.material.isMeshStandardMaterial) {
      obj.castShadow = true;
      obj.receiveShadow = true;
    }
  });
  const stickers = rules.map((r, i) => sticker(scene, k, r, i, state));
  return {
    safe,
    dispose: k.dispose,
    animate(state) {
      const { reduced, elapsed, moves, locked, paint, jammed } = state;
      const t = reduced ? 0 : elapsed;
      updateLights(t, locked);
      updateRoom(moves);
      updateDoor(t, !reduced && rules[0].host !== safe ? 1 : 0);
      updateVan(t, paint, reduced);
      updateDrone(t, jammed);
      for (const update of updateCargo) update(t);
      for (const sticker of stickers) sticker.animate(state);
    },
    labels(c, state) {
      for (const sticker of stickers) sticker.label(c, state);
    },
  };
}

async function image(name) {
  if (location.protocol === "file:") return null;
  const img = new Image();
  img.src = "/assets/ingame/peel-job/" + name + ".webp";
  try {
    await img.decode();
    return img.naturalWidth && img.naturalHeight ? img : null;
  } catch {
    // Standalone builds can use the procedural material and panorama instead.
    return null;
  }
}

export async function createRenderer(canvas, getState, onLoss) {
  const art = Promise.all(
    ["brushed-steel", "concrete-floor", "backdrop-harbor", "backdrop-foundry", "backdrop-spire"].map(image),
  );
  const renderer = new T.WebGPURenderer({ antialias: true, alpha: false, powerPreference: "high-performance" });
  await renderer.init();
  let lost = false;
  renderer.onDeviceLost = () => { lost = true; };
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  renderer.shadowMap.enabled = true;
  const scene = new T.Scene();
  scene.environment = studio();
  scene.environmentIntensity = 1.4;
  const camera = new T.PerspectiveCamera(30, 1, 5, 4200);
  const backend = renderer.backend;
  const mode = backend.isWebGPUBackend ? "WebGPU" : "WebGL2";
  const gl = backend.gl;
  const ext = gl?.getExtension("WEBGL_debug_renderer_info");
  const info = backend.device?.adapterInfo;
  canvas.dataset.renderer = mode;
  canvas.dataset.adapter = ext
    ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)
    : [info?.vendor, info?.architecture, info?.description].join(" ").trim();
  const [steel, floor, ...panoramas] = await art;
  let room;
  function prepare(state) {
    const { W, H, ox, oy, scale, jx = 0, jy = 0 } = state;
    if (room?.safe !== state.safe) {
      room?.dispose();
      const panorama = panoramas[Math.floor(state.level / 5)];
      room = build(scene, { ...state, assets: { steel, floor, panorama } });
      canvas.dataset.materials = [steel, floor, panorama]
        .filter(Boolean)
        .map((img) => img.src.split("/").pop())
        .join(" ");
    }
    const width = W + (2 * ox) / scale,
      height = H + (2 * oy) / scale;
    const surface = renderer.domElement;
    const w = Math.max(1, canvas.width), h = Math.max(1, canvas.height);
    if (surface.width !== w || surface.height !== h) renderer.setSize(w, h, false);
    camera.position.set(W / 2, -H * 0.33, focal);
    camera.fov = (2 * Math.atan(height / (2 * focal)) * 180) / Math.PI;
    camera.setViewOffset(width, height, -jx, H * 0.17 - jy, width, height);
    camera.updateProjectionMatrix();
    room.animate(state);
    return surface;
  }
  prepare(getState());
  scene.updateMatrixWorld();
  camera.updateMatrixWorld();
  await renderer.compileAsync(scene, camera);
  if (lost) throw new Error("Graphics device lost during startup");
  renderer.onDeviceLost = () => {
    renderer.onDeviceLost = () => {};
    onLoss();
    room.dispose();
    scene.environment.dispose();
    renderer.dispose();
  };
  return (c, state) => {
    if (!canvas.width || !canvas.height) return;
    const surface = prepare(state);
    renderer.render(scene, camera);
    if (!surface.width || !surface.height) return;
    // Composite in backing pixels, independent of HUD padding, DPR and camera shake.
    c.save();
    if (state.job.reverse) c.setTransform(-1, 0, 0, 1, canvas.width, 0);
    else c.resetTransform();
    c.drawImage(surface, 0, 0, canvas.width, canvas.height);
    c.restore();
    room.labels(c, state);
  };
}
