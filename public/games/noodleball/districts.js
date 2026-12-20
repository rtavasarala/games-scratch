import * as T from "./three/three.webgpu.min.js";
import { artwork, batch, box, glow, group, lathe, mesh, oval, paintTexture, place, randomSource, ring, standard, tau, unlit } from "./studio.js";

const palettes = [
  ["#130f29", "#422046", "#bd4241", "#ffae53", "#2c1730"],
  ["#091735", "#123457", "#177d89", "#fdb66b", "#112c43"],
  ["#100c2c", "#322365", "#a34782", "#ef9bbc", "#211636"],
];

function twilight(district) {
  const palette = palettes[district];
  const random = randomSource(51);
  return paintTexture(3072, 1280, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h);
    [0, 0.33, 0.54, 0.71, 1].forEach((y, i) => g.addColorStop(y, palette[i]));
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 740; i++) {
      c.fillStyle = "rgba(255,240,210," + random() + ")";
      c.fillRect(random() * w, random() * h * 0.62, random() * 3, 2);
    }
    const x = w / 2 + [236, -180, 0][district], y = district === 2 ? 532 : 591;
    const r = district === 2 ? 210 : 107;
    const moon = c.createRadialGradient(x, y, 0, x, y, 3 * r);
    moon.addColorStop(0, "#fffdd9");
    moon.addColorStop(0.32, district === 2 ? "#ffcff7" : "#ffcc71");
    moon.addColorStop(0.34, "#ffb86b74");
    moon.addColorStop(1, "#ffae7a00");
    c.fillStyle = moon;
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 120; i++) {
      const x = random() * w, y = 240 + random() * 550;
      c.fillStyle = random() < 0.5 ? "#ffdbc811" : "#270c3222";
      c.beginPath();
      for (let j = 0; j < 7; j++) {
        c.ellipse(x + 38 * j, y - random() * 17, 45 + random() * 86, 3 + random() * 14, -0.03, 0, tau);
      }
      c.fill();
    }
    for (let layer = 0; layer < 3; layer++) {
      c.fillStyle = palette[4] + ["4d", "7e", "b2"][layer];
      c.beginPath();
      c.moveTo(0, h);
      let noise = 0;
      for (let x = 0; x <= w; x += 6) {
        noise = 0.93 * noise + 20 * (random() - 0.5);
        const height = 710 + layer * 76 + 54 * Math.sin(x * 0.012 + layer * 5) +
          34 * Math.cos(x * 0.043 + layer) + noise;
        c.lineTo(x, height);
      }
      c.lineTo(w, h);
      c.fill();
    }
  });
}

function roofGeometry() {
  const geometry = new T.PlaneGeometry(2, 1, 76, 12);
  const p = geometry.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const u = p.getX(i), t = 0.5 - p.getY(i);
    const edge = 0.28 + 0.72 * t;
    const ridge = Math.cos(38 * Math.PI * u) * 0.73;
    p.setXYZ(i, edge * u, 42 * (1 - t) ** 2 + 22 * (u * t) ** 4 + ridge, edge);
  }
  geometry.computeVertexNormals();
  return geometry;
}

function pagoda(parent, m, x, y, z, levels, scale) {
  const tower = group(parent, x, y, z);
  tower.rotation.y = x > 0 ? -0.28 : 0.28;
  tower.scale.setScalar(scale);
  for (let i = 0; i < levels; i++) {
    const story = group(tower, 0, 75 * i, 0);
    const width = 166 - i * 16;
    box(story, m.wall, 0, 19, 0, width, 105, width);
    for (const side of [0, 1, -1, 2]) {
      const facade = group(story);
      facade.rotation.y = side * Math.PI / 2;
      for (let j = -4; j <= 4; j++) {
        const x = j * width * 0.103;
        box(facade, (j + i) % 3 ? m.window : m.dim, x, 30, width / 2 + 1, width * 0.082, 35, 2);
        box(facade, m.wall, x, 30, width / 2 + 4, 1.5, 36, 3);
      }
      for (const y of [6, 26, 52])
        box(facade, m.wall, 0, y, width / 2 + 3, width, 4, 5);
      const eave = width * 0.71;
      mesh(facade, m.roof, m.tile, 0, 53, 0).scale.set(eave, 1, eave);
      for (let j = -9; j <= 9; j++) {
        const t = j / 9.5;
        const x = t * eave, y = 51 + 22 * t ** 4;
        const slope = Math.atan(88 * t ** 3 / eave);
        box(facade, m.tile, x, y - 2, eave - 4, eave * 0.12, 8, 11).rotation.z = slope;
        box(facade, m.trim, x, y, eave + 2, eave * 0.12, 2, 3).rotation.z = slope;
      }
    }
  }
  box(tower, m.tile, 0, levels * 75 + 10, 0, 95 - 9 * levels, 26, 95 - 9 * levels);
  box(tower, m.trim, 0, levels * 75 + 31, 0, 4, 73, 4);
  oval(tower, m.window, 0, levels * 75 + 66, 0, 5);
}

function junk(parent, m) {
  const boat = group(parent);
  oval(boat, m.wall, 0, 0, 0, 172, 27, 38);
  box(boat, m.tile, 0, 15, 0, 334, 9, 80);
  for (const side of [-1, 1]) {
    const mast = group(boat, 60 * side, 15, 0);
    mast.scale.setScalar(side > 0 ? 1 : 0.75);
    box(mast, m.wall, 0, 124, 0, 8, 259, 8);
    for (let j = 0; j < 8; j++) {
      const w = 156 - 12 * j;
      box(mast, m.sail, -j * 5, 48 + j * 24, 0, w, 25, 8).rotation.z = 0.15;
      box(mast, m.wall, -j * 5, 35 + j * 24, 5, w + 8, 3, 6).rotation.z = 0.15;
    }
    for (let j = -2; j <= 2; j++) oval(mast, m.window, 24 * j, 8, 47, 7, 10, 7);
  }
  batch(boat);
  const pennant = group(boat, 60, 262, 0);
  box(pennant, unlit(0x8fffe3), 40, 0, 0, 80, 15, 2);
  return (time, wind) => {
    boat.position.set(-214 + Math.sin(time * 0.18) * 220, -227 + Math.sin(time) * 6, -557);
    boat.rotation.z = 0.035 * Math.sin(1.4 * time);
    pennant.scale.x = wind;
  };
}

function waterfront(parent, m, district) {
  const random = randomSource(106);
  if (district === 1) {
    const water = standard(0x103751, 0.31, 0.25, { normalMap: m.broth.normalMap });
    box(parent, water, 0, -430, -1030, 4200, 274, 1790);
    for (let i = 0; i < 340; i++) {
      box(parent, i % 5 ? m.wave : m.window, (random() - 0.5) * 3000, -290,
        -180 - random() * 940, 5 + 59 * random(), 2, 9);
    }
    return;
  }
  for (let i = -30; i <= 30; i++) {
    const x = i * 39;
    const y = -407 + 129 * Math.cos(i / 9);
    box(parent, m.wall, x, y - 62, -543, 44, 105, 146);
    box(parent, m.tile, x, y, -535, 45, 26, 171);
    box(parent, m.wood, x, y + 26, -448, 10, 62, 10);
    box(parent, m.wood, x, y + 41, -448, 46, 8, 10).rotation.z = -0.37 * Math.sin(i / 9);
    if (i % 3 === 0) oval(parent, m.window, x, y + 60, -448, 8, 13, 8);
  }
}

function districtView(root, m, district) {
  const layer = group(root);
  const random = randomSource(303 + district);
  const sky = mesh(layer, new T.PlaneGeometry(1, 1),
    unlit(0xffffff, { map: twilight(district), fog: false, toneMapped: false }), 0, 0, -2350);
  artwork(sky.material, ["backdrop-lantern", "backdrop-harbor", "backdrop-palace"][district]);
  sky.renderOrder = -1;
  const fixed = group(layer);
  for (let i = -7; i <= 7; i++) {
    if (Math.abs(i) < 2) continue;
    const height = i % 3 === 0 ? 4 : 2;
    pagoda(fixed, m, i * 248, -434 + random() * 75, -1320 + random() * 310, height, 1.13);
  }
  for (const sign of [-1, 1]) {
    pagoda(fixed, m, sign * (district === 2 ? 510 : 600), -410, -748, [3, 2, 5][district], 1.34);
    if (district === 0)
      for (let j = 0; j < 2; j++)
        pagoda(fixed, m, sign * (293 + j * 206), -420, -616 + j * 61, j + 1, 1.1);
  }
  waterfront(fixed, m, district);
  batch(fixed);
  const sail = district === 1 ? junk(layer, m) : null;
  return { layer, sail, sky, fixed };
}

function lantern(parent, m, scale, lit) {
  const hinge = group(parent);
  const lantern = group(hinge, 0, -151, 0);
  lantern.scale.setScalar(scale);
  box(hinge, m.dark, 0, -75, 0, 3, 150, 3);
  oval(lantern, m.paper, 0, 0, 0, 43, 62, 43);
  for (const y of [-53, 53]) {
    box(lantern, m.dark, 0, y, 0, 47, 14, 42);
    box(lantern, m.gold, 0, y, 0, 48, 4, 43);
  }
  for (let i = -5; i <= 5; i++) {
    const r = 43 * Math.sqrt(1 - (i * 9 / 62) ** 2);
    oval(lantern, m.rib, 0, i * 9, 0, r + 0.4, 1.15, r + 0.4);
  }
  oval(lantern, m.gold, 0, -66, 0, 7);
  for (let i = -3; i <= 3; i++) box(lantern, m.red, i * 1.6, -88, 0, 1.5, 35 + (i % 2) * 6, 2);
  batch(hinge);
  glow(lantern, m.halo, 0xff490c, 241, 0.5, 0, 0, 46);
  const light = lit ? place(lantern, new T.PointLight(0xff7821, 60000, 684), 0, 0, -42) : null;
  return (s, x, y, phase) => {
    const t = s.time;
    hinge.position.set(x, y, lit ? 119 : -95);
    const swing = s.reduced ? 0 : 0.073 * Math.sin(1.42 * t + phase) + 0.024 * s.wind +
      0.07 * (s.bell + s.flash) * Math.sin(t * 8);
    hinge.rotation.z = swing;
    if (light) light.intensity = 72000 + 4100 * Math.cos(t * 4 + phase) + s.flash * 80200;
  };
}

function counter(parent, m, sign) {
  const top = group(parent, sign * 144, -260, 56);
  top.rotation.y = -sign * 0.15;
  for (let i = 0; i < 6; i++) {
    box(top, m.wood, sign * 170, -24, i * 69 - 142, 602, 46, 68);
  }
  box(top, m.wood, sign * 170, -180, -102, 602, 286, 370);
  const jar = group(top, sign * 54, 0, -6);
  lathe(jar, m.ceramic, [[0,0],[29,0],[30,8],[35,78],[36,84],[32,86],[29,51],[0,51]]);
  for (const y of [6, 84]) ring(jar, m.gold, y === 6 ? 29 : 35, 2, 0, y, 0, true);
  for (let i = 0; i < 16; i++) {
    const t = Math.sin(i * 9.3);
    const stick = group(jar, 19 * t, 63, Math.cos(i * 36) * 17);
    stick.rotation.z = -t * 0.34;
    stick.rotation.x = 0.2 * Math.cos(i);
    box(stick, m.bamboo, 0, 53, 0, 6, 110, 6);
    box(stick, m.dark, 0, 102, 0, 6.2, 5, 6.2);
  }
  if (sign > 0) {
    const sauce = group(top, -48, 0, 60);
    lathe(sauce, m.dark, [[0,0],[22,0],[23,6],[17,56],[10,61],[10,76],[0,76]]);
    lathe(sauce, m.red, [[0,71],[17,71],[18,74],[14,82],[0,82]]);
    ring(sauce, m.gold, 18, 2, 0, 56, 0, true);
    oval(sauce, m.ivory, 0, 28, 20, 13, 18, 4);
    oval(sauce, m.red, 0, 28, 24, 8, 8, 1);
  } else {
    const basket = group(top, 48, 0, 73);
    for (let i = 0; i < 2; i++) {
      const tier = group(basket, 0, 34 * i, 0);
      lathe(tier, m.bamboo, [[0,0],[55,0],[55,34],[51,34],[50,4],[0,4]]);
      for (const y of [3,30]) ring(tier, m.wood, 55, 2, 0, y, 0, true);
    }
    for (let i = 0; i < 3; i++)
      oval(basket, m.dough, 26 * Math.cos(i * tau / 3), 65, 26 * Math.sin(i * tau / 3), 20, 15, 20);
  }
  batch(top);
  glow(top, m.halo, 0xff7e39, 343, 0.16, 0, 29, 84);
  return top;
}

function stall(parent, m, sign) {
  const frame = group(parent);
  const facade = group(frame);
  facade.rotation.y = -sign * 0.46;
  for (let j = 0; j < 4; j++) {
    const x = sign * (j * 128 + 84);
    box(facade, m.wood, x, 0, -136, 125, 1240, 64);
    for (let k = -2; k < 2; k++) {
      const y = k * 180 + 70;
      box(facade, m.shoji, x, y, -95, 96, 143, 14);
      for (let n = -2; n <= 2; n++)
        box(facade, m.wall, x + n * 20, y, -80, 6, 149, 12);
      for (let n = -1; n <= 1; n++)
        box(facade, m.wall, x, y + 36 * n, -74, 108, 5, 12);
    }
    box(facade, m.dark, x, 302, -42, 131, 37, 154);
    box(facade, m.trim, x, 286, 36, 131, 6, 7);
    box(facade, m.noren, x, 204 + (j % 2) * 5, 28, 121, 154, 9);
    box(facade, m.trim, x, 138 + (j % 2) * 5, 34, 120, 3, 3);
  }
  box(facade, m.wood, 0, 0, -27, 40, 1250, 56);
  for (let i = -3; i <= 3; i++)
    box(facade, m.gold, 0, i * 181 + 14, -26, 47, 14, 63);
  batch(facade);
  counter(frame, m, sign);
  return frame;
}

function lanternPaper() {
  const map = paintTexture(256, 256, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h);
    ["#51030a", "#c31609", "#ff6730", "#ffcf55", "#ff5d12", "#be0d06", "#520819"]
      .forEach((color, i) => g.addColorStop(i / 6, color));
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
    const random = randomSource(34);
    for (let i = 0; i < 9000; i++) {
      c.fillStyle = random() > 0.5 ? "#ffeda622" : "#84160022";
      c.fillRect(random() * w, random() * h, 1, random() * 5);
    }
  });
  return standard(0xffb777, 0.82, 0, { map, emissive: 0xffb568, emissiveMap: map, emissiveIntensity: 1.3 });
}

export function districts(scene, m) {
  const cloth = paintTexture(256, 320, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, w, 0);
    for (let i = 0; i <= 8; i++) g.addColorStop(i / 8, i % 2 ? "#a51c13" : "#5a0a0a");
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
    c.strokeStyle = "#f2b968";
    c.lineWidth = 6;
    for (let i = 0; i < 3; i++) {
      c.beginPath();
      c.arc(128, 165, 53 + i * 14, 0, tau);
      c.stroke();
    }
    c.beginPath();
    c.ellipse(128, 157, 36, 10, 0, 0, tau);
    c.arc(128, 157, 36, 0, Math.PI);
    c.fillStyle = "#ffca7d";
    c.fill();
  });
  const paper = paintTexture(128, 192, (c, w, h) => {
    const g = c.createRadialGradient(64, 141, 0, 64, 141, 144);
    g.addColorStop(0, "#ffbb54");
    g.addColorStop(0.48, "#a73513");
    g.addColorStop(1, "#3c1121");
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
  });
  Object.assign(m, {
    roof: roofGeometry(), wall: standard(0x1b0c17), tile: standard(0x0a1321, 0.78),
    trim: standard(0x9d4814, 0.37, 0.38), window: unlit(0xff9d4a), dim: unlit(0x923416),
    sail: standard(0x771109), rib: standard(0x7c1509, 0.43, 0, { emissive: 0x661100 }),
    paper: lanternPaper(), wave: unlit(0x25748b), shoji: unlit(0xffffff, { map: paper }),
    noren: standard(0xb0675d, 0.84, 0, { map: cloth }), bamboo: standard(0xc17b3b),
  });
  const views = [], frames = [], lanterns = [];
  const distant = group(scene);
  const near = group(scene);
  const tint = paintTexture(1, 256, c => {
    const g = c.createLinearGradient(0, 0, 0, 256);
    ["#0f021177", "#12091822", "#14072177", "#0d0716b8", "#0d0716ef"]
      .forEach((color, i) => g.addColorStop(i / 4, color));
    c.fillStyle = g;
    c.fillRect(0, 0, 1, 256);
  });
  mesh(scene, new T.PlaneGeometry(3600, 1150),
    unlit(0xffffff, { map: tint, transparent: true, depthWrite: false, fog: false }), 0, 0, -175);
  for (const side of [-1, 1]) {
    frames.push(stall(near, m, side));
    lanterns.push([side, lantern(near, m, 1.52, true), lantern(near, m, 0.85, false),
      lantern(near, m, 0.61, false)]);
  }
  const cord = group(distant, 0, 0, -481);
  for (let i = -31; i <= 31; i++) {
    const angle = i / 5;
    const y = 308 - 48 * Math.cos(angle);
    box(cord, m.wall, i * 42, y, 0, 45, 4, 4).rotation.z = 0.32 * Math.sin(angle);
    if (i % 2) {
      box(cord, m.dark, i * 42, y - 13, 0, 3, 27, 3);
      oval(cord, m.paper, i * 42, y - 31, 0, 14, 19, 14);
      oval(cord, m.window, i * 42, y - 51, 0, 4);
    }
  }
  batch(cord);

  const sparks = new T.InstancedMesh(new T.SphereGeometry(1, 6, 5), m.ember, 175);
  const pose = new T.Matrix4();
  sparks.frustumCulled = false;
  scene.add(sparks);
  return s => {
    const view = views[s.district] ??= districtView(distant, m, s.district);
    views.forEach(v => v.layer.visible = v === view);
    const backHeight = Math.max(s.H, s.viewWidth * 9 / 16) * 2.73;
    view.sky.scale.set(backHeight * 16 / 9, backHeight, 1);
    view.fixed.position.y = 400 - s.H * 0.5;
    view.sail?.(s.time, s.wind);
    scene.fog.color.set(palettes[s.district][4]);
    cord.position.y = s.H / 2 - 400;
    const edge = s.W / 2;
    frames.forEach((frame, i) => {
      const [side, main, small, inner] = lanterns[i];
      frame.position.x = side * (edge + 34);
      main(s, side * (edge + 99), 273, side);
      small(s, side * (edge + 234), 341, side * 2);
      inner(s, side * (edge - 44), s.H / 2 - 140, side * 3);
    });
    for (let i = 0; i < sparks.count; i++) {
      const x = ((i * 613.7) % 2200) - 1100 + 19 * Math.sin(s.time + i);
      const y = (i * 193.6 + s.time * (17 + i % 19)) % 1100 - 550;
      const r = (1.8 + Math.sin(i * 13 + s.time * 2)) * (i % 3 ? 0.6 : 1);
      pose.makeScale(r, r, r).setPosition(x, y, -80 - i * 37 % 560);
      sparks.setMatrixAt(i, pose);
    }
    sparks.instanceMatrix.needsUpdate = true;
  };
}
