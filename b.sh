python3 page.py && npx esbuild src/main.js --bundle --minify --format=iife --target=es2022 --outfile=dist/game.js --log-level=warning && timeout 290 node shot.mjs "$1"
