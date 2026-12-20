// Run with the README server and CDP_URL. OFF_WEBGPU=1 exercises WebGL2.
import assert from "node:assert/strict";
import { chromium } from "playwright-core";

const baseURL = process.env.ARCADE_URL || "http://127.0.0.1:8000";
const browser = process.env.CDP_URL
  ? await chromium.connectOverCDP(process.env.CDP_URL)
  : await chromium.launch({ channel: "chrome", headless: false });
const fallback = process.env.OFF_WEBGPU === "1";
try {
  for (const [width, height] of [
    [1280, 720],
    [390, 844],
  ]) {
    const touch = width < height;
    const context = await browser.newContext({
      baseURL,
      viewport: { width, height },
      isMobile: touch,
      hasTouch: touch,
      reducedMotion: touch ? "reduce" : "no-preference",
    });
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    page.on("console", (message) => {
      if (message.type() === "error") errors.push(message.text());
    });
    page.on("response", (response) => {
      if (response.status() >= 400 || new URL(response.url()).origin !== new URL(baseURL).origin)
        errors.push(response.url());
    });
    await page.addInitScript((disable) => {
      if (disable) {
        Object.defineProperty(navigator, "gpu", { value: undefined });
        const getContext = HTMLCanvasElement.prototype.getContext;
        HTMLCanvasElement.prototype.getContext = function (type, ...args) {
          const context = getContext.call(this, type, ...args);
          if (type === "webgl2" && context) window.testContext = context;
          return context;
        };
      }
      // Make every room reachable without changing a player's save.
      localStorage.setItem(
        "peelJob.route.v1",
        JSON.stringify(Array.from({ length: 15 }, () => ({ stars: 1, time: 30 }))),
      );
    }, fallback);
    if (!touch) {
      await page.addInitScript(() => {
        const hidden = new CSSStyleSheet();
        hidden.replaceSync("canvas { width: 0 !important; height: 0 !important; }");
        document.adoptedStyleSheets = [hidden];
      });
    }
    await page.goto("/?game=peel-job");
    const frame = page.frameLocator("iframe");
    const canvas = frame.locator("canvas");
    await canvas.waitFor({ state: "attached" });
    const game = page.frames().find((f) => f.parentFrame());
    if (!touch) {
      assert.equal(await game.evaluate("canvas.clientWidth === 0 && clock === 0 && !renderVault"), true);
      await game.evaluate(() => { document.adoptedStyleSheets = []; });
    }
    await canvas.waitFor();
    const wait = (expr) => game.waitForFunction(expr, null, { timeout: 20000 });
    const capture = async (name) => {
      if (process.env.CAPTURE)
        await page.screenshot({ path: process.env.CAPTURE + "/" + name + "-" + width + ".png" });
    };
    const point = async (expr) => {
      const bounds = await canvas.boundingBox();
      const [x, y] = await game.evaluate(
        "(()=>{const a=" + expr + ";return [ox+(job.reverse?W-a.x:a.x)*scale,oy+a.y*scale]})()",
      );
      return [bounds.x + x, bounds.y + y];
    };
    await wait("clock > .35");
    if (!touch) {
      for (const w of [1024, width]) {
        const previous = await game.evaluate("canvas.width");
        await page.setViewportSize({ width: w, height });
        await wait("canvas.width !== " + previous + " && c.getImageData(canvas.width-1,100,1,1).data[3] === 255");
      }
      // Inspect the middle of each card, excluding the dark outline.
      const ink = await game.evaluate(() => rules.map(({ x, y }) => {
        const { a, d, e, f } = c.getTransform();
        const pixels = c.getImageData(x * a + e - 30, y * d + f - 9, 60, 18).data;
        let count = 0;
        for (let i = 0; i < pixels.length; i += 4)
          if (pixels[i] < 40 && pixels[i+1] < 60 && pixels[i+2] < 70) count++;
        return count;
      }));
      assert.ok(ink.every(count => count > 70 && count < 900), "Missing sticker lettering: " + ink);
    }
    const details = await canvas.evaluate((el) => ({ ...el.dataset }));
    console.log(width, details);
    if (fallback) assert.equal(details.renderer, "WebGL2");
    assert.match(details.materials, /brushed-steel.*concrete-floor.*backdrop-harbor/);
    await capture("harbor");
    const magnet = await point("rules[0]"),
      van = await point("van");
    if (touch) {
      await page.touchscreen.tap(...magnet);
      await wait("held === rules[0]");
      await page.touchscreen.tap(...van);
    } else {
      await page.mouse.move(...magnet);
      await page.mouse.down();
      await page.mouse.move(...van, { steps: 10 });
      await wait("target===van");
      await capture("drag");
      await page.mouse.up();
    }
    await wait("moves===1 && coins.every(c=>c.inside) && ready()");
    await capture("cargo");
    if (fallback && !touch) {
      await game.evaluate(() => {
        window.previousContext = window.testContext;
        window.previousContext.getExtension("WEBGL_lose_context").loseContext();
      });
      await wait("testContext !== previousContext && renderVault && ready() && moves === 1");
    }
    await page.locator("#games").click();
    const time = await game.evaluate("clock");
    await game.evaluate(
      () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))),
    );
    assert.equal(await game.evaluate("clock"), time);
    await page.locator("#games-menu [aria-current]").click();
    await wait("clock>" + time);
    if (touch) await frame.locator("#bank").tap();
    else await page.keyboard.press("Space");
    await wait("ended && $('net').textContent==='$500'");
    await frame.locator("#again").click();
    await wait("!ended && moves===0 && clock>.15");
    if (!touch) {
      await page.keyboard.press("1");
      await page.keyboard.press("Enter");
      await wait("ready()");
      await page.keyboard.press("r");
      await wait("!moves && !ready()");
    }
    for (const [index, name] of [
      [5, "foundry"],
      [11, "spire"],
    ]) {
      await frame.locator("#jobs").click();
      await frame.locator("#board button").nth(index).click();
      await wait("level===" + index + " && clock>.35 && canvas.dataset.materials.includes('" + name + "')");
      await capture(name);
    }
    assert.deepEqual(errors, []);
    await context.close();
    console.log(width + "×" + height + " OK");
  }
} finally {
  await browser.close();
}
