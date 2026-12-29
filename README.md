# Full Throttle MX

A 3D motocross and supercross racing game that runs in the browser.

- 9 maps: stadium supercross, outdoor nationals, a snow track and an open free-ride park, with reversed and shuffled layouts
- 44 bikes: motocross, two-stroke, electric, supermoto and classics, each with its own tuning
- Custom graphics, helmets, suits, gloves, boots and protection
- Two lines in every turn: a quick inside berm and a bigger, safer one behind it
- One true-to-life way to ride: no steering, balance or braking help, and a rider whose weight and legs really move the bike
- Four levels of computer riders: Rookie, Amateur, Pro and Legend. They practise each track before the race and get no extra grip or speed
- Whips, scrubs, ruts, ragdoll crashes, championship, time attack and free ride
- Keyboard and mouse, PlayStation and Xbox controllers

## Play

Open `index.html` through a web server, or turn on GitHub Pages for this repository and use the page link. A desktop version of Chrome or Edge works best. An internet connection is needed to load three.js.

`index.html` does not work when opened straight from a folder, because browsers block it from loading `models.json`. For a file you can double-click or send to a friend, run `./build.sh` and use `dist/Full Throttle MX.html`.

## Default controls

| Action | Keyboard and mouse | PlayStation | Xbox |
|---|---|---|---|
| Throttle | W | R2 | RT |
| Brake | S | L2 | LT |
| Steer, whip in the air | A / D | Left stick | Left stick |
| Rider weight | Mouse or arrow keys | Right stick | Right stick |
| Preload a jump | Space | Cross | A |
| Clutch | Left Shift | L1 | LB |
| Shift up / down | E / Q | R1 / Square | RB / X |
| Camera | C | Triangle | Y |
| Reset to track | R | Create | View |
| Pause | Esc | Options | Menu |

Everything can be changed in **Controls and settings**.

## Project layout

| Path | What it is |
|---|---|
| `src/` | Game source: track generation, physics, world, models, sound, input, game loop, menus |
| `blender/` | Python scripts that build the bike and rider models in Blender |
| `tools/pack_models.py` | Packs the exported models into `models.json` |
| `build.sh` | Joins `src/` into `index.html` |

To rebuild the models, install Blender's Python module (`pip install bpy numpy`), then:

```bash
cd blender && python3 run_bike.py && python3 run_rider.py && cd ..
python3 tools/pack_models.py && ./build.sh
```

All bikes, brands, riders and tracks in the game are fictional.

## Racing with friends

Pick **Race with friends** on the main menu, create a room, and send the invite link. Up to 8 riders can join, and the host can add AI riders.

- Works in a browser on a computer. No account needed.
- Players connect straight to the host's browser (WebRTC). The free [PeerJS](https://peerjs.com) service helps them find each other. Because of that, players in a room can see each other's internet address, so share codes only with people you know.
- The room lasts as long as the host keeps the game open.
- Code: `src/75_net.js` (connection and race sync) and `src/82_rooms.js` (screens).

## Graphics and sound

The new look, sound and photo mode were made by a friend of the project and merged in from their build. Picture and sound sources are listed in [CREDITS.md](CREDITS.md), with licence texts in [LICENSES.txt](LICENSES.txt).

- `assets/`: ground, rock and sky pictures, fonts, and the sound bank
- `src/28_surfaces.js`: loads the pictures; `src/46_details.js`: extra bike and rider parts; `src/81_photo.js`: photo mode
- That build only came as one squashed file, so this source was recovered from it. Some small helper variables have short names.

## Engine sound and bikes

- `src/49_engine.js` makes the engine sound live. Each bike is a small working engine built from the real bike it is modelled on: bore, stroke, compression, power peaks, exhaust and airbox. Comments there say which numbers are published and which are estimates. No recordings are used for the engines.
- `tools/fit_engine_tone.mjs` lines each engine class up with the measured balance of real 125, 250 and 450 bikes. Run it after changing the engine model.
- `blender/bike.py`, `blender/rk.py` (shared running gear, engines and the RK) and `blender/brands.py` (every other brand) build the bike parts. Each brand has its own frame, tank, seat, fenders, number plate, swingarm and exhaust, and the electric and classic bikes have bodies of their own.
