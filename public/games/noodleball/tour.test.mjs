import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";

const source = name => readFileSync(new URL(name, import.meta.url), "utf8");
const logic = source("tour.js");
const game = source("index.html").split("<script>")[1].split("</script>")[0];

function simulate(width, height, commands, reducedMotion = true) {
  const element = {
    style: { setProperty() {} }, getContext() { return { setTransform() {} }; }, showModal() {}, setAttribute() {},
    clientWidth: width, clientHeight: height,
  };
  return runInNewContext(logic + "\n" + game + "\n" + commands, {
    window: {}, document: { body: element, querySelector: () => element, getElementById: () => element },
    devicePixelRatio: 1, matchMedia: () => ({ matches: reducedMotion }),
    getComputedStyle: () => new Proxy({}, { get: () => "0px" }),
    requestAnimationFrame() {}, performance, assert,
  });
}

test("campaign unlocks and stars survive replay, but not a failed or interrupted order", () => {
  let save;
  runInNewContext(logic + `
    const book = readBook();
    for (const t of tour) {
      assert.equal(unlocked(book), t.index);
      assert.equal(stamp(book, t, t.quota - 1, 0, t.goal), 0);
      assert.equal(stamp(book, t, 0, 3, 0), 0);
      assert.equal(unlocked(book), t.index);
      assert.equal(stamp(book, t, t.quota, 1, t.goal - 1), 1);
      assert.equal(stamp(book, t, t.quota, 0, t.goal - 1), 2);
      assert.equal(stamp(book, t, t.quota, 1, t.goal), 2);
      assert.equal(stamp(book, t, t.quota, 0, t.goal), 3);
      stamp(book, t, t.quota, 1, 1);
      assert.equal(record(readBook(), t).stars, 3);
      assert.equal(record(readBook(), t).score, t.goal);
    }
  `, { assert, localStorage: { getItem: () => save, setItem: (_, value) => save = value } });
});

test("daily resets at UTC midnight, never unlocks tour; unavailable storage keeps session records", () => {
  runInNewContext(logic + `
    const a = dailyOrder(new Date("2026-12-19T23:59:59Z"));
    const b = dailyOrder(new Date("2026-12-20T00:00:00Z"));
    const book = readBook();
    stamp(book, a, a.quota, 0, a.goal);
    assert.equal(record(book, a).stars, 3);
    assert.equal(record(book, b).stars, 0);
    assert.equal(unlocked(book), 0);
  `, { assert });
});

for (const [w, h] of [[1280, 665], [390, 789], [844, 335]]) {
  test(w + "px: straight keyboard sling completes first stop; focus and retry reset", () => {
    simulate(w, h, `
      for (let i = 0; i < 3; i++) {
        begin(26, peg.y + 85);
        move(W - 26, peg.y + 85);
        for (let j = 0; buns[0].span < 0 && j < 150; j++) step(tick);
        assert.equal(buns[0].span, 0);
        if (!i) { focusTime(); assert.equal(energy, 0); }
        for (let j = 0; j < 92; j++) step(tick);
        release();
        for (let j = 0; j < 140 && served === i; j++) step(tick);
        assert.equal(served, i + 1);
      }
      assert.equal(energy, 3);
      assert.equal(stars, 3);
      assert.equal(destination(), tour[1]);
      reset();
      assert.equal(streak, 0);
      assert.equal(score, 0);
      begin(0, 0);
      for (let j = 0; j < 700; j++) step(tick);
      assert.equal(tears, 3);
      assert.equal(destination(), tour[0]);
    `);
  });

  test(w + "px: all stages spawn, move and reject closed targets", () => {
    simulate(w, h, `
      for (const t of [...tour, dailyOrder()]) {
        reset(t);
        assert.equal(buns.length, t.pairs ? 2 : 1);
        for (const time of [0, 1.5, 2.5, 3.4]) {
          runTime = time;
          updateKitchen();
          bowls.forEach((b, i) => {
            assert.ok(b.x > 0 && b.x < W);
            assert.equal(!!target(b), !t.lids || Math.floor(time / t.lids) % 2 === i);
          });
        }
      }
    `);
  });
}

test("misses cannot stamp a slip; chili spawns a bun, only a bowl stamps", () => {
  simulate(390, 789, `
    waiting = false;
    buns[0].y = floor;
    step(tick);
    assert.equal(tears, 1);
    assert.equal(served, 0);
    assert.equal(stampedAt, -1);
    Object.assign(buns[0], { readyAt: 0, x: peg.x, y: 315, vy: -450 });
    step(tick);
    assert.equal(buns.length, 2);
    assert.equal(served, 0);
    Object.assign(buns[0], { x: bowls[0].x, y: 211, vy: -450 });
    step(tick);
    assert.equal(served, 1);
    assert.equal(stampedAt, clock);
    tear();
    assert.equal(served, 1);
    assert.equal(tears, 2);
  `);
});

test("district boosts change flight once per release and the harbor gust reverses", () => {
  simulate(390, 789, `
    const bank = { x: 41, y: 350, r: 28, mass: 1, vx: -500, vy: -480 };
    flight(bank);
    assert.ok(bank.lit && bank.vy < -480);
    reset(tour[4]);
    assert.ok(wind(1) > 0 && wind(2) < 0);
    reset(tour[8]);
    const b = { ...moonGate(), r: 28, vx: 0, vy: -400 };
    flight(b);
    assert.ok(b.lunar && b.vy < -590);
    const v = b.vy;
    flight(b);
    assert.ok(b.vy > v);
  `);
});

test("fixed input replay matches every physics snapshot with full and reduced effects", () => {
  const commands = `
    const poses = [];
    for (const t of tour) {
      reset(t);
      for (let i = 0; i < 420 && !end; i++) {
        if (i === 0 || i === 250) {
          begin(26, peg.y + 85);
          move(W - 26, peg.y + 85);
        }
        if (i === 160 || i === 396) release();
        if (freeze > 0) freeze -= tick;
        else step(tick);
        poses.push([served, tears, score, streak, focus, energy, ...buns.map(b => [b.x, b.y, b.vx, b.vy])]);
      }
    }
    JSON.stringify(poses);
  `;
  assert.equal(simulate(390, 789, commands, false), simulate(390, 789, commands, true));
});

test("a stale tab replay preserves later clears and better ratings", () => {
  let save;
  runInNewContext(logic + `
    const older = readBook(), newer = readBook();
    stamp(newer, tour[0], 3, 0, 440);
    stamp(newer, tour[1], 4, 0, 720);
    stamp(older, tour[0], 3, 2, 300);
    assert.equal(unlocked(readBook()), 2);
    assert.equal(record(readBook(), tour[0]).score, 440);
    assert.equal(record(readBook(), tour[1]).stars, 3);
  `, { assert, localStorage: { getItem: () => save, setItem: (_, value) => save = value } });
});

test("losing focus while loaded preserves shot until re-grab and release", () => {
  simulate(390, 789, `
    const key = { code: "Space", target: {}, preventDefault() {} };
    window.onkeydown(key);
    for (let j = 0; j < 115; j++) step(tick);
    const loaded = rope;
    assert.equal(buns[0].span, 0);
    window.onblur();
    window.onkeyup(key);
    assert.equal(shot, 0);
    window.onkeydown(key);
    assert.equal(rope, loaded);
    window.onkeyup(key);
    assert.equal(shot, 1);
    assert.ok(buns[0].vy < 0);
  `);
});

test("pre-serve Focus stays armed until play begins", () => {
  simulate(390, 789, `
    focusTime();
    for (let i = 0; i < 300; i++) step(tick);
    assert.equal(focus, 1.6);
    assert.equal(energy, 0);
    begin(30, 600);
    step(tick);
    assert.ok(focus < 1.6);
  `);
});

test("off-center contact exchanges spin without adding energy or losing momentum", () => {
  simulate(390, 789, `
    spawn(1);
    const [a, b] = buns;
    a.vx = 360;
    a.vy = 150;
    const energyOf = p => p.mass * (p.vx**2 + p.vy**2 + 0.4 * (p.r * p.spin)**2) / 2;
    const before = energyOf(a);
    impact(a, -1, 0, 0.58, 0.16, b);
    assert.ok(a.spin && b.spin);
    assert.ok(energyOf(a) + energyOf(b) < before);
    assert.ok(Math.abs(a.mass * a.vx + b.mass * b.vx - 360) < 1e-8);
    assert.ok(Math.abs(a.mass * a.vy + b.mass * b.vy - 150) < 1e-8);
  `);
});

test("bank preview and live flight apply the same spin friction", () => {
  simulate(390, 789, `
    waiting = false;
    const b = buns[0];
    Object.assign(b, { x: 65, y: 480, vx: -500, vy: -400, spin: -12 });
    const preview = { ...b };
    for (let i = 0; i < 10; i++) {
      flight(preview, runTime + tick);
      step(tick);
    }
    assert.ok(b.bank);
    assert.equal(preview.spin, b.spin);
    assert.equal(preview.vy, b.vy);
  `);
});

test("slipping off the peg gives both buns the combined rebound", () => {
  simulate(390, 789, `
    reset(tour[2]);
    begin(26, peg.y);
    move(W - 26, peg.y);
    assert.ok(rope.hook);
    for (const [i, b] of buns.entries()) {
      b.span = i;
      b.y = peg.y - b.r + 10;
      const n = node(b, spans()[i]), s = rope.springs[i];
      s.y[n] = s.previous[n] = 10;
    }
    hook(false);
    const rebound = -240 * (buns[0].mass + buns[1].mass);
    for (const b of buns)
      assert.ok(Math.abs(velocity(rope.springs[0], node(b, spans()[0])) - rebound) < 1e-8);
  `);
});

test("a loaded strand propagates sag but keeps both ends pinned", () => {
  simulate(390, 789, `
    begin(26, peg.y + 85);
    move(W - 26, peg.y + 85);
    for (let i = 0; i < 245; i++) step(tick);
    const s = rope.springs[0];
    assert.equal(s.y[0], 0);
    assert.equal(s.y[segments], 0);
    assert.ok(s.y.slice(1, -1).every(y => y > 0));
    assert.ok(s.stress > 0 && s.stress < 1);
    for (let i = 0; i < 1000 && !tears; i++) step(tick);
    assert.equal(tears, 1);
    assert.match(lastMiss, /snapped/);
  `);
});

test("keyboard aim corrections keep both buns on their original lanes", () => {
  for (const [w, h] of [[1280, 665], [390, 789]]) {
    simulate(w, h, `
      reset(tour[2]);
      window.onkeydown({ code: "Space", target: {}, preventDefault() {} });
      for (let i = 0; i < 115; i++) step(tick);
      const positions = buns.map(b => b.x);
      assert.ok(buns.every(b => b.span === 0));
      for (const key of ["ArrowRight", "ArrowLeft"]) {
        keys.add(key);
        for (let i = 0; i < 10; i++) step(tick);
        keys.delete(key);
        step(tick);
        buns.forEach((b, i) => assert.ok(Math.abs(b.x - positions[i]) < 0.01));
      }
      release();
      for (let i = 0; i < 130; i++) step(tick);
      assert.equal(served, 2);
    `);
  }
});
