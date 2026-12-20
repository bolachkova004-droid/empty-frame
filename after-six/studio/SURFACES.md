# After Six · Three.js r180

## Texture sources

Poly Haven CC0 materials, converted to WebP for local delivery.

- [Dark Wood](https://polyhaven.com/a/dark_wood) by Dario Barresi, Dimitrios Savva and Rico Cilliers. The cherry set uses the 1K diffuse, OpenGL normal, displacement and roughness maps.
- [Leather Red 03](https://polyhaven.com/a/leather_red_03) by Rob Tuytel. The leather set uses coll1, OpenGL normal, displacement and roughness. The neutral base receives the upholstery colour in the shader.

Only the base map uses sRGB. For each material the normal map is tangent-space +Y. The linear relief map packs height into red and roughness into green. Normals and height contrast are adjusted to preserve the grain on small screens. These channels are custom and do not follow the standard ORM layout.

## Authoring

Run salon.py in Blender to rebuild booth.glb. Run finish_booth.py on the resulting scene with an output path following -- to make the packed Blender look-development file. Keep the GLB geometry and names stable. The game applies its own box projection and loads one shared set of textures across locations.

Build from source.mjs with Three.js 0.180.0 and esbuild. The scene uses ACES tone mapping, a small HDR lighting environment, one directional shadow map, hand contact shading, geometry decals and one active reflected plane. The window reflection is active in the window view. Depth and normal detail fade to a cheaper sample at distance. A slower device lowers its drawing buffer resolution and shadow and reflection refresh rates. Devices without renderable floating point colour keep direct lighting and skip the HDR environment and reflected plane.

## Development references

- [Materials and lighting](https://github.com/gamedev-skills/awesome-gamedev-agent-skills/tree/main/skills/web-engines/threejs-materials-lighting)
- [Three.js visual review and profiling](https://github.com/majidmanzarpour/threejs-game-skills)
- [Blender PBR and game optimization](https://github.com/EL4CTEO/blender-skills)

Compare the same camera and resolution. Include the shadow and reflection passes when measuring geometry. Keep the diagnostic build outside the deployed bundle.
