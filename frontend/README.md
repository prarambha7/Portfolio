# Prarambha Khadka portfolio

The site uses Vite, React, TypeScript and Three.js. The contact form posts to a separate Express app in `../backend`.

## Run locally

From `frontend`, run `npm ci` and `npm run dev`. The portfolio works without a database. The contact form needs the Express API to save messages.

For the API, open a second terminal in `backend`, run `npm ci`, and set `MONGO_URI` in your local `.env` before running `npm start`. The example uses a local MongoDB server. Both apps include a safe `.env.example` to copy if a local file is missing.

## Deployment

Run `npm run build` in `frontend` and serve `dist`. Configure the host to serve `index.html` on direct visits to `/projects` and `/contact`.

- Set `VITE_API_URL` at build time to the API origin. A trailing `/api` also works. Leave it unset for a same-origin deployment that routes `/api` to Express.
- Set the backend's `FRONTEND_URL` to the exact site origin, without a trailing slash. Set `MONGO_URI` in the backend's private environment.
- Only public values belong in `VITE_` variables. Replace any credentials previously committed to Git at their provider and update local and hosted settings. Ignore rules only protect future changes.

## Projects

Edit `src/projects.ts` for project details. The home page lists every project, using its `kind` as the short description. Set `offline: true` when a site is down to hide its link, and remove it when the site is back. The thumbnails are in `public/work`. The MotoCore dashboard and mobile previews come from [MotoCore](https://www.motocoreerp.com/).

## The valley

Every page sits in front of one 3D scene of the Khumbu valley, with Everest, Lhotse and Ama Dablam. The shapes come from real elevation data. Heights are stretched by 1.3, and the fine rock detail is added noise.

- `src/scene/views.ts` sets where the camera stands and the time of day. Give any element `data-view="name"` and the camera flies there as that element reaches the middle of the window.
- `src/scene/khumbu.ts` loads the scene and moves the camera. While `npm run dev` is running, call `khumbu([x, y, z, lookX, lookY, lookZ, dawn, fieldOfView])` in the console to try a view, and `khumbu(null)` to let go.
- `src/scene/shaders.ts` holds the sky, light, clouds, snow and flags.
- `src/scene/Backdrop.tsx` shows a still picture first. The still stays if the visitor prefers reduced motion or the browser lacks WebGL 2.

### Rebuild the models

The browser uses the finished files in `public/khumbu`. To rebuild them with Blender 4.5, run these in `frontend`. The terrain takes several minutes and uses every CPU core.

```sh
blender --background --factory-startup --python-exit-code 1 --python art/khumbu/terrain.py
blender --background --factory-startup --python-exit-code 1 --python art/khumbu/flags.py
```

Add `-- --draft --out some/folder` to the first command for a rough build in about fifteen seconds. The Microsoft Store version of Blender is started with `blender-launcher` instead of `blender`, and prints nothing while it works.

If the scene changes, take new stills for `night.webp`, `night-tall.webp`, `dawn.webp` and `dawn-tall.webp` in the same folder.

### Credits

`art/khumbu/elevation.png` is made of [Terrain Tiles](https://registry.opendata.aws/terrain-tiles/). For Nepal they use SRTM data, courtesy of the U.S. Geological Survey. The footer carries this credit, so keep it there. The typeface is [Anek](https://github.com/EkType/Anek), under the SIL Open Font License.

## Previous design

`art/previous-design` is a copy of the earlier light design with the retro computer. It isn't part of the build. To go back, copy its `src` and `index.html` over the ones here, copy `public/computer` into `public`, copy its `package.json` over this one and run `npm install`. Delete the folder once you no longer want it.
