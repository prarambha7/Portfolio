# Prarambha Khadka portfolio

The site uses Vite, React, TypeScript and Three.js. The contact form posts to a separate Express app in `../backend`.

## Run locally

From `frontend`, run `npm ci` and `npm run dev`. The portfolio works without a database. The contact form needs the Express API to save messages.

For the API, open a second terminal in `backend`, run `npm ci`, and set `MONGO_URI` in your local `.env` before running `npm start`. The example uses a local MongoDB server. Both apps include a safe `.env.example` to copy if a local file is missing.

## Deployment

Run `npm run build` in `frontend` and serve `dist`. On Netlify, `public/_redirects` serves the app on direct visits to `/projects` and `/contact`. Other hosts need the same rule.

- Set `VITE_API_URL` at build time to the API origin. A trailing `/api` also works. Leave it unset for a same-origin deployment that routes `/api` to Express.
- Set the backend's `FRONTEND_URL` to the exact site origin, without a trailing slash. Set `MONGO_URI` in the backend's private environment.
- Only public values belong in `VITE_` variables. Replace any credentials previously committed to Git at their provider and update local and hosted settings. Ignore rules only protect future changes.

## Projects

Edit `src/projects.ts` for project details. The home page features projects with a `preview` and uses `kind` as the short description. Each card opens `/projects#project-ID` with its details expanded. The archive at `/projects` includes every project. Set `offline: true` when a site is down to hide its link, and remove it when the site is back. The thumbnails are in `public/work`. The MotoCore dashboard and mobile previews come from [MotoCore](https://www.motocoreerp.com/).

## Lalitpur from sunset to night

The Three.js city is an original, stylized interpretation of Patan Durbar Square. Scroll from the introduction to the closing section to see the sun set and stars appear. Select **Explore Lalitpur** to fly over the rooftops. Close it with Escape or the Close button. Use the pause button to stop the animation in either view.

- `src/scene/patan.ts` builds the temples, stepped stone galleries and surrounding streets as a single indexed mesh. The building layout is artistic.
- `src/scene/lalitpur.ts` animates the camera and renders the city, lanterns and floating dust. When the browser reports a major performance caveat, it caches the buildings between camera moves.
- `src/scene/views.ts` sets the camera position and lighting for each `data-view` element. On the dev server, try `lalitpur([x, y, z, lookX, lookY, lookZ, dusk, fieldOfView])` in the console and use `lalitpur(null)` to resume.
- `src/scene/shaders.ts` shades the roofs, carved windows, sky and lanterns.
- `src/scene/pigeons.ts` models two flocks of pigeons and animates their flight and wingbeats in a single draw call.
- `src/pages/Contact.tsx` sends the name, email and message to the existing endpoint. The stamp is drawn in `src/components/PatanStamp.tsx`.

### Still images

`src/scene/Backdrop.tsx` shows a still while WebGL loads and keeps it for reduced motion or unavailable WebGL 2. To refresh the stills, start the Vite dev server and open `/art/lalitpur/poster.html?sunset` for the opening, `?night` for the closing and archive, and `?dusk` for the contact page. Render each view once in landscape and once in portrait. Save the WebP images to `public/lalitpur` using the view name, adding `-tall` for portrait (e.g. `sunset.webp` and `sunset-tall.webp`).

The site serves Inter, IBM Plex Mono and Anek locally through Fontsource under the SIL Open Font License.

The retired valley assets are archived in `art/khumbu/baked`. The original elevation data in `art/khumbu/elevation.png` came from [Terrain Tiles](https://registry.opendata.aws/terrain-tiles/), using SRTM data courtesy of the U.S. Geological Survey.

## Previous design

`art/previous-design` is a copy of the earlier light design with the retro computer. It isn't part of the build. To go back, copy its `src` and `index.html` over the ones here, copy `public/computer` into `public`, copy its `package.json` over this one and run `npm install`. Delete the folder once you no longer want it.
