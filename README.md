# Rimba Range

A shooting range in the browser. No enemies: pick a gun, change its parts, and shoot.

- **Guns:** pistol, SMG, rifle, shotgun and sniper, each with swappable parts and paint
- **Carnival:** targets that pop up and hide, timed or free play
- **Knives:** ten throws with a throwing knife, kunai, axe or star
- **Archery:** ten arrows at 18, 30, 50 or 70 m. Your hands wander, settle, then tire, so time your shot
- **Outdoor:** steel out to 400 m, with wind and bullet drop
- **Indoor:** paper targets in a lane

Hold **Shift** to hold your breath: time slows and your aim steadies for 5 seconds.

For computers only: phones and tablets see a message instead of the game.

## Play

https://fruitynuttybompipi.github.io/rimba-range/

To run it on your own computer, use `npx esbuild --servedir=docs`, then open the address it prints.

## Build

Needs Node and Python 3.

```
npm install
npm run build
```

Edit `src/page.html`, never `docs/index.html`: the build overwrites it. All 3D models, textures and sounds are made in code, in `src/`.

## Test

```
npx playwright install chromium
npm test
```

Set `CHROME` to a browser path to use your own Chrome instead.
