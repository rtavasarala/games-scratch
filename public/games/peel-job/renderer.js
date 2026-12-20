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
    c.save();
    c.translate(w * 0.47, h * 0.52);
    if (job.reverse) c.scale(-1, 1);
    c.fillStyle = "#07141d";
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.font = "1000 94px Arial";
    c.fillText(name, 0, 0, w - 115);
    c.restore();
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
  return ({ held, drag, elapsed, reduced }) => {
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
  };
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
      for (const update of stickers) update(state);
    },
  };
}

async function image(name) {
  if (location.protocol === "file:") return null;
  const img = new Image();
  img.src = "/assets/ingame/peel-job/" + name + ".webp";
  try {
    await img.decode();
    return img;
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
    const { W, H, ox, oy, scale } = state;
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
    if (surface.width !== canvas.width || surface.height !== canvas.height)
      renderer.setSize(canvas.width, canvas.height, false);
    camera.position.set(W / 2, -H * 0.33, focal);
    camera.fov = (2 * Math.atan(height / (2 * focal)) * 180) / Math.PI;
    camera.setViewOffset(width, height, 0, H * 0.17, width, height);
    camera.updateProjectionMatrix();
    room.animate(state);
    return { surface, width, height };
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
    const { ox, oy, scale } = state;
    const { surface, width, height } = prepare(state);
    renderer.render(scene, camera);
    // One visible canvas remains the shell's input and HUD surface.
    c.drawImage(surface, -ox / scale, -oy / scale, width, height);
  };
}
