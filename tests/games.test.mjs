import assert from "node:assert/strict";
import { test } from "node:test";
import { existsSync } from "node:fs";
import { games, gameForUrl } from "../public/src/features/games.js";

test("root and unknown routes always load Noodleball", () => {
  for (const search of ["", "?game=", "?game=constructor", "?game=../other"]) {
    assert.equal(gameForUrl({search}).slug, "noodleball");
  }
});

test("each menu entry has a unique route, game and local artwork", () => {
  assert.deepEqual(games.map(game => game.slug), ["noodleball", "peel-job", "crankyard"]);
  for (const game of games) {
    const { slug } = game;
    assert.equal(gameForUrl({ search: "?x=1&game=" + slug }), game);
    assert.ok(existsSync("public/games/" + slug + "/index.html"));
    assert.ok(existsSync("assets/" + slug + ".webp"));
    assert.ok(existsSync("assets/" + slug + "-og.jpg"));
  }
});
