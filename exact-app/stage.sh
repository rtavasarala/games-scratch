#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")"
mkdir -p assets
for slug in noodleball peel-job crankyard; do
  mkdir -p "assets/$slug"
  rsync -a --delete "../public/games/$slug/" "assets/$slug/"
  cp "../assets/$slug-icon.png" "assets/$slug.png"
done
