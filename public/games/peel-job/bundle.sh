#!/bin/sh
# Regenerate the checked-in renderer without adding a build-time dependency to the arcade.
set -eu
cd "$(dirname "$0")"
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
npm install --prefix "$tmp" --ignore-scripts three@0.180.0 esbuild@0.25.11
# Classic scripts work under both HTTPS and WKWebView's file-only origin.
cp renderer.js three.js models.js workshop.js district.js "$tmp/"
"$tmp/node_modules/.bin/esbuild" "$tmp/renderer.js" --format=iife --global-name=PeelVault --bundle --minify --outfile="$tmp/vault.js"
sed 's/[[:blank:]]*$//' "$tmp/vault.js" > vault.min.js
cp "$tmp/node_modules/three/LICENSE" three.LICENSE
