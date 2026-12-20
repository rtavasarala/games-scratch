import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";

const read = name => readFileSync(new URL(name, import.meta.url), "utf8");
const source = read("campaign.js") + "\n" + read("index.html").split("<script>")[1].split("</script>")[0];

function simulate(width, height, scenario, reducedMotion = true) {
  const noop = () => {};
  const canvas = {
    style: {}, close: noop, showModal: noop, querySelector: () => ({}),
    getContext: () => ({ setTransform: noop }),
    getBoundingClientRect: () => ({ width, height }),
  };
  const elements = {};
  return runInNewContext(source + "\n" + scenario, {
    window: {}, document: { querySelector: () => canvas, getElementById: id => elements[id] ??= {...canvas}, addEventListener: noop },
    devicePixelRatio: 1, matchMedia: () => ({ matches: reducedMotion }), performance,
    ResizeObserver: class { observe() {} }, requestAnimationFrame: noop,
  });
}

for (const [width, height] of [[960,440],[360,510]]) {
  test('All contracts can be cleared at ' + width, () => {
    const missed = simulate(width, height, `
      jobs.filter((entry, i) => {
        level = i;
        start();
        function waitFor(predicate, seconds) {
          for (let j=0; j<seconds/tick; j++) {
            physics(tick);
            if(predicate()) return true;
          }
          return false;
        }
        waitFor(() => false, 1);
        if (job.jammer) { peel(rules[2]); place(drone); }
        peel(rules[0]); place(van);
        if (!waitFor(() => coins.every(a => a.inside), 3)) return true;
        peel(rules[1]); pointer = {x: 50}; place(floor);
        return !waitFor(() => bar.inside && ready(), job.jammer ? 2 : 4);
      }).map(j => j.name).join(", ");
    `);
    assert.equal(missed, "");
  });
}

test("Records prioritize medals, break ties on time and work without storage", () => {
  assert.equal(simulate(960, 440, `
    record(0, 2, 4);
    record(0, 1, 1);
    record(0, 2, 6);
    record(0, 2, 3);
    [frontier(), records[0].stars, records[0].time].join();
  `), "1,2,3");
});

test("The last job needs both gold and a disabled lock", () => {
  assert.equal(simulate(960, 440, `
    level = jobs.length - 1;
    start();
    for (const coin of coins) coin.inside = true;
    const checks = [ready()];
    bar.inside = true;
    checks.push(ready());
    peel(rules[2]); place(drone);
    checks.push(ready());
    bar.inside = false;
    checks.push(ready());
    checks.join();
  `), "false,false,true,false");
});

test("Third-drop preview and cancel preserve cargo, clock and receipt with either effects setting", () => {
  const replay = `
    peel(rules[0]); place(van);
    for (let i = 0; i < 360; i++) physics(tick);
    peel(rules[2]); place(drone);
    peel(rules[1]); target = floor;
    hud();
    const warning = $("warning").textContent;
    cancel();
    const vanText = $("secured").textContent;
    finish(true);
    JSON.stringify([moves, remaining, warning, vanText, $("net").textContent,
      metal.map(o => [o.x, o.y, o.vx, o.vy])]);
  `;
  const normal = simulate(960, 440, replay, false);
  assert.equal(normal, simulate(960, 440, replay, true));
  assert.deepEqual(JSON.parse(normal).slice(0, 5), [2, 2, "Next drop: 2s lockdown", "VAN $500", "$500"]);
});

test("A stale tab preserves newer clears and faster times when banking", () => {
  assert.equal(simulate(960, 440, `
    let saved = JSON.stringify([{stars: 2, time: 2}, {stars: 3, time: 5}]);
    globalThis.localStorage = {getItem: () => saved, setItem: (_, value) => saved = value};
    const worse = record(0, 2, 3);
    const better = record(0, 2, 1);
    [worse, better, JSON.parse(saved)[0].time, JSON.parse(saved)[1].stars].join();
  `), "false,true,1,3");
});

test("Cancel keeps the new sticker host when a coin is secured during preview", () => {
  assert.equal(simulate(960, 440, `
    const coin = coins[0];
    peel(rules[1]); place(coin);
    peel(rules[1]);
    coin.x = van.x;
    coin.y = van.y;
    physics(tick);
    cancel();
    [coin.secured, has(van, 1), moves].join();
  `), "true,true,1");
});

test("An off-center coin hit spins the ingot and conserves linear momentum", () => {
  const [spin, drift] = JSON.parse(simulate(960,440,`
    const coin = coins[0];
    bar.angle = 0;
    coin.x = bar.x - bar.w/2 - coin.r + 1;
    coin.y = bar.y - 10;
    coin.vx = 300;
    collide(coin, bar);
    JSON.stringify([bar.spin, coin.m * coin.vx + bar.m * bar.vx - 300]);
  `));
  assert.ok(spin > 0);
  assert.ok(Math.abs(drift) < 1e-7);
});

test("Moving dock rolls the wheels; a captured load compresses the suspension", () => {
  assert.equal(simulate(960,440,`
    level = 1;
    start();
    coins[0].x = van.x;
    coins[0].y = van.y;
    coins[0].vy = 160;
    for (let i = 0; i < 20; i++) physics(tick);
    van.travel > 0 && van.heave > 0 && van.pitch !== 0;
  `), true);
});
