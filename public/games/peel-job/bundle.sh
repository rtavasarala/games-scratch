#!/bin/sh
# Regenerate the checked-in renderer without adding a build-time dependency to the arcade.
set -eu
cd "$(dirname "$0")"
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
npm install --prefix "$tmp" --ignore-scripts three@0.180.0 esbuild@0.25.11
cat > "$tmp/engine.mjs" <<'ENTRY'
export {
  WebGPURenderer, Scene, PerspectiveCamera, Mesh, Group,
  MeshStandardMaterial, MeshPhysicalMaterial, MeshBasicMaterial,
  BoxGeometry, CylinderGeometry, SphereGeometry, PlaneGeometry, TorusGeometry,
  CanvasTexture, SRGBColorSpace, RepeatWrapping, EquirectangularReflectionMapping,
  Color, Vector2, Vector3, FogExp2, AdditiveBlending, DoubleSide,
  DirectionalLight, HemisphereLight, PointLight, SpotLight,
  ACESFilmicToneMapping
} from 'three/webgpu'
export { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
export { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
ENTRY
"$tmp/node_modules/.bin/esbuild" "$tmp/engine.mjs" --format=esm --bundle --minify --outfile="$tmp/three.js"
sed 's/[[:blank:]]*$//' "$tmp/three.js" > three.js
cp "$tmp/node_modules/three/LICENSE" three.LICENSE
