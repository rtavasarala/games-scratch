# Pocket Arcades

- Edit public/ and root assets/, not generated dist/. Keep shell imports and
  game URLs relative to the module so the entire graph shares a build version.
  Keep artwork at assets/<slug>.webp and assets/<slug>-og.jpg. Package fonts
  with their licenses; no runtime CDNs.
- Register each public/games/<slug>/index.html in public/src/features/games.js.
  Keep controls inside the game viewport, pause simulation while the frame is
  inert and handle unavailable storage. Keep the Games menu keyboard accessible.
- Describe the intended interaction and visual target before changing a game.
  Check real mouse, keyboard and touch input, portrait and landscape layouts,
  reduced motion, first frame, restart and end states. Review motion as well
  as stills; refine and replay the same sequence after fixes.
- Run the README checks. Include references, evidence, changes after review,
  retest results and untested gaps in the PR. A smoke test is not a playtest.
