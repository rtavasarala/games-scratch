import { group, tau, focal } from "./workshop.js";

export function vault(scene, k, safe, accent) {
  const { box, disc, steel, graphite, iron, brass, rim, lamp, ring, glow, batch } = k;
  const base = group(scene, safe.x, -safe.y, -15);
  base.scale.x = safe.w / 184;
  // Rail-mounted lockbox with a backplate and hydraulic cable feed.
  const rack = group(base, 0, 0, -135);
  box(rack, graphite, -91, 0, 0, 370, 162, 112, 12);
  for (const y of [-68, -45, 45, 68]) {
    box(rack, steel, -122, y, 61, 255, 12, 25, 5);
    for (let x = -211; x < -76; x += 29) box(rack, iron, x, y, 70, 10, 16, 28, 3);
  }
  for (const y of [-19, 0, 19]) {
    box(rack, brass, -137, y, 58, 144, 11, 12, 5);
    box(rack, graphite, -110, y, 58, 31, 16, 16, 3);
  }
  batch(rack);
  box(base, iron, 0, 0, -100, 184, 164, 192, 10);
  box(base, steel, 0, 0, -10, 181, 161, 18, 8);
  box(base, graphite, 0, 0, 0, 174, 155, 8, 5);
  for (const s of [-1, 1]) {
    for (const y of [-65, 65]) {
      disc(base, rim, 77 * s, y, 6, 5, 3, 6);
      disc(base, iron, 77 * s, y, 8, 2, 1, 6);
    }
    for (let i = -1; i <= 1; i++) {
      box(base, steel, s * 85, i * 43, 4, 21, 29, 15, 5);
      box(base, iron, s * 85, i * 43, 13, 16, 4, 4, 1);
      box(base, lamp, s * 85, i * 43, 16, 11, 2, 2);
    }
  }
  for (const [r, z, m] of [
    [78, 5, iron],
    [75, 8, steel],
    [68, 11, graphite],
    [64, 13, rim],
    [59, 15, iron],
    [55, 17, steel],
    [44, 20, graphite],
  ])
    disc(base, m, 0, 0, z, r, 4, 80);
  ring(base, rim, 0, 0, 20, 54, 2);
  ring(base, lamp, 0, 0, 20, 58, 1);
  for (let i = 0; i < 20; i++) {
    const a = (tau * i) / 20;
    disc(base, graphite, 71 * Math.cos(a), 71 * Math.sin(a), 11, 3, 4, 6).rotation.z = a;
  }
  const dial = group(base, 0, 0, 22);
  for (let i = 0; i < 60; i++) {
    const a = (tau * i) / 60;
    box(dial, iron, 49 * Math.sin(a), 49 * Math.cos(a), 0, 1.4, i % 5 ? 4 : 8, 1).rotation.z = -a;
  }
  const wheel = group(base, 0, 0, 25);
  for (let i = 0; i < 6; i++) {
    const a = (tau * i) / 6;
    const x = Math.sin(a),
      y = Math.cos(a);
    box(wheel, steel, x * 23, y * 23, 6, 7, 43, 8, 2).rotation.z = -a;
    disc(wheel, brass, x * 38, y * 38, 13, 5, 13);
    disc(wheel, rim, x * 38, y * 38, 20, 4, 3);
  }
  ring(wheel, brass, 0, 0, 11, 38, 3);
  disc(wheel, graphite, 0, 0, 10, 17, 14);
  disc(wheel, rim, 0, 0, 19, 14, 6);
  disc(wheel, iron, 0, 0, 23, 9, 3, 8);
  disc(wheel, lamp, 0, 0, 25, 5, 2);
  glow(base, accent, 0, 0, 53, 85, 85, 0.4);
  for (const part of [base, dial, wheel]) batch(part);
  return (t, open) => {
    dial.rotation.z = t * 0.23;
    wheel.rotation.z = -t * 0.35 + open * 1.6;
  };
}

export function truck(scene, k, van, floorY) {
  const { box, disc, ring, graphite, steel, rim, rubber, iron, glass, white, red, enamel, glow, batch, shadow } =
    k;
  const body = enamel(0xffab2e);
  const frame = group(scene, van.x, -floorY, -16);
  frame.scale.x = van.w / 232;
  frame.rotation.y = -0.25;
  shadow(frame, 0, 3, 13, 425, 240);
  shadow(frame, 0, 3, 34, 351, 134);
  const cab = group(frame, 0, 0, 0);
  box(cab, rubber, -2, 24, 0, 221, 16, 72, 5);
  box(cab, body, -14, 64, 0, 191, 88, 74, 12);
  box(cab, body, 78, 49, 0, 69, 52, 73, 10);
  box(cab, body, 61, 78, 0, 55, 46, 69, 9).rotation.z = 0.39;
  box(cab, iron, 57, 81, 35, 48, 40, 6, 6);
  box(cab, glass, 56, 82, 39, 40, 32, 5, 4);
  box(cab, glass, 78, 82, 1, 11, 40, 60, 4).rotation.z = 0.38;
  box(cab, rim, 57, 68, 42, 40, 2, 1);
  box(cab, graphite, 83, 72, 43, 12, 15, 8, 3);
  box(cab, graphite, 40, 57, 39, 12, 3, 3, 1);
  box(cab, iron, 113, 47, 0, 4, 32, 58, 2);
  for (let y = 0; y < 5; y++) box(cab, rim, 115, 35 + y * 6, 0, 2, 2, 48);
  for (const s of [-1, 1]) {
    box(cab, white, 114, 50, s * 29, 6, 9, 8, 2);
    box(cab, steel, 100, 70, s * 20, 15, 2, 3, 1);
  }
  for (let i = 0; i < 3; i++) box(cab, iron, 13 + i * 6, 46, 39, 3, 26, 2).rotation.z = -0.42;
  box(cab, rim, 62, 64, 39, 64, 1, 2);
  box(cab, iron, 61, 30, 39, 56, 2, 2);
  // Hard strip reflections in the side glass.
  for (const [x, w] of [
    [47, 3],
    [55, 8],
  ])
    box(cab, k.steel, x, 82, 42, w, 29, 1).rotation.z = -0.39;
  box(cab, steel, 23, 62, 38, 1, 75, 2);
  box(cab, body, -16, 107, 0, 169, 7, 65, 3);
  // Cutaway side panel: secured coins sit in front of the recessed cargo bay.
  box(cab, graphite, -43, 64, 38, 122, 78, 6, 5);
  box(cab, rubber, -43, 64, 42, 114, 70, 5, 4);
  for (let i = 0; i < 9; i++) box(cab, iron, -43, 35 + i * 7, 45, 111, 1.4, 2);
  box(cab, steel, -43, 30, 45, 114, 3, 4);
  box(cab, white, -38, 104, 38, 122, 2, 3);
  box(cab, steel, 5, 25, 40, 218, 6, 6, 2);
  for (const s of [-1, 1]) {
    box(cab, graphite, s * 106, 25, 0, 22, 12, 84, 4);
    box(cab, s > 0 ? white : red, s * 105, 46, 35, 11, 12, 6, 2);
    glow(cab, s > 0 ? 0xffe0aa : 0xff1a15, s * 105, 46, 42, 56);
  }
  box(cab, rubber, 50, 106, 0, 26, 7, 36, 2);
  box(cab, red, 50, 111, 0, 20, 6, 28, 2);
  const beacon = glow(cab, 0xff210f, 50, 110, 30, 74, 54);
  const wheels = [];
  for (const x of [-69, 74]) {
    disc(cab, rubber, x, 21, 42, 24, 6);
    shadow(frame, x, 3, 50, 83, 74);
    const hub = group(frame, x, 19, 51);
    disc(hub, rubber, 0, 0, 0, 19, 19);
    ring(hub, iron, 0, 0, 10, 15, 2.2);
    disc(hub, steel, 0, 0, 11, 12, 3);
    disc(hub, graphite, 0, 0, 13, 9, 2);
    disc(hub, rim, 0, 0, 15, 4, 4, 6);
    for (let i = 0; i < 8; i++) {
      const a = (i * tau) / 8;
      disc(hub, rim, 7 * Math.cos(a), 7 * Math.sin(a), 15, 1.4, 2, 6);
      box(hub, iron, 18 * Math.sin(a), 18 * Math.cos(a), 6, 3, 3, 8).rotation.z = -a;
    }
    batch(hub);
    wheels.push(hub);
  }
  batch(cab);
  return (t, paint, reduced) => {
    body.color.set(paint.body);
    frame.position.x = van.x;
    cab.position.y = reduced ? 0 : -van.heave;
    cab.rotation.z = reduced ? 0 : -van.pitch;
    beacon.material.opacity = 0.3 + 0.25 * Math.sin(t * 6);
    for (const wheel of wheels) wheel.rotation.z = -van.travel / 19;
  };
}

export function sentry(scene, k, drone) {
  const { box, disc, ball, ring, steel, graphite, iron, rim, glass, red, glow, batch, enamel } = k;
  const frame = group(scene);
  const armor = enamel(0xe5e8e8);
  ball(frame, graphite, 0, 0, 0, 32, 21, 21);
  ball(frame, armor, 0, 5, 0, 32, 17, 22);
  box(frame, iron, 0, 1, 17, 47, 14, 15, 6);
  const gimbal = group(frame, 0, -4, 21);
  disc(gimbal, steel, 0, 0, 1, 14, 9);
  ring(gimbal, iron, 0, 0, 6, 11, 2);
  ball(gimbal, glass, 0, 0, 6, 10, 10, 6);
  disc(gimbal, red, 0, 0, 13, 5, 1);
  const eye = glow(gimbal, 0xff1521, 0, 0, 16, 54);
  const rotors = [];
  for (const s of [-1, 1]) {
    box(frame, graphite, s * 31, 6, 0, 25, 6, 7, 2).rotation.z = s * 0.42;
    disc(frame, rim, s * 26, 3, 9, 5, 4, 8);
    const motor = group(frame, s * 43, 13, 0);
    ball(motor, armor, 0, 0, 0, 9, 7, 9);
    const guard = ring(motor, graphite, 0, 4, 0, 18, 2);
    guard.rotation.x = Math.PI / 2;
    const fan = group(motor, 0, 5, 0);
    for (let i = 0; i < 3; i++) box(fan, steel, 0, 0, 0, 32, 1, 3).rotation.y = (i * tau) / 3;
    batch(fan);
    rotors.push({ fan, motor, s });
  }
  return (t, jammed) => {
    frame.position.set(drone.x, -drone.y, 4);
    frame.rotation.z = Math.max(-0.36, Math.min(0.36, -drone.vx / 840));
    gimbal.rotation.y = 0.48 * Math.sin(t * 1.5);
    eye.material.color.set(jammed ? 0x997aff : 0xff3526);
    for (const { fan, motor, s } of rotors) {
      motor.rotation.x = 0.15 + 0.14 * Math.sin(3 * t + s);
      fan.rotation.y = s * t * 32;
    }
  };
}

export function payload(scene, k, a, bullion, { job, F, H }) {
  const { box, disc, ring, brass, gold, edge, batch, decal, shadow, glow } = k;
  const model = group(scene);
  const occlusion = shadow(scene, a.x, -F + 2, 0, 75, 64);
  if (bullion) {
    box(model, gold, 0, 0, 0, 49, 29, 22, 4);
    box(model, edge, 0, 1, 10, 43, 22, 4, 2);
    box(model, gold, 0, 1, 12, 40, 19, 2, 1);
    decal(model, "999.9", 0, 0, 13.5, 28, 9, "#773a0c", job.reverse);
  } else {
    disc(model, gold, 0, 0, 0, 15, 6);
    for (const s of [-1, 1]) {
      ring(model, edge, 0, 0, s * 3, 13.2, 1.6);
      disc(model, brass, 0, 0, s * 3, 10, 1.2);
      box(model, edge, 0, 0, s * 4, 10, 10, 2, 1).rotation.z = 0.785;
      box(model, gold, 0, 0, s * 5, 5, 5, 2).rotation.z = 0.785;
    }
    for (let i = 0; i < 24; i++) {
      const t = (tau * i) / 24;
      box(model, edge, 15 * Math.sin(t), 15 * Math.cos(t), 0, 1, 1, 5).rotation.z = -t;
    }
    batch(model);
  }
  const halo = glow(scene, 0xffa200, a.x, -a.y, 0, bullion ? 108 : 70);
  return (t) => {
    const z = a.inside ? 78 : 6;
    const projection = 1 - z / focal;
    model.position.set(a.x, -a.y, z);
    if (a.inside) {
      model.position.y += (a.y - H * 0.33) * (1 - projection);
      model.position.x -= 10;
    }
    model.rotation.z = -a.angle;
    model.rotation.y = bullion ? 0 : 0.48 * Math.sin(t * 2 + a.y * 0.018);
    occlusion.position.x = a.x;
    occlusion.material.opacity = a.inside ? 0 : Math.max(0.05, 1 - (F - a.y) / 220);
    halo.position.copy(model.position);
    halo.position.z -= 5;
    halo.material.opacity = a.inside ? 0.1 : 0.35;
  };
}
