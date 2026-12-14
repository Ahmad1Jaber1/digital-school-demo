#!/bin/sh
# Digital School demo - starts a local server and opens the browser. No internet needed.
cd "$(dirname "$0")" || exit 1

if [ ! -f dist/index.html ]; then
  if [ -f package.json ]; then
    echo "Building the demo for the first time..."
    npm install && npm run build || exit 1
  else
    echo "dist/index.html is missing."; exit 1
  fi
fi

if command -v node >/dev/null 2>&1; then
  exec node scripts/serve-dist.mjs
fi

PY=$(command -v python3 || command -v python)
if [ -n "$PY" ]; then
  echo "Node.js not found - using Python instead."
  URL="http://localhost:4321/"
  ( sleep 1; (command -v open >/dev/null && open "$URL") || (command -v xdg-open >/dev/null && xdg-open "$URL") ) >/dev/null 2>&1 &
  exec "$PY" -m http.server 4321 --bind 127.0.0.1 --directory dist
fi

echo "Neither Node.js nor Python was found. Install Node.js from nodejs.org, or serve the dist/ folder with any static web server."
exit 1
