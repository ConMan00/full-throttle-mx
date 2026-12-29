# Credits: visual update

Based on [Full Throttle MX by ConMan00](https://github.com/ConMan00/full-throttle-mx), revision fc76621, December 27, 2026. The original Blender meshes and simulation remain the base. This build adds runtime parts, materials, graphics, lighting, scenery, rider posing and a photo camera. The repository owner controls distribution of the underlying game.

## Surface and environment art

These [Poly Haven assets are CC0](https://polyhaven.com/license). The files under assets are resized WebP versions. Albedo is normalized for track-specific tinting. The normal maps use the OpenGL convention. The sky panoramas are cropped from the tonemapped versions.

| File stem | Source |
|---|---|
| loam | [Brown Mud Dry](https://polyhaven.com/a/brown_mud_dry) |
| mud | [Brown Mud 03](https://polyhaven.com/a/brown_mud_03) |
| meadow | [Forest Ground 01](https://polyhaven.com/a/forrest_ground_01) |
| sand | [Gravelly Sand](https://polyhaven.com/a/gravelly_sand) |
| snow | [Snow 02](https://polyhaven.com/a/snow_02) |
| rock | [Rock Face 03](https://polyhaven.com/a/rock_face_03) |
| floor | [Concrete Floor 02](https://polyhaven.com/a/concrete_floor_02) |
| sky | [Kloofendal 48d Partly Cloudy (Pure Sky)](https://polyhaven.com/a/kloofendal_48d_partly_cloudy_puresky) |
| alps | [Alps Field](https://polyhaven.com/a/alps_field) |

## Code and type

[Three.js r170](https://github.com/mrdoob/three.js/tree/r170), including GLTFLoader, is MIT licensed. [Barlow and Barlow Condensed](https://github.com/jpt/barlow) by Jeremy Tribby and contributors use the SIL Open Font License 1.1. The portable build includes these licenses in the credits element.

## Sound effects

The engines are now synthesized live by `src/49_engine.js`. The other effects still come from the bank below.

The motorcycle, mechanical, tire, weather and crowd effects in `assets/motocross.ogg` were created for this game with OpenAI Sound. The edited bank contains 21 regions. Processing included filtering, pitch and cycle alignment, crossfades and level adjustment. The sounds approximate the engine classes in the game. Web Audio adds combustion pulses, electric harmonics, mechanical impacts, spatial positioning and venue reflections at runtime.

## Visual references

The conifers are an original implementation informed by Breakline's Ridgeline vegetation technique. The game keeps its own characters, fictional sponsors, and track layouts. Racing, customization and weather references included [MXL](https://mxlife.wiki/guides/mxl-how-to-play/), [MX Bikes](https://www.mx-bikes.com/), [MX Zero](https://www.roblox.com/games/75812943949665/Mx-Zero) and [Dirt Bike Unchained](https://play.google.com/store/apps/details?id=com.redbull.moto). No assets from those games are included.
