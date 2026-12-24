# Robot Escape

A retro 16-bit style platform game that runs in your browser. You are a little robot who wakes up in a cave on a ruined Earth. Run, jump and shoot your way to the last working rocket, and escape.

**[Play it now](https://benkohcc.github.io/robot-escape/)**: free, with nothing to install, on phones and computers.

![Title screen](docs/screenshots/title.png)

## The journey

Four stages of ten levels take you from the caves to the launch pad. Almost every level adds a new enemy, a new obstacle or both.

| | |
|---|---|
| ![A purple secret box and a patrolling robot in a blue cave](docs/screenshots/caves.png) **1. The Caves**: moving platforms, steam, crushers and cave-ins | ![The robot jumping near swinging crane hooks under a green sky](docs/screenshots/desert.png) **2. Desert and Scrapyards**: quicksand, sandstorms, magnets and crane hooks |
| ![The robot by an icy gap in a snowy ruined city](docs/screenshots/frozen-ruins.png) **3. Frozen Ruins**: slippery ice, melting bridges and an avalanche | ![The robot climbing a launch tower at dusk, with armed guards above](docs/screenshots/launch-site.png) **4. The Launch Site**: lasers, rocket engines and a climb up the tower |

## The bosses

| | |
|---|---|
| ![The Digger, a yellow mining machine with a drill](docs/screenshots/boss-digger.png) **The Digger** | ![Magnet King, a red crane magnet with a crown](docs/screenshots/boss-magnet-king.png) **Magnet King** |
| ![Frost Warden, a large robot with its core showing](docs/screenshots/boss-frost-warden.png) **Frost Warden** | ![The Gatekeeper, a tracked robot with its core showing](docs/screenshots/boss-gatekeeper.png) **The Gatekeeper** |

## Features

- 39 playable levels, 4 boss fights and an ending worth reaching
- 27 kinds of enemy, plus the bosses
- Crates, barrels and scrap that tumble, stack and explode
- Checkpoints in every level, with unlimited retries
- 5 coins per level to spend on gun upgrades, new moves, protection and skins
- 3 secret boxes per level, whose coins buy secret skins with special abilities
- An uneasy ambient soundtrack, generated live, that gets tenser as danger grows
- Three medals per level: all coins, no damage and a fast time

### The shop

Open it at any time with the bag icon, even in the middle of a boss fight. The secret skins stay in shadow until you buy them.

![The shop, with upgrades, skins and shadowed secret skins](docs/screenshots/shop.png)

## Controls

| Action | Keyboard | Phone | Gamepad |
|---|---|---|---|
| Move | Arrow keys or A/D | Left and right buttons | Stick or D-pad |
| Jump (hold to go higher) | Space, W or Up | Up arrow button | A |
| Fire | X or J | Orange button | X |
| Dash, once bought | Shift | Double arrow button | B |
| Orbital strike, once bought | C or K | Beam button | Y |
| Shop | Tab, or click the bag | Tap the bag | Start |
| Pause | Esc or P | Tap the pause icon | Back or Select |

### On a phone

![The game at phone size, with touch buttons](docs/screenshots/phone.png)

Turn your phone sideways to play. For a full-screen view, add the game to your Home Screen. After one visit it also works offline.

Progress is saved on each device. To move it to another one, use the backup code in Settings.

## For developers

You need [Node.js](https://nodejs.org/) 22 or newer.

```bash
npm install
```

```bash
npm run dev
```

| Command | What it does |
|---|---|
| `npm run dev` | Starts the game locally and reloads when you change something |
| `npm test` | Runs every check, including that each level can be finished with nothing bought |
| `npm run levels` | Rebuilds the level files from the layouts in `tools/` |
| `npm run solve 2-5` | Finds a way through one level and saves it for the tests |
| `npm run secrets 2-5` | Checks that every secret box in one level can be won |
| `npm run difficulty 2-5` | Measures how forgiving one level is |
| `npm run build` | Builds the finished game into `dist/` |
| `npm run phone` | Builds the game and serves it to phones on the same Wi-Fi |
| `npm run launch "What changed"` | Tests the game, saves your changes to GitHub and updates the public site |

| Folder | What is inside |
|---|---|
| `src/sim` | The rules: movement, enemies, hazards and bosses, kept separate from the graphics |
| `src/scenes` | What you see: the levels, menus, shop and ending |
| `src/art`, `src/audio` | All pixel art, music and sound effects, drawn and played by code |
| `src/levels` | The finished level files |
| `tools` | Level layouts, the automated player and the build scripts |
| `tests` | The checks, with recorded solutions for every level |

Every push to `main` is tested, built and published to the public site by GitHub. If a test fails, the site keeps the version it has.

[GAME_PLAN.md](GAME_PLAN.md) has the full design. It contains spoilers.

Built with [Phaser](https://phaser.io/), [matter-js](https://brm.io/matter-js/), TypeScript and Vite.
