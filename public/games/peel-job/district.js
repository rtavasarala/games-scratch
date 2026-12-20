import * as T from "./three.js";
import { group, tau } from "./workshop.js";

function skyline(scene, k, { W, F, H, district, level, job, assets }) {
  const { box, disc, ring, plane, texture, flat, iron, steel, brass, graphite, lamp, glow, batch, decal } = k;
  const zone = Math.floor(level / 5);
  // Place the photographed bay behind the working mezzanine. Keep its floor
  // line just below the catwalk, with the image filling tall viewports too.
  if (assets.panorama) {
    const map = texture(1920, 1080, (c) => c.drawImage(assets.panorama, 0, 0));
    const h = Math.max(1020, F * 2.05);
    const horizon = -H * 0.33 - (F * 0.78 - H * 0.33) * 1.68;
    plane(scene, flat(0xeeffff, { map, fog: false }), W / 2, horizon + h * 0.21, -755, (h * 16) / 9, h);
  } else {
    const back = group(scene, W / 2, -F * 0.55, -1010);
    const sky = texture(1024, 512, (c, w, h) => {
      const g = c.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, "#050819");
      g.addColorStop(0.45, district.sky);
      g.addColorStop(0.74, district.dusk);
      g.addColorStop(1, "#130f2b");
      c.fillStyle = g;
      c.fillRect(0, 0, w, h);
      for (let i = 0; i < 370; i++) {
        c.fillStyle = i % 3 ? "#ffffff60" : "#ffffffac";
        c.fillRect((i * 251) % w, (i * 197) % h, 1 + (i % 2), 1 + (i % 2));
      }
    });
    plane(back, flat(0xffffff, { map: sky, fog: false }), 0, 0, -300, 3600, 2600);
    const night = k.flat(0x0d1929);
    const signal = k.flat(zone === 1 ? 0xff6216 : 0xffcf8c);
    for (let i = -16; i <= 16; i++) {
      const x = i * 94,
        h = 100 + Math.sin(i * 3.94 + level) * 122 + F * 0.49;
      box(back, night, x, -F * 0.83 + h / 2, -50, 85, h, 55);
      for (let row = 0; row < 10; row++)
        for (let j = 0; j < 4; j++) {
          if ((i * 17 + row * 5 + j * 13) % 7 > 2 || 23 * row > h - 55) continue;
          box(back, (i + row) % 3 ? lamp : signal, x - 27 + j * 17, -F * 0.83 + h - 20 - 23 * row, -20, 9, 4, 2);
        }
    }
    if (zone === 0) {
      // Dockside gantries and suspended freight.
      for (const x of [-535, 370]) {
        box(back, iron, x, 0, 70, 24, 650, 52);
        box(back, brass, x - 70, 223, 84, 425, 22, 47);
        box(back, iron, x + 34, 133, 66, 12, 230, 15).rotation.z = -0.69;
        for (const s of [-1, 1]) box(back, night, x - 191 + s * 41, 151, 75, 3, 140, 3);
        box(back, graphite, x - 191, 60, 75, 150, 60, 70);
        for (let i = -6; i <= 6; i++) box(back, steel, x - 191 + i * 11, 60, 113, 2, 51, 3);
      }
    } else if (zone === 1) {
      for (let i = -3; i <= 3; i++) {
        const x = i * 225;
        box(back, graphite, x, 0, 100, 152, 815, 100, 19);
        for (const s of [-1, 1]) box(back, steel, x + s * 71, 0, 153, 16, 800, 28);
        for (let j = -7; j <= 7; j++) {
          box(back, signal, x, j * 49, 154, 112, 31, 8);
          box(back, brass, x, j * 49 + 20, 158, 128, 8, 12);
        }
        glow(back, 0xff5308, x, 0, 176, 420, 1240, 0.75);
      }
    } else {
      const moon = group(back, 115, 110, 80);
      disc(moon, flat(0xffc6f9), 0, 0, 0, 178, 4, 96);
      glow(moon, 0xcf89ff, 0, 0, 4, 950, 950, 0.8);
      for (const r of [232, 244, 264]) {
        const orbit = ring(moon, lamp, 0, 0, 0, r, 3);
        orbit.rotation.order = "ZXY";
        orbit.rotation.set(1.35, 0, 0.26);
      }
      for (let i = -2; i <= 2; i++) {
        box(back, iron, i * 350, -190, 140, 132, 305, 145, 10);
        for (let j = 0; j < 7; j++) box(back, lamp, i * 350, -70 - j * 30, 220, 128, 4, 6);
      }
    }
    batch(back);
  }
  const gantry = group(scene, W / 2, -F * 0.82, -410);
  box(gantry, graphite, 0, -13, 0, 2200, 29, 124);
  for (let i = -17; i <= 17; i++) {
    box(gantry, steel, i * 62, 35, 58, 3, 72, 3);
    box(gantry, iron, i * 62, 0, 64, 7, 83, 6).rotation.z = 1;
    if (i % 4 === 0) box(gantry, lamp, i * 62, -16, 64, 74, 4, 5);
  }
  for (const y of [30, 67]) box(gantry, steel, 0, y, 60, 2200, 4, 6);
  batch(gantry);
  const sign = group(scene, W / 2, -F * 0.385, -348);
  box(sign, iron, 0, 0, 0, 276, 69, 12, 6);
  box(sign, graphite, 0, 0, 7, 268, 61, 5, 3);
  for (const s of [-1, 1]) {
    box(sign, lamp, s * 132, 0, 11, 3, 49, 1);
    box(sign, steel, s * 90, 160, 0, 4, 260, 5);
  }
  decal(sign, district.name.toUpperCase(), 0, 8, 11, 226, 29, district.light, job.reverse);
  decal(
    sign,
    "S E C T O R   /   " + String(level + 1).padStart(2, "0"),
    0,
    -15,
    11,
    128,
    14,
    "#dfebee",
    job.reverse,
  );
}

export function districtRoom(scene, k, state) {
  const { W, F, level, district, divider, bumpers, job, compact } = state;
  const { box, disc, ring, steel, iron, graphite, brass, lamp, rubber, red, glow, batch, pbr } = k;
  skyline(scene, k, state);
  const hall = group(scene);
  const trim = pbr(district.dusk, 0.68, 0.37);
  // Deposit boxes flank the window. Trusses and service pipes run back to the mezzanine.
  for (const side of [-1, 1]) {
    const x = W / 2 + side * (W * 0.5 + 143);
    box(hall, iron, W / 2 + side * (W * 0.5 + 469), -F * 0.4, -285, 702, F + 440, 84);
    for (let i = 0; i < 10; i++) {
      const px = W / 2 + side * (W * 0.5 + 240 + i * 67);
      box(hall, graphite, px, -F * 0.45, -175, 54, F + 295, 211, 10);
      box(hall, steel, px, -F * 0.45, -64, 17, F + 295, 16, 7);
      for (let y = 10; y < F; y += 79) {
        box(hall, iron, px, -y, -53, 58, 32, 32, 5);
        disc(hall, brass, px, -y, -34, 9, 8, 6);
        box(hall, lamp, px, -y - 21, -47, 31, 4, 7);
      }
    }
    for (let i = -3; i <= 3; i++) {
      for (let row = -3; row < Math.ceil(F / 48) + 4; row++) {
        const dx = x + i * 70,
          dy = -row * 48;
        box(hall, graphite, dx, dy, -318, 68, 46, 58, 3);
        box(hall, steel, dx, dy + 6, -286, 24, 6, 3);
        disc(hall, brass, dx, dy - 7, -286, 4, 4, 10);
      }
    }
    for (let i = 0; i < 4; i++) {
      const px = W / 2 + side * (W * 0.55 + i * 56);
      box(hall, iron, px, -F / 2, -252, 31, F + 520, 67, 5);
      box(hall, steel, px, -F / 2, -215, 19, F + 510, 12);
      for (let y = -F; y < 220; y += 106) box(hall, graphite, px, y, -208, 28, 15, 16, 3);
    }
    const pillar = W / 2 + side * (W * 0.5 - 9);
    box(hall, iron, pillar, -F / 2, -57, 25, F + 380, 114);
    box(hall, steel, pillar, -F / 2, 0, 13, F + 380, 8);
    for (let i = -2; i < F / 65 + 2; i++) {
      box(hall, graphite, pillar, -i * 65, 6, 18, 46, 12, 3);
      box(hall, lamp, pillar, -i * 65, 14, 4, 27, 2);
    }
    for (let j = 0; j < 5; j++) {
      const px = W / 2 + side * (W * 0.41 + j * 98);
      box(hall, graphite, px, 19, -110, 26, 130, 260);
      box(hall, steel, px, 12, -56, 30, 21, 154).rotation.x = -0.46;
    }
    for (const z of [-145, -365]) {
      const px = W / 2 + side * W * 0.29;
      box(hall, iron, px, 28, z, 195, 57, 65, 6);
      box(hall, lamp, px, -1, z, 180, 8, 58, 3);
      glow(hall, district.light, px, -4, z + 53, 396, 120, 0.68);
    }
  }
  for (let i = 0; i < 3; i++) box(hall, graphite, W / 2, 48 - i * 23, -223, 2200, 17, 20, 7);
  box(hall, iron, W / 2, 17, -44, 2360, 62, 100);
  box(hall, steel, W / 2, -10, 4, 2360, 9, 9);
  box(hall, graphite, W / 2, -16, 9, 2360, 5, 5);
  for (let i = -10; i <= 10; i++) {
    const x = W / 2 + i * 92;
    box(hall, trim, x, 4, 9, 86, 14, 8, 2);
    disc(hall, steel, x + 34, 3, 14, 3, 4, 6);
  }
  // Recessed floor plates extend beyond the play rect so wide phones see side bays.
  for (let i = -13; i <= 13; i++)
    for (let j = -4; j <= 6; j++) {
      box(hall, k.deck, W / 2 + i * 96, -F - 8, -j * 98, 95, 13, 97);
      if (j === -1) box(hall, steel, W / 2 + i * 96, -F, 74, 82, 2, 4);
    }
  for (const x of [W * 0.18, W * 0.82]) {
    const spill = glow(hall, district.light, x, -F + 1, -100, 180, 710, 0.42);
    spill.rotation.x = -Math.PI / 2;
    const light = glow(hall, 0xffe5c3, x, -F + 1, -70, 42, 640, 0.32);
    light.rotation.x = -Math.PI / 2;
  }
  for (const z of [0, -134, -272]) {
    box(hall, rubber, W / 2, -F, z, 2400, 2, 16);
    for (let i = -12; i <= 12; i++) box(hall, lamp, W / 2 + i * 106, -F + 1, z, 93, 2, 3);
  }
  for (let i = -21; i <= 21; i++) box(hall, brass, W / 2 + i * 53, -F + 1, 113, 10, 1, 36).rotation.y = -0.55;
  for (const b of bumpers) {
    box(hall, graphite, b.x, -b.y, -11, b.w, 22, 45, 6);
    box(hall, lamp, b.x, -b.y + 9, 12, b.w - 10, 3, 4);
    for (const dx of [-15, 0, 15]) disc(hall, steel, b.x + dx, -b.y - 2, 13, 4, 4, 6);
  }
  k.shadow(scene, divider.x, -F + 2, 0, 112, 120);
  const gate = group(scene, divider.x, 0, 0);
  box(gate, steel, 0, -116, -10, 36, 232, 43, 5);
  box(gate, iron, 0, -116, 13, 29, 230, 4);
  for (let i = 0; i < 11; i++) box(gate, brass, 0, -12 - i * 22, 16, 30, 11, 3).rotation.z = 0.49;
  box(gate, graphite, 0, 0, -3, 49, 16, 58, 5);
  box(gate, lamp, 0, 0, 27, 34, 4, 3);
  box(hall, steel, divider.x, -F + 6, 4, 57, 14, 55, 4);
  const alarm = group(hall, W / 2, compact ? -84 : -43, 2);
  box(alarm, iron, 0, 0, 0, 144, 41, 25, 9);
  box(alarm, steel, 0, 0, 13, 136, 36, 3, 8);
  const bulbs = [];
  for (let i = -1; i <= 1; i++) {
    const x = i * 43;
    disc(alarm, rubber, x, 0, 16, 16, 5);
    ring(alarm, brass, x, 0, 20, 13, 1.6);
    const off = pbr(0x731728, 0.22, 0.2);
    bulbs.push({ lens: disc(alarm, off, x, 0, 21, 11, 4), off, halo: glow(alarm, 0xff3418, x, 0, 25, 60) });
  }
  batch(hall);
  batch(gate);
  return (moves) => {
    gate.position.y = divider.h - F;
    bulbs.forEach(({ lens, off, halo }, i) => {
      lens.material = i < moves ? red : off;
      halo.visible = i < moves;
    });
  };
}

export function lights(scene, k, { F, W, district, van, job, drone }) {
  const { box, flat, glow, mesh, use, texture } = k;
  scene.background = new T.Color(district.sky);
  scene.fog = new T.FogExp2(district.sky, 0.00029);
  scene.add(new T.HemisphereLight(0xeaf5ff, 0x6671a3, 0.74));
  const key = new T.DirectionalLight(0xfff4df, 3.0);
  key.position.set(W * 0.18, 310, 520);
  key.target.position.set(W * 0.5, -F * 0.7, 0);
  key.castShadow = true;
  Object.assign(key.shadow.camera, { left: -640, right: 640, bottom: -580, top: 580, near: 10, far: 1800 });
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.normalBias = 1;
  key.shadow.bias = -0.0003;
  key.shadow.camera.updateProjectionMatrix();
  use(key.shadow);
  scene.add(key, key.target);
  const back = new T.DirectionalLight(district.light, 2.5);
  back.position.set(1, 1, -1);
  scene.add(back);
  const shaft = texture(64, 256, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, "#ffffffc0");
    g.addColorStop(0.15, "#ffffff58");
    g.addColorStop(0.78, "#ffffff22");
    g.addColorStop(1, "#ffffff05");
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
  });
  const cones = [];
  for (const side of [-1, 1]) {
    const x = W * (0.5 + side * 0.3);
    const col = side < 0 ? district.light : 0xffedcd;
    const rig = group(scene, x, -20, -62);
    box(rig, k.graphite, 0, -3, 0, 100, 19, 46, 6);
    box(rig, k.white, 0, -12, 0, 85, 6, 41, 2);
    glow(rig, col, 0, -18, 24, 248, 90);
    const beam = flat(col, {
      map: shaft,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      opacity: 0.23,
      side: T.DoubleSide,
    });
    mesh(rig, use(new T.CylinderGeometry(35, 150, F, 40, 1, true)), beam, 0, -F / 2 - 12, 0);
    const spot = new T.SpotLight(col, 1.25 * F * F, F * 1.8, 0.46, 0.76, 2);
    spot.position.set(x, -34, -62);
    scene.add(spot, spot.target);
    cones.push({ rig, x, spot, side });
  }
  const lock = flat(0xff344e);
  const laser = group(scene);
  laser.visible = !!(job.scan || job.jammer);
  box(laser, lock, 0, 0, 0, van.w, 3, 2);
  const spill = glow(laser, 0xff3311, 0, 0, 1, van.w * 1.8, 45);
  const scan = mesh(
    laser,
    use(new T.CylinderGeometry(0.025, 1, 1, 32, 1, true).translate(0, -0.5, 0)),
    flat(0xff2941, {
      map: shaft,
      transparent: true,
      opacity: 0.6,
      depthWrite: false,
      side: T.DoubleSide,
      blending: T.AdditiveBlending,
    }),
    0,
    0,
    0,
  );
  const flash = new T.PointLight(0xff320c, 7200, 180);
  scene.add(flash);
  return (t, locked) => {
    for (const { rig, x, spot, side } of cones) {
      rig.rotation.z = 0.25 * Math.sin(t * 0.72 + side * 2);
      spot.target.position.set(x + F * Math.sin(rig.rotation.z), -F, 0);
    }
    flash.position.set(drone.x, -drone.y - 6, 52);
    flash.intensity = locked ? 14500 : 4800;
    laser.position.set(van.x, -F + 115, 42);
    lock.color.set(locked ? 0xff2945 : 0x63ffd9);
    spill.material.color.copy(lock.color);
    scan.material.color.copy(lock.color);
    const dx = drone.x - van.x,
      dy = F - 115 - drone.y;
    scan.position.set(dx, dy, -14);
    scan.rotation.z = -Math.atan2(dx, dy);
    scan.scale.set(van.w * 0.5, Math.hypot(dx, dy), 28);
  };
}
