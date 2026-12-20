import * as T from "./three/three.webgpu.min.js";
import { batch, box, glow, group, lathe, mesh, oval, place, randomSource, ring, standard, tau, unlit } from "./studio.js";

function dumpling(parent, m) {
  const body = group(parent);
  const skin = new T.SphereGeometry(1, 96, 44);
  const p = skin.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const fold = Math.cos(13 * Math.atan2(x, z) + 3 * y);
    const crease = (1 - fold) ** 2 * 0.25 * Math.max(0, y + 0.15);
    const r = 1.09 - 0.28 * Math.max(0, y) - 0.31 * crease;
    p.setXYZ(i, x * r, 0.91 * y + Math.max(0, y) ** 8 * 0.25 - crease * 0.1, z * r);
  }
  skin.computeVertexNormals();
  mesh(body, skin, m.dough);
  const blush = standard(0xff7953);
  for (const sign of [-1, 1]) {
    oval(body, m.dark, sign * 0.36, 0.02, 1.01, 0.096, 0.15, 0.075);
    oval(body, m.ivory, sign * 0.36 - 0.02, 0.07, 1.08, 0.035);
    oval(body, blush, sign * 0.55, -0.16, 0.92, 0.13, 0.076, 0.046).rotation.y = sign * 0.6;
  }
  mesh(body, new T.TorusGeometry(0.15, 0.036, 8, 20, Math.PI), m.dark, 0, -0.1, 1.06)
    .rotation.z = Math.PI;
  const halo = glow(body, m.halo, 0xffb444, 4.6, 0.54, 0, 0, -1);
  return (bun, time, waiting, reduced) => {
    body.visible = !!bun;
    if (!bun) return;
    const squash = reduced ? 0 : bun.squish * 0.25 - Math.min(0.16, Math.abs(bun.vy) / 6000);
    const r = bun.r;
    body.scale.set(r * (1 + squash / 2), r * (1 - squash), r);
    body.position.set(bun.x, -bun.y + (waiting ? 4 * Math.sin(3 * time) : 0), 0);
    body.rotation.set(0.13, Math.sin(2 * time) * 0.11, reduced ? 0 : -bun.angle);
    halo.material.opacity = bun.span >= 0 ? 0.25 : 0.56;
  };
}

// Sample a rising density field in back-to-front slices, so the broth and
// toppings occlude steam behind them without a full-screen volume pass.
function steamVolume() {
  const { positionLocal, texture3D, vec3, smoothstep, uniform, sin } = T.TSL;
  const random = randomSource(714);
  const size = 16;
  const noise = new T.Data3DTexture(Uint8Array.from({ length: size ** 3 }, () => random() * 255), size, size, size);
  noise.format = T.RedFormat;
  noise.wrapS = noise.wrapT = noise.wrapR = T.RepeatWrapping;
  noise.minFilter = noise.magFilter = T.LinearFilter;
  noise.needsUpdate = true;
  const vertices = [];
  for (let z = -36; z <= 36; z += 8)
    vertices.push(-82, 0, z, 82, 0, z, 82, 96, z, -82, 0, z, 82, 96, z, -82, 96, z);
  const geometry = new T.BufferGeometry();
  geometry.setAttribute("position", new T.Float32BufferAttribute(vertices, 3));
  const time = uniform(0);
  const { x, y, z } = positionLocal;
  const drift = sin(y.mul(0.085).sub(time.mul(2)).add(z.mul(0.05))).mul(9);
  const p = vec3(x.add(drift), y.sub(time.mul(41)), z).mul(0.003);
  const density = texture3D(noise, p).r.mul(0.72).add(texture3D(noise, p.mul(2.8)).r.mul(0.28));
  const rim = vec3(x.div(80), y.div(96), z.div(42)).length();
  const fade = smoothstep(0, 18, y).mul(smoothstep(0.25, 1, rim).oneMinus());
  const material = new T.MeshBasicNodeMaterial({ color: 0xffedd9, transparent: true, depthWrite: false });
  material.opacityNode = smoothstep(0.31, 0.81, density).mul(fade).mul(0.17);
  return { geometry, material, time };
}

function bowl(parent, m, vapor) {
  const body = group(parent);
  lathe(body, m.ceramic, [[0,-47],[31,-47],[32,-42],[46,-38],[56,-34],[65,-29],
    [72,-23],[77,-16],[81,-8],[83,-2],[82,1],[78,1],[76,-6],[72,-14],[63,-22],[50,-31],[0,-32]]);
  ring(body, m.gold, 81, 2.7, 0, 0, 0, true);
  ring(body, m.gold, 32, 2.3, 0, -46, 0, true);
  const broth = group(body);
  oval(broth, m.broth, 0, -6, 0, 78, 5, 78);
  for (let i = 0; i < 4; i++) {
    const noodle = ring(broth, m.noodle, 17 + 2 * i, 1.9, 18, -1.4, -8, true);
    noodle.scale.y = 0.74;
  }
  for (let i = 0; i < 14; i++) {
    const x = 54 * Math.sin(i * 38), z = 34 * Math.cos(i * 5);
    ring(broth, m.green, 4, 1.9, x, -0.5, z, true).rotation.y = Math.sin(i);
  }
  const egg = oval(broth, m.ivory, -27, 1, -21, 24, 8, 16);
  egg.rotation.x = 0.45;
  oval(broth, m.noodle, -27, 8, -17, 12, 6, 10);
  const lid = group(body);
  oval(lid, m.dark, 0, 1, 0, 85, 25, 85);
  ring(lid, m.gold, 83, 4, 0, 2, 0, true);
  oval(lid, m.gold, 0, 30, 0, 14, 9, 14);
  const steam = place(body, new T.Mesh(vapor.geometry, vapor.material));
  return (b, radius, open, time, reduced) => {
    body.scale.set(radius / 83, 1, Math.min(1, radius / 83));
    body.position.set(b.x, -b.y + (reduced ? 0 : 12 * Math.sin(Math.PI * b.pop)), 0);
    body.rotation.x = 0.41;
    lid.visible = !open;
    broth.visible = open;
    broth.rotation.y = Math.sin(time * 0.7) * 0.21;
    steam.visible = open;
  };
}

function strand(parent, m) {
  const sections = 48, sides = 10;
  const mat = m.noodle.clone();
  const tube = mesh(parent, new T.PlaneGeometry(1, 1, sides, sections), mat);
  tube.frustumCulled = false;
  const { position, normal } = tube.geometry.attributes;
  const path = new T.CatmullRomCurve3();
  const center = new T.Vector3(), tangent = new T.Vector3();
  return (span, spring) => {
    tube.visible = !!span;
    if (!span) return;
    const [a, b] = span;
    path.points = spring.y.map((sag, i) => {
      const t = i / (spring.y.length - 1);
      return new T.Vector3(a.x + (b.x - a.x) * t, -a.y - (b.y - a.y) * t - sag, 0);
    });
    mat.color.set(spring.stress > 0.66 ? 0xff2812 : 0xffcf42);
    for (let i = 0; i <= sections; i++) {
      path.getPoint(i / sections, center);
      path.getTangent(i / sections, tangent);
      for (let j = 0; j <= sides; j++) {
        const angle = j * tau / sides, k = i * (sides + 1) + j;
        const x = -tangent.y * Math.cos(angle), y = tangent.x * Math.cos(angle), z = -Math.sin(angle);
        normal.setXYZ(k, x, y, z);
        position.setXYZ(k, center.x + 7 * x, center.y + 7 * y, 7 * z);
      }
    }
    normal.needsUpdate = position.needsUpdate = true;
  };
}

function chopstick(parent, m, sign) {
  const stick = group(parent);
  mesh(stick, new T.CylinderGeometry(4, 7, 130, 16), m.wood, 0, -65, 0);
  mesh(stick, new T.CylinderGeometry(7, 7, 47, 16), m.red, 0, -107, 0);
  for (const y of [-85, -92, -128]) ring(stick, m.gold, 6.5, 1.5, 0, y, 0, true);
  oval(stick, m.gold, 0, 0, 0, 10);
  stick.rotation.z = sign * 0.15;
  return stick;
}

function bellModel(parent, m) {
  const root = group(parent);
  lathe(root, m.gold, [[33,-20],[35,-15],[29,-9],[26,2],[25,12],[21,22],[13,30],[0,33]]);
  oval(root, m.gold, 0, -23, 0, 11);
  ring(root, m.ivory, 34, 2, 0, -17, 0, true);
  ring(root, m.gold, 9, 3, 0, 38, 0);
  const chili = new T.CatmullRomCurve3([[-13,-6,27],[-1,-4,29],[7,3,27],[9,8,25]]
    .map(p => new T.Vector3(...p)));
  mesh(root, new T.TubeGeometry(chili, 16, 5, 8), m.red);
  oval(root, m.green, 11, 10, 25, 6, 3, 4);
  return root;
}

export function kitchen(root, m) {
  const vapor = steamVolume();
  const bowls = [bowl(root, m, vapor), bowl(root, m, vapor)];
  const buns = Array.from({ length: 4 }, () => dumpling(root, m));
  const strands = [strand(root, m), strand(root, m)];
  const sticks = [chopstick(root, m, -1), chopstick(root, m, 1)];
  const bell = bellModel(root, m);
  const peg = group(root);
  oval(peg, m.gold, 0, 0, 0, 22, 22, 15);
  ring(peg, m.ember, 20, 2, 0, 0, 6);
  const aura = glow(peg, m.halo, 0xff8811, 105, 0.6, 0, 0, -15);
  const coin = group(root);
  oval(coin, m.gold, 0, 0, 0, 18, 18, 5);
  ring(coin, m.ember, 16, 1.7, 0, 0, 3);
  box(coin, m.dark, 0, 0, 5, 10, 10, 2);
  glow(coin, m.halo, 0xffbe20, 85, 0.53, 0, 0, -5);
  const pool = mesh(root, new T.PlaneGeometry(1, 100, 110, 8), m.broth);
  const scallions = Array.from({ length: 14 }, () => {
    const onion = ring(root, m.green, 7, 2, 0, 0, 4);
    onion.scale.y = 0.5;
    return onion;
  });
  const base = pool.geometry.attributes.position;
  const rail = group(root);
  for (const x of [-1, 1]) {
    box(rail, m.wood, x * 0.5, -530, -13, 0.019, 1080, 27);
    box(rail, m.gold, x * 0.491, -530, 0, 0.003, 1080, 4);
  }
  const gate = group(root);
  ring(gate, m.gold, 67, 7, 0, 0, 0);
  ring(gate, unlit(0xffdbae), 61, 2, 0, 0, 0);
  for (let i = 0; i < 24; i++)
    oval(gate, m.ember, 68 * Math.sin(tau * i / 24), 68 * Math.cos(tau * i / 24), 7, 2);
  batch(gate);

  return s => {
    const t = s.time;
    vapor.time.value = t;
    m.broth.normalMap.offset.set(t * 0.017, t * 0.04);
    bowls.forEach((update, i) => update(s.bowls[i], s.W * 0.112 + 14, s.open[i], t, s.reduced));
    buns.forEach((update, i) => update(s.buns[i], t, s.waiting, s.reduced));
    const demo = s.waiting ? [{ x: 45, y: s.peg.y + 86 }, { x: s.W - 45, y: s.peg.y + 86 }] : null;
    if (demo) {
      const pulse = Math.sin(t * 2) * 4;
      strands[0](demo, { y: [0, 2, 4 + pulse, 2, 0], stress: 0 });
      strands[1](null);
    } else {
      strands.forEach((update, i) => update(s.spans[i], s.rope?.springs[i]));
    }
    sticks.forEach((stick, i) => {
      stick.visible = !!s.rope || s.waiting;
      if (stick.visible) {
        const end = demo ? demo[i] : i ? s.rope.z : s.rope.a;
        stick.position.set(end.x, -end.y, 0);
      }
    });
    bell.position.set(s.peg.x, -268, 0);
    bell.rotation.z = s.reduced ? 0 : Math.sin(35 * s.bell) * s.bell * 0.42;
    peg.position.set(s.peg.x, -s.peg.y, 0);
    aura.material.opacity = s.rope?.hook ? 1 : 0.5;
    coin.visible = s.coin;
    coin.position.set(s.coinX, -382, 0);
    coin.rotation.y = Math.sin(t * 3) * 0.94;
    gate.visible = s.district === 2;
    gate.position.set(s.gate.x, -s.gate.y, -14);
    rail.position.x = s.W / 2;
    rail.scale.x = s.W - 12;
    pool.position.set(s.W / 2, -s.floor - 50, 0);
    pool.scale.x = s.W;
    for (let i = 0; i <= 110; i++) {
      const x = i * s.W / 110;
      const age = s.ripple && !s.reduced ? s.clock - s.ripple.time : 3;
      const d = Math.abs(x - (s.ripple?.x ?? 0)) - age * 370;
      const wave = 4 * Math.sin(x / 32 + t * 4) + 24 * Math.exp(-age * 3 - d * d / 2300);
      base.setY(i, 50 + wave);
      if (i % 8 === 3) {
        const onion = scallions[Math.floor(i / 8)];
        onion.position.set(x + 7 * Math.cos(t + i), -s.floor - 11 + wave, 4);
        onion.rotation.z = Math.sin(t + i) * 0.3;
      }
    }
    base.needsUpdate = true;
    pool.geometry.computeVertexNormals();
  };
}
