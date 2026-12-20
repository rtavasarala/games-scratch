import * as T from "./three/three.webgpu.min.js";
import { artwork, batch, box, glow, group, mesh, oval, paintTexture, place, randomSource, standard, tau, unlit } from "./studio.js";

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

function pagoda(parent, m, x, y, z, levels, scale) {
  const tower = group(parent, x, y, z);
  tower.rotation.y = x > 0 ? -0.28 : 0.28;
  tower.scale.setScalar(scale);
  for (let i = 0; i < levels; i++) {
    const story = group(tower, 0, 75 * i, 0);
    const width = 166 - i * 16;
    box(story, m.wall, 0, 19, 0, width, 105, width);
    for (const side of [0, 1, -1]) {
      const facade = group(story);
      facade.rotation.y = side * Math.PI / 2;
      for (let j = -4; j <= 4; j++) {
        const x = j * width * 0.103;
        box(facade, (j + i) % 3 ? m.window : m.dim, x, 30, width / 2 + 1, width * 0.082, 35, 2);
        box(facade, m.wall, x, 30, width / 2 + 4, 1.5, 36, 3);
      }
      for (const y of [6, 26, 52])
        box(facade, m.wall, 0, y, width / 2 + 3, width, 4, 5);
      // Swept roof tiles, with a second line of gold along the curled edge.
      for (let j = -9; j <= 9; j++) {
        const bend = Math.abs(j / 9) ** 3;
        const x = j * width * 0.077, y = 66 + 15 * bend;
        box(facade, m.tile, x, y, width * 0.39, width * 0.089, 15, width * 0.66).rotation.x = 0.28;
        box(facade, m.trim, x, y - width * 0.09, width * 0.714, width * 0.085, 3, 4);
      }
    }
  }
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
    const water = standard(0x116076, 0.21, 0.36);
    box(parent, water, 0, -313, -870, 4200, 40, 1500);
    for (let i = 0; i < 340; i++) {
      box(parent, i % 5 ? m.dim : m.window, (random() - 0.5) * 3000, -290,
        -180 - random() * 940, 5 + 59 * random(), 2, 9);
    }
    return;
  }
  for (let i = -30; i <= 30; i++) {
    const x = i * 39;
    const y = -326 + 144 * Math.cos(i / 9);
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
    const height = Math.abs(i) < 2 ? 1 : (i % 3 === 0 ? 4 : 2);
    pagoda(fixed, m, i * 248, -311 + random() * 132, -1320 + random() * 310, height, 1.32);
  }
  for (const sign of [-1, 1]) {
    pagoda(fixed, m, sign * (district === 2 ? 366 : 542), -362, -748, [3, 2, 5][district], 1.63);
    if (district === 0)
      for (let j = 0; j < 3; j++)
        pagoda(fixed, m, sign * (153 + j * 206), -400, -616 + j * 61, j + 1, 1.1);
  }
  waterfront(fixed, m, district);
  batch(fixed);
  const sail = district === 1 ? junk(layer, m) : null;
  return { layer, sail, sky };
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
  glow(lantern, m.halo, 0xff6211, 293, 0.73, 0, 0, 46);
  const light = lit ? place(lantern, new T.PointLight(0xff7821, 117000, 672), 0, 0, 67) : null;
  return (s, x, y, phase) => {
    const t = s.time;
    hinge.position.set(x, y, -72);
    const swing = s.reduced ? 0 : 0.073 * Math.sin(1.42 * t + phase) + 0.024 * s.wind +
      0.07 * (s.bell + s.flash) * Math.sin(t * 8);
    hinge.rotation.z = swing;
    if (light) light.intensity = 114000 + 5000 * Math.cos(t * 4 + phase) + s.flash * 85000;
  };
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
      box(facade, m.dim, x, y, -95, 96, 143, 14);
      for (let n = -2; n <= 2; n++)
        box(facade, m.wall, x + n * 20, y, -80, 6, 149, 12);
      for (let n = -1; n <= 1; n++)
        box(facade, m.wall, x, y + 36 * n, -74, 108, 5, 12);
    }
    box(facade, m.dark, x, 302, -42, 131, 37, 154);
    box(facade, m.trim, x, 286, 36, 131, 6, 7);
    box(facade, m.sail, x, 204 + (j % 2) * 5, 28, 121, 154, 9);
    box(facade, m.trim, x, 138 + (j % 2) * 5, 34, 120, 3, 3);
  }
  box(facade, m.wood, 0, 0, -27, 40, 1250, 56);
  for (let i = -3; i <= 3; i++)
    box(facade, m.gold, 0, i * 181 + 14, -26, 47, 14, 63);
  for (let i = 0; i < 8; i++) {
    const y = -235 - i * 23;
    box(facade, m.wood, sign * 273, y, 18 + i * 27, 584, 21, 29);
    box(facade, m.trim, sign * 273, y, 35 + i * 27, 584, 2, 3);
  }
  batch(facade);
  return frame;
}

export function districts(scene, m) {
  Object.assign(m, {
    wall: standard(0x311c2a), tile: standard(0x192337, 0.38, 0.12),
    trim: standard(0xd48634, 0.37, 0.38), window: unlit(0xffb956), dim: unlit(0xaa4321),
    sail: standard(0xba211b), rib: standard(0x902109, 0.43, 0, { emissive: 0x661100 }),
    paper: standard(0xff4321, 0.61, 0, { emissive: 0xe92c06 }),
  });
  const views = [], frames = [], lanterns = [];
  const distant = group(scene);
  const near = group(scene);
  for (const side of [-1, 1]) {
    frames.push(stall(near, m, side));
    lanterns.push([side, lantern(near, m, 1.21, true), lantern(near, m, 0.69, false),
      lantern(near, m, 0.65, false)]);
  }
  const cord = group(distant, 0, 0, -481);
  for (let i = -31; i <= 31; i++) {
    const angle = i / 5;
    const y = 261 - 66 * Math.cos(angle);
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
    view.sail?.(s.time, s.wind);
    scene.fog.color.set(palettes[s.district][4]);
    cord.position.y = s.H / 2 - 400;
    const edge = s.W / 2;
    frames.forEach((frame, i) => {
      const [side, main, small, inner] = lanterns[i];
      frame.position.x = side * (edge + 34);
      main(s, side * (edge + 124), s.H / 2 - 56, side);
      small(s, side * (edge + 262), s.H / 2 - 118, side * 2);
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
