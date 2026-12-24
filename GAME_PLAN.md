# Robot Escape: Game Plan

Status: plan approved. The whole game is built, polished and public, 24 December 2026: https://benkohcc.github.io/robot-escape/

## 1. The game in short

You are a little robot who wakes in a small, lit cave on a ruined Earth. You run, jump and shoot through four wastelands, fight the machines that still guard them, reach the last working rocket and leave to find a new planet.

- **Type:** 2D side-scrolling platformer with a 16-bit look, in the spirit of Super Mario World
- **Where it runs:** a web app, in desktop and phone browsers
- **Size:** 4 stages of 10 levels, 40 in total: 39 playable levels, plus the ending cutscene as the last level
- **Hook:** tight arcade movement, plus a shop that visibly changes how your robot plays

## 2. Defaults in use

Your answers left these points open. I chose a default for each; tell me if you want one changed.

| # | Open point | Default in this plan |
|---|---|---|
| 1 | You mentioned "+5 coins after every level" and also "5 coins spread out in each level". | These are the same 5 coins: 5 per playable level, 195 in the game. If you meant both, it is 10 per level and I would double the shop prices. |
| 2 | Can coins be earned again by replaying a level? | No. Each coin counts once. You can replay a level to get coins you missed. |
| 3 | Touch controls: you said it must work on desktop and phone, but didn't pick a layout. | On-screen left/right on the left thumb, Jump and Fire on the right. |
| 4 | How is the pixel art made? | I draw it as original pixel art, at no cost. AI image tools are possible later but use paid credits. |
| 5 | Does saved progress move between your computer and phone? | Not automatically. Each device saves its own, and a backup code moves progress across. Automatic sync would need accounts and a server. |

## 3. Core rules

| Rule | Value |
|---|---|
| Player health | 5 |
| Player's basic shot | 5 damage, straight energy shot in the direction you face |
| Small enemy robot's shot | 1 damage |
| Touching an enemy or hazard | 1 damage, then about 1 second of protection |
| Big boss attacks | 2 damage, always with a clear warning first |
| Checkpoints | 2 or 3 beacons per level, and one just outside the arena in a boss level. Touching one saves your place and refills your health. Enemy shots fizzle out around the last one you lit. |
| Falling in a pit, or 0 health | Back to the last beacon with full health, with unlimited retries. The clock keeps running, and the no-damage medal is lost. |
| Failing often | After 4 failed tries from the same beacon you get 1 extra health, and after 8 you get 2, until the next beacon |
| Leaving a level | Beacons are forgotten; coins are kept |
| Coins | Yours to spend the moment you pick them up, and kept even if you fail the level |
| Secret boxes | 3 purple boxes in every level. Two basic shots break one, or a fall from a high ledge. Each holds 1 secret coin. |
| Secret coins | Bounce out of the box and fly to you when you are close. Each counts once and is kept even if you fail the level. If a box or its coin falls into a pit, the box comes back where it started. |
| Repair cells | Restore 1 health; placed sparingly. Every level in Stages 2 to 4 has at least one, except 4-6, 4-7 and 4-8. |

Every level starts in a small, safe, well-lit shelter. In Level 1 of Stage 1 it is the cave where the robot wakes up.

Robots behind a beacon stay gone after a retry, so nothing sneaks up on you there.

## 4. Controls

| Action | Desktop | Phone | Gamepad |
|---|---|---|---|
| Move | Arrow keys or A/D | Left/right buttons | Stick or D-pad |
| Jump (hold to go higher) | Space | Jump button | A |
| Fire | X or J | Fire button | X |
| Dash, once bought | Shift | Dash button appears | B |
| Orbital strike, once bought | C or K | Strike button appears | Y |
| Open or close the shop | Click the shop icon, or Tab | Tap the shop icon | Start |

Double jump, wall jump and hover all use the Jump button, so buying them doesn't crowd the phone screen.

## 5. Physics

**The robot** has real momentum and gravity but is tuned for control. That includes short and high jumps, a brief grace period when you run off a ledge, and early jump presses that still count when you land.

**Moving platforms** carry you, and you keep their speed when you jump off. Types: sideways, vertical, looping, crumbling and falling.

**Props** such as crates, barrels, scrap and wrecked robots tumble, stack and react to your shots.

**Two rules keep this fair:**
- No level ever *requires* a loose prop to land in a particular place.
- Every level can be finished with the starting robot, with nothing bought.

**Secret boxes** are props too: they fall, roll, stack and can be pushed or stood on. You never need one to finish a level.

Combining precise movement with tumbling props is the biggest technical risk, so the demo has to prove it.

## 6. Stages

Every level in a stage adds something new, then mixes it with what came before. Robots also react faster and shoot more often from level to level.

How each stage ends:

| Stage | Level 9 | Level 10 |
|---|---|---|
| 1, 2 and 3 | Regular level | Boss, with no cutscene |
| 4 | Final boss | Escape cutscene only |

### Stage 1, level by level

| Level | Name | New enemies | New obstacles |
|---|---|---|---|
| 1-1 | First Light | Patroller (5 health) | Pits, a moving platform |
| 1-2 | Rootworks | Hopper (5) | Spikes, lifts, springs |
| 1-3 | The Old Pumps | Turret (10) | Steam vents, moving floors |
| 1-4 | Spore Hollow | Rock bat (5), roof spider (5) | Crumbling slabs |
| 1-5 | Hanging Teeth | Mortar (10), fires over walls | Falling stalactites, explosive barrels |
| 1-6 | Clockwork Deep | Guard (10), shoots twice | Spinning hot chains, wheel platforms |
| 1-7 | The Buried Engine | Mole (5), hides underground | Crushers |
| 1-8 | Cave-In | Rammer (15), shots bounce off its front | A collapsing tunnel you must outrun |
| 1-9 | No Way Back | Splitter (10), breaks into two | A longer, faster collapse, and everything so far |
| 1-10 | The Digger | Boss (150) | Falling rocks |

### Stage 2, level by level

| Level | Name | New enemies | New obstacles |
|---|---|---|---|
| 2-1 | Open Sky | Drone (10), drops bombs | Toxic waste |
| 2-2 | Sinking Sands | Leaper (5), hides in waste and sand | Quicksand |
| 2-3 | Whistling Ridge | | Steady wind and gusts, shown by windsocks |
| 2-4 | Hook Canyon | Walking bomb (5) | Swinging crane hooks |
| 2-5 | Tire Fields | Shield-bot (15), only its back can be hit | Rolling and bouncing tires |
| 2-6 | The Big Pull | | Magnets that lift you, carry you or pull you into spikes |
| 2-7 | Scrap Press | Torcher (10), breathes fire | Crushers over moving floors, out in the scrapyard |
| 2-8 | Sandstorm | | A storm that helps or fights your jumps |
| 2-9 | Eye of the Storm | Carrier (15), drops walking bombs | Everything so far, in a stronger storm |
| 2-10 | Magnet King | Boss (250) | Thrown scrap, slams and shock waves |

Robots from Stage 1 return throughout.

### Stage 3, level by level

| Level | Name | New enemies | New obstacles |
|---|---|---|---|
| 3-1 | Slippery Streets | Skater (15), builds up speed and slides past you | Slippery ice |
| 3-2 | Thin Ice | Sleeper (10), a frozen robot that wakes as you pass | Thin ice that cracks, freezing water, icicles |
| 3-3 | Sniper Avenue | Sniper (15), its red line stops moving just before it fires | Ice walls you shoot through |
| 3-4 | The Deep Freeze | Cryo-bot (10), its cold breath slows you | Frost jets |
| 3-5 | Pendulum Hall | Snowball pitcher (10), its snowballs bounce | Swinging pendulums |
| 3-6 | Freeze and Thaw | | Bridges that melt and freeze again |
| 3-7 | Hall of Mirrors | Prism (10), sends shots back until it opens | Everything so far, in tighter spots |
| 3-8 | Avalanche | | An avalanche you must outrun |
| 3-9 | Whiteout | | A blizzard that also pushes you along the ice |
| 3-10 | Frost Warden | Boss (350) | A floor that breaks away and freezes over |

Freezing water, frost jets and cold breath deal 1 damage and slow you for about 2 seconds. Robots from the first two stages return throughout.

### Stage 4, level by level

| Level | Name | New enemies | New obstacles |
|---|---|---|---|
| 4-1 | Perimeter | Elite guard (20), shoots low, then from a jump | Lasers that blink before they fire |
| 4-2 | Lockdown | Missile launcher (15), its missiles follow you and can be shot down | Steel doors, opened for a few seconds by shooting a target |
| 4-3 | Fuel Lines | Repair-bot (10), heals the others | Floors that go live |
| 4-4 | Engine Test | | Rocket engine blasts; hide in dips in the floor |
| 4-5 | Flight Deck | Jet trooper (15), changes height | Lasers that sweep up and down |
| 4-6 | The Tower | Stalker (15), almost invisible until it strikes | The first climbing level |
| 4-7 | Falling Cargo | | Crates that drop from hatches |
| 4-8 | T-Minus Zero | | Engine fire that climbs the tower behind you |
| 4-9 | The Gatekeeper | Boss (500) | An electric floor in the last phase |
| 4-10 | The Escape | | The ending: nothing to play |

Robots from the first three stages return throughout. In the tower, falling through a hole costs you the climb, not a retry.

### All stages

| Stage | Look | New hazards | New enemies | Twist in the later levels |
|---|---|---|---|---|
| 1. Caves | Lit caverns, roots, buried machines | See the table above | See the table above | Collapsing tunnels |
| 2. Toxic desert and scrapyards | Orange haze, dunes, scrap mountains | See the table above | See the table above | Sandstorms that push your jumps |
| 3. Frozen ruins | Blue-white city under ice | See the table above | See the table above | Whole platforms that freeze and thaw |
| 4. Launch site | Floodlights, gantries, a rocket on the horizon | See the table above | See the table above | Climbing levels up the launch tower |

### Bosses

| Level | Boss | The fight |
|---|---|---|
| 1-10 | **The Digger** (150 health), a mining machine | Charges and drops rocks. Bait it into a wall to expose its core. |
| 2-10 | **Magnet King** (250), a scrapyard crane | Pulls crates and scrap across the arena and throws scrap at you, then drops on you. Dodge the drop, then shoot it while it is stuck to the metal floor. From half health it also pulls you, drops twice and sends waves along the floor. |
| 3-10 | **Frost Warden** (350), a frozen security robot | Its breath turns the floor to ice, and every leap smashes the panel it stood on, so safe ground keeps shrinking. Break its ice armor to open its core, then hit the core until it freezes over again. From half health it leaps more often and its armor is thicker. |
| 4-9 | **The Gatekeeper** (500), guardian of the rocket | Phase 1: it fires low and high shots, then charges like the Digger; make it hit a wall. Phase 2: it takes off, fires homing missiles and drops on you like the Magnet King. Phase 3: it does all of that while half the floor goes live at a time, by turns. After each crash or drop its doors spring open, and only then do shots hurt it. The orbital strike always does. The countdown over the fight follows its health, so time never runs out. |

### The ending (level 4-10)

Beating The Gatekeeper in level 4-9 unlocks level 4-10, which is all cutscene with nothing to play. The robot boards, the rocket launches, and the ruined Earth shrinks away. After a quiet drift through space, a green planet appears. The robot lands and steps out, followed by the credits, with your own totals. It lasts about two minutes. Two presses skip to the credits, and it can be watched again from the level select.

## 7. Shop

A small shop icon stays in the top right corner of the screen during play. Click or tap it to open the shop at any time, even in the middle of a boss fight.

- The shop never opens by itself. Finishing a level or beating a boss takes you straight to the next level.
- The game pauses while you shop. Closing it returns you to the same spot, with a short countdown before the action resumes.
- Anything you buy works immediately.

There are 195 coins in the game and everything costs 191 in total, so a dedicated player can own it all. Along the way, what to buy first is a real choice.

| Group | Item | Coins |
|---|---|---|
| **Gun** (76) | Rapid fire I / II | 5 / 10 |
| | Damage I (5 to 8) / II (8 to 12) | 8 / 18 |
| | Charged shot: stop firing for a moment, and the next shot hits 3 times as hard | 10 |
| | Piercing shot | 10 |
| | Spread shot | 15 |
| **Movement** (35) | Hover | 5 |
| | Dash | 8 |
| | Wall jump: push against a wall to slide, then jump off it | 10 |
| | Double jump | 12 |
| **Defense** (30) | Extra health I / II (up to 7) | 5 / 10 |
| | Pit rescue, saves you from one pit or quicksand per try | 5 |
| | Shield, blocks one hit and then recharges | 10 |
| **Special** (25) | Orbital strike: a beam from the sky onto the nearest robot ahead, or the boss. 40 damage (25 to a boss), every 12 seconds | 25 |
| **Skins** (25) | Rust, Moss | 3 each |
| | Frostbite | 5 |
| | Neon, Gold | 7 each |

Level II of an upgrade needs level I first.

Coins are earned only by playing. There are no real-money purchases.

### Secret skins

Secret coins are a second currency, and only secret skins cost them. Each skin has its own ability, which works while you wear it, so you choose one at a time. Until you buy a skin, the shop shows only its shadow, its price and a riddle.

| Skin | Secret coins | Ability |
|---|---|---|
| Lodestone | 3 | Coins fly to you, even through walls |
| Moonwalker | 5 | Lighter: jumps higher and falls slower |
| Hunter | 6 | Shots curve towards enemies |
| Salvager | 7 | Every 4 robots you beat repair 1 health |
| Phoenix | 9 | At 0 health, rise again with 3, once per try. It does not save you from pits. |
| Nomad | 8 | Wind, quicksand and moving floors can't shift you |
| Hazmat | 10 | Toxic waste and steam don't hurt you |
| Volt | 12 | Each hit sparks over to the nearest robot |
| Thermal | 8 | Never slips on ice, and cold water and frost don't hurt you |
| Stomper | 10 | Landing on a robot bounces you up and deals 10 damage |
| Glacier | 12 | Shots freeze robots in place for a moment |
| Rebound | 8 | Shots bounce off walls, twice |
| Phantom | 9 | Robots notice you only at half the distance |
| Nova | 10 | Getting hit sets off a blast: 15 damage all around |

The game has 117 secret coins, exactly the price of all fourteen.

## 8. Art

- 16-bit pixel art with 16-pixel tiles, scaled up crisply to fit any screen
- Three or four background layers that scroll at different speeds
- A distinct color palette per stage, so each one is recognizable at a glance
- The robot has clear animations for standing, running, jumping, firing, getting hurt and celebrating
- Arcade impact: muzzle flashes, sparks, debris, a brief freeze on big hits, and light screen shake that can be turned off
- An arcade-style title screen with a "Press Start" prompt

## 9. Music and sound

All audio is generated live in code, so there are no audio files to download or license.

**The music changes in three ways:**
- **By stage:** Caves have low drones and drips. The desert has wind and rusty metal. The ice has glassy, brittle tones. The launch site has alarms and an engine-like pulse.
- **By level:** each level in a stage raises the tension with new layers, a faster pulse and more dissonance. No two levels sound identical.
- **By moment:** a heartbeat pulse grows when enemies are near or your health is low, then eases when you are safe. Bosses get a driving version.

The uneasy harmony never resolves until the ending, when the new planet brings the first warm, settled chord.

**Sound effects:**
- **Robot:** footsteps, jump, land, dash, hurt, defeat, falling in a pit
- **Weapon:** shot, hit on metal, hit on a wall, charge-up, orbital strike
- **Enemies:** alert, shot, hit, explosion
- **World:** coin, secret box, secret coin, repair cell, moving platform hum, crumbling platform, crate impacts, level exit
- **Bosses and shop:** boss warning, boss hit, boss defeat, purchase, not enough coins, new skin

## 10. Reasons to keep playing

- Three medals per level: all coins, no damage, and beating a target time. They are for pride and don't give coins.
- Best times saved for every level
- Three secret boxes in every level, and secret skins to unlock with them
- Quick retries: back at the last beacon in about a second
- A new enemy, obstacle or combination in every level

## 11. How it will be built

- **Tools:** the Phaser game engine with TypeScript. I will check details against its current documentation when building.
- **Movement:** a custom controller for the robot, enemies and platforms, with a separate physics simulation for loose props.
- **Consistent speed:** the game runs at the same speed on 60 Hz and 120 Hz screens.
- **Levels:** stored as data files, separate from the game code. An automatic check confirms that every required gap can be cleared by the starting robot.
- **Saving:** automatic, on the device, plus the backup code from section 2. Phone browsers can clear saved data for sites you haven't used in a while, so the code also protects against that.

**What phone browsers limit:**
- Sound can start only after a tap, so the title screen asks for one.
- A web app can't always force landscape, so upright phones see a "rotate your device" message.
- Fullscreen is limited on iPhone. Adding the game to the Home Screen gives the best view.

**What helps on phones:**
- The whole game is a download of about 0.6 MB. After one visit it also starts without a connection.
- It can be added to the Home Screen, with its own icon and a full-screen view.
- Backgrounds of other levels are freed, because phones close pages that hold too many pictures.

## 11b. Where it is hosted

GitHub Pages, at https://benkohcc.github.io/robot-escape/. It is free, needs no new account and has no ads. The public repository benkohcc/robot-escape holds the source code. Every push to it is tested, built and published automatically, and a failed test keeps the old version online. `npm run launch "What changed"` does the whole thing in one step.

## 12. Build order

| Step | What you get | What you decide |
|---|---|---|
| **1. Demo** (done) | 3 playable levels | Checkpoints added, stages cut to 10 levels, more variety |
| **2. Stage 1** (done) | All 10 cave levels, 10 kinds of enemy plus the boss | Secret boxes, coins and skins added |
| **3. Stage 2** (done) | All 10 desert and scrapyard levels, 6 new kinds of enemy plus the Magnet King | Does it feel different enough? |
| **4. Stage 3** (done) | All 10 frozen levels, 6 new kinds of enemy plus the Frost Warden | Is the difficulty right? |
| **5. Stage 4** (done) | 9 launch site levels, 5 new kinds of enemy, the Gatekeeper (4-9) and the ending cutscene (4-10) | Does the ending land? |
| **6. Polish** (done) | Difficulty measured and evened out, faster and lighter on phones, public launch on GitHub Pages | How it feels on your phone |

### What works in the shop now

Everything, including all fourteen secret skins.

### Every stage is ready for you when

- Every level can be finished from the start and from every beacon, with nothing bought
- Every secret coin can be won with nothing bought
- Nothing can hurt you in the first seconds after a retry
- Shots, damage, coins, saving and retries follow the rules above
- Props tumble without trapping the robot or blocking the way
- Every new enemy and obstacle has its own look, warning and sound
- It runs smoothly on your phone

## 13. Not included unless you ask

Multiplayer, online leaderboards, accounts, app store versions, a level editor and arcade cabinet hardware. Gamepad support is included, so a cabinet remains possible later.
