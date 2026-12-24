#!/bin/sh
# Saves all changes to GitHub, which then tests, builds and publishes the game (.github/workflows/publish.yml).
# Usage: npm run launch "What changed"
set -e
cd "$(dirname "$0")/.."
[ -n "$1" ] || { echo 'Say what changed, for example: npm run launch "Make level 2-3 easier"'; exit 1; }
npm test
npm run check
git add -A
git diff --cached --quiet || git commit -q -m "$1"
git push -q origin HEAD:main
echo "Pushed. The site updates in a few minutes. Progress: https://github.com/benkohcc/robot-escape/actions"
