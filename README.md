# Pocket Arcades

Open `/` for Noodleball. **Games** switches between `/?game=noodleball`,
`/?game=peel-job` and `/?game=crankyard`. Selecting the current game resumes
it; switching games starts a fresh round. Old directory links still work.

The [FeatureCreep](https://github.com/dabit3/featurecreep) baseline informs the
static shell, query routing, local resources, versioned build and tests. The
games, artwork and shell implementation are Pocket Arcades' own. One same-origin
frame isolates the active game's controls, dialogs, storage and viewport sizing.

## Run locally

With Python 3, run `python3 scripts/build.py`, then
`python3 -m http.server 8000 --directory dist --bind 127.0.0.1`.
Open http://127.0.0.1:8000. Rebuild after edits. Vercel serves the same
output without installing Node dependencies.

## Checks

Use Node 22+ and Python 3. Run `npm test` for routing and build tests.
For the browser smoke suite, run `npm ci` and `npm run test:chrome` against
the running server with desktop Chrome installed. Set `CDP_URL` to use
an existing Chrome debugging endpoint, `ARCADE_URL` to change the origin,
or `CAPTURE` to save screenshots in a directory outside the repo.
