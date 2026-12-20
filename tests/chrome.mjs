import assert from "node:assert/strict";
import { chromium } from "playwright-core";
import { games } from "../public/src/features/games.js";

const baseURL = process.env.ARCADE_URL || "http://127.0.0.1:8000";
const browser = process.env.CDP_URL
  ? await chromium.connectOverCDP(process.env.CDP_URL)
  : await chromium.launch({ channel: "chrome", headless: false });

try {
  for (const [width, height] of [[1280, 720], [390, 844], [844, 390]]) {
    const touch = width < 1000;
    const context = await browser.newContext({
      baseURL, viewport: { width, height }, hasTouch: touch, isMobile: touch,
    });
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", error => errors.push(error.message));
    page.on("response", response => {
      if (response.status() >= 400 || new URL(response.url()).origin !== new URL(baseURL).origin)
        errors.push(response.url());
    });
    const press = locator => touch ? locator.tap() : locator.click();
    const frame = page.frameLocator("iframe");
    const menu = page.getByRole("dialog");
    const open = page.locator("#games");
    await page.goto("/");
    for (const game of [...games, games[0]]) {
      const canvas = frame.locator("canvas");
      await canvas.waitFor({ timeout: 5000 });
      assert.equal(await page.locator("iframe").getAttribute("title"), game.title);
      const gameFrame = page.frames().find(f => f.parentFrame());
      await gameFrame.waitForFunction(() => {
        const c = document.querySelector("canvas");
        const pixels = c.getContext("2d").getImageData(0, c.height / 2, c.width, 1).data;
        return pixels.some(value => value !== 0);
      }, null, {timeout: 3000});
      const rect = await canvas.boundingBox();
      assert.ok(rect.width > 100 && rect.height > 100);
      assert.ok(rect.y >= 0 && rect.y + rect.height <= height + 1, JSON.stringify(rect));
      if (process.env.CAPTURE)
        await page.screenshot({path: process.env.CAPTURE + "/" + game.slug + "-" + width + ".png"});
      if (game === games[0]) {
        await press(canvas);
        if (!touch) await page.keyboard.press("Space");
      } else {
        await press(frame.locator("#help"));
        await frame.locator("dialog[open]").waitFor({ timeout: 3000 });
        await press(frame.locator("dialog[open] button"));
      }
      await press(open);
      const timer = { noodleball: "clock", "peel-job": "elapsed", crankyard: "time" }[game.slug];
      const pausedAt = await gameFrame.evaluate(timer);
      await gameFrame.evaluate(() => new Promise(resolve =>
        requestAnimationFrame(() => requestAnimationFrame(resolve))));
      assert.equal(await gameFrame.evaluate(timer), pausedAt);
      assert.equal(await menu.locator("a").count(), games.length);
      await press(menu.locator("[aria-current]"));
      assert.ok(!await menu.isVisible());
      await gameFrame.waitForFunction(timer + " > " + pausedAt, null, {timeout: 2000});
      if (!touch) {
        const [key, result] = {
          noodleball: ["m", "muted"],
          "peel-job": ["1", "!!held"],
          crankyard: ["2", "selected === 1"],
        }[game.slug];
        await page.keyboard.press(key);
        assert.ok(await gameFrame.evaluate(result), game.title + " keyboard focus");
      }
      await press(open);
      if (process.env.CAPTURE)
        await page.screenshot({path: process.env.CAPTURE + "/menu-" + width + ".png"});
      const next = games[(games.indexOf(game) + 1) % games.length];
      await press(menu.locator('a[href="/?game=' + next.slug + '"]'));
      await page.waitForURL("/?game=" + next.slug);
    }
    await page.goBack();
    await page.waitForURL("/?game=noodleball");
    await page.locator("iframe:not([inert])").waitFor({timeout: 3000});
    assert.ok(!await menu.isVisible());
    await page.goto("/peel-job/");
    await page.waitForURL("/?game=peel-job");
    assert.deepEqual(errors, []);
    await context.close();
    console.log(width + "×" + height + " OK");
  }
} finally {
  await browser.close();
}
