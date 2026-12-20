# Pocket Arcades for Apple

[Expo Exact](https://github.com/expo/exact) renders the library and owns selection,
layout and return navigation. A Swift native view runs one local game at a time in
WKWebView. Leaving a game closes its view; selecting it again starts a fresh round.
No server, public deployment or AppDrop account is needed.

## Build on an Apple silicon Mac

Install Xcode (including an iOS Simulator runtime), Rust via rustup and Bun.
Use the same Exact checkout for the CLI and both native hosts. The commands below
start in this directory. If rustup is from Homebrew, put its bin directory on PATH.

```sh
APP="$PWD"
EXACT="$HOME/repos/exact"
git clone https://github.com/expo/exact.git "$EXACT"
cd "$EXACT"
git checkout 052760906d35e470ca60b3e90ee9001c2b36cea3
bun install --frozen-lockfile
rustup target add aarch64-apple-ios-sim
cargo install --locked --path cli
cargo build --locked -p exact-apple-tool
exact setup
cd "$APP"
```

Re-run staging after changes to the games or artwork. It mirrors the three
public game folders and their icons into the ignored assets directory.
Keep dependencies relative to each game's folder.

```sh
./stage.sh
exact check app.contract
exact dev macos --once
exact why macos/publication
```

For a native iOS Simulator bundle, use Exact's Apple tool directly.
The CLI's iOS one-shot dev check only validates a web build and simulator selection.

```sh
cd "$EXACT"
target/debug/exact-apple-tool build simulator core --manifest-id --app "$APP/app.contract"
```

## Launch locally

Open the Mac build with `open "$APP/.exact/dev-macos/PocketArcades.app"`.
In Simulator, boot one iPhone, then use the bundle path printed by the build:

```sh
BUNDLE="$EXACT/target/skelios/simulator-exact-app-core-release/Pocket Arcades.app"
xcrun simctl install booted "$BUNDLE"
xcrun simctl launch booted com.pocketarcades.games
```

These builds are for local development, not iPhone hardware or App Store distribution.
