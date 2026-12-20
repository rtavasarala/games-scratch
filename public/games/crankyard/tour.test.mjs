import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const html = readFileSync(new URL("./index.html", import.meta.url), "utf8");
const script = html.split("<script>")[1].split("</script>")[0];

function cabinet(storage = new Map(), reduced = true) {
  const noop = () => {};
  const element = {
    options: [{ value: "clock" }, { value: "spring" }, { value: "safe" }],
    value: "clock",
    getContext: () => ({ scale: noop }),
    classList: { toggle: noop },
    style: { setProperty: noop },
    setAttribute: noop, showModal: noop, close: noop, animate: noop,
    replaceChildren: noop, append: noop,
    querySelector: () => ({}),
  };
  const context = vm.createContext({
    window: {}, matchMedia: () => ({ matches: reduced }), requestAnimationFrame: noop,
    document: {
      querySelector: () => element, getElementById: () => ({ ...element }),
      addEventListener: noop, body: element, createElement: () => ({}),
    },
    localStorage: {
      getItem: key => storage.get(key),
      setItem: (key, value) => storage.set(key, value),
    },
  });
  const run = code => vm.runInContext(code, context);
  run(script);
  return run;
}

test("only completed shifts unlock; best medals survive replay and reload", () => {
  const store = new Map();
  const play = cabinet(store);
  assert.equal(play("goals = 1; reset(); finish(); unlocked()"), 0);
  assert.equal(play("reset(); goals = 1; bolts = 2; prize = 5; finish(); medals()"), 3);
  assert.equal(play("reset(); finish(); records[0].best"), 5);
  assert.equal(cabinet(store)("stage"), 1);
  assert.equal(cabinet(null)("temporary && stage === 0"), true);
});

test("muting an older tab preserves a newer tab's progress", () => {
  const store = new Map();
  const stale = cabinet(store);
  cabinet(store)("goals=1; bank=10; finish()");
  stale("muted=true; save()");
  assert.ok(cabinet(store)("muted && stage===1 && records[0].best===10"));
});

test("focus costs charge and expires; banking protects against vent damage", () => {
  const play = cabinet();
  assert.equal(play("wind(gears[0],830); useFocus(); step(.01); energy"), 1);
  assert.ok(play("clock < .005 && focus > 0"));
  assert.equal(play("for(let i=0;i<500;i++) step(1/180); focus"), 0);
  assert.equal(play(`reset(4); started=true; prize=3; collect(); prize=4;
    bug.x=level.fire; step(1/180); bug.burnt && bank===3 && prize===0`), true);
});

test("muted jam preview is reversible and stamps survive drops and jams", () => {
  const play = cabinet();
  play('muted=true; prize=3; collect(); spawn(); selected=2; window.onkeydown({key:"m"})');
  assert.ok(play("preview && !jam && stamps===1 && bank===3"));
  play('window.onkeydown({key:"m"}); step(.1)');
  assert.ok(play("jam > 0 && emptySlot()===3"));
  play('window.onkeydown({key:"m"})');
  assert.ok(play("!jam && !train(gears[0]).locked"));
  play("prize=4; move(gears[2]); for(let i=0;i<520;i++) step(1/180)");
  assert.ok(play("!jam && !prize && bank===3 && stamps===1"));
});

test("identical timed inputs produce the same trajectories with effects on and off", () => {
  function replay(reduced) {
    return cabinet(new Map(), reduced)(`
      reset(7);
      const trace = [];
      for(let tick=0; tick<4500 && !finished; tick++) {
        if(tick%110===0) wind(gears[tick%3],tick%220 ? -830 : 830);
        if(tick%400===0) bump();
        if(tick===42) useFocus();
        step(1/180);
        if(tick%30===0) trace.push([bug?.x,bug?.y,goals,bolts,prize,bank,round]);
      }
      JSON.stringify(trace)`);
  }
  assert.equal(replay(true), replay(false));
});

test("a second glove breaks a crown shield during the first hit cooldown", () => {
  const play = cabinet();
  assert.ok(play(`reset(3); round = level.drops; spawn();
    for (const g of gears.slice(0,2)) {
      g.speed = 750;
      const [x,y] = glove(g);
      Object.assign(bug, { x, y: y-50, vx: 0, vy: 1600 });
      collide(g, true, false);
    }
    bug.hits.size === 2 && !bug.shield && bug.strikes === 2`));
});

test("all shifts start meshed and finish with finite physics", () => {
  const play = cabinet();
  for (let i = 0; i < 12; i++) {
    assert.equal(play(`reset(${i}); train(gears[0]).locked`), false);
    assert.equal(play(`for(let tick=0; tick<26000 && !finished; tick++) {
      if(tick%90===0) wind(gears[0],830);
      step(1/180);
      if(bug && !Number.isFinite(bug.x+bug.y+bug.spin)) throw Error("invalid trajectory");
    }
    finished && round === level.drops`), true);
  }
});

test("winding applies torque over time and meshed shafts follow their tooth ratio", () => {
  const play = cabinet();
  assert.ok(play(`wind(gears[0],830);
    gears[0].twist > 0 && gears[0].speed === 0`));
  assert.ok(play(`step(1/180);
    const first = gears[0].speed;
    step(1/180);
    const [large,small] = gears;
    first > 0 && large.speed > first && large.speed === -small.speed &&
    Math.abs(large.phase * large.teeth + small.phase * small.teeth) < 1e-10`));
  assert.ok(play(`move(small); large.speed === -small.speed &&
    !train(large).signs.has(gears[2])`));
});

test("a linked stall blocks winding without charging the precision bonus", () => {
  const play = cabinet();
  assert.ok(play(`gears[1].stall = .48;
    wind(gears[0],830);
    bug.winds === 0 && gears[0].twist === 0`));
  assert.ok(play(`for (let i=0;i<90;i++) step(1/180);
    wind(gears[0],830); step(1/180);
    bug.winds === 1 && gears[0].speed > 0`));
});

test("a stored counter stays armed until the linked stall clears", () => {
  const play = cabinet();
  assert.ok(play(`const g = gears[0];
    gears[1].stall = .48;
    g.free = true; g.charge = 620;
    clutch(g); step(1/180);
    g.free && g.charge === 620 && !g.speed`));
  assert.ok(play(`for (let i=0;i<90;i++) step(1/180);
    const before = g.a;
    clutch(g); step(1/180);
    !g.free && !g.charge && g.counter && g.a > before`));
});

test("an off-center beetle impact transfers momentum to a swinging bell", () => {
  const play = cabinet();
  assert.ok(play(`const b = bells[0], [x,y] = bellCenter(b);
    Object.assign(bug, { x: x+42, y, vx: -600, vy: 0 });
    roundContact(x,y,b.radius,.81,.34,b,false);
    b.speed > 0 && bug.vx > 0 &&
    Math.abs(b.r * (b.rimMass * b.speed - bug.vx - 600) +
      (bug.r + b.radius) * bug.vy + bug.r ** 2 * bug.spin / 2) < 1e-8`));
  assert.ok(play("for (let i=0;i<1800;i++) swing(b,1/180); Math.abs(b.angle)<.1"));
});
