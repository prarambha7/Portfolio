# Prarambha Khadka portfolio

The site uses Vite, React, TypeScript and Three.js. The contact form posts to a separate Express app in `../backend`.

## Run locally

With Node.js 24, run `npm ci` and `npm run dev` from `frontend`. The portfolio works without a database. The contact form needs the Express API to save messages.

For the API, open a second terminal in `backend`, run `npm ci`, and set `MONGO_URI` in your local `.env` before running `npm start`. The example uses a local MongoDB server. Both apps include a safe `.env.example` to copy if a local file is missing.

## Deployment

Run `npm run build` in `frontend` and serve `dist`. The build renders HTML for `/`, `/projects/` and `/contact/` and generates `robots.txt`, `sitemap.xml` and a custom `404.html`. Configure the host to serve each directory's index and return HTTP 404 for missing paths. The Netlify rule is in `public/_redirects`.

`src/seo.tsx` holds the production origin, search titles, descriptions and structured data. The share card lives at `public/portfolio.jpg` (1200 × 630). `src/prerender.tsx` uses the same React pages as the browser. The build uses Node for this step and the published site only needs static hosting.

- Set `VITE_API_URL` at build time to the API origin. A trailing `/api` also works. Leave it unset for a same-origin deployment that routes `/api` to Express.
- Set the backend's `FRONTEND_URL` to the exact site origin, without a trailing slash. Set `MONGO_URI` in the backend's private environment.
- Only public values belong in `VITE_` variables. Replace any credentials previously committed to Git at their provider and update local and hosted settings. Ignore rules only protect future changes.

## Projects

Edit `src/projects.ts` for project details. The home page features projects with a `preview` and uses `kind` as the short description. Each card opens `/projects/#project-ID` with its details expanded. The archive at `/projects/` includes every project. Set `offline: true` when a site is down to hide its link, and remove it when the site is back. The thumbnails are in `public/work`. The MotoCore dashboard and mobile previews come from [MotoCore](https://www.motocoreerp.com/).

## Lalitpur in daylight, at sunset and at night

The Three.js city is an original, stylized interpretation of Patan Durbar Square. The default Sunset theme changes from late afternoon to a starry night as you scroll. The header also offers Day and Night and saves the visitor’s choice locally. Select **Explore Lalitpur** to fly over the rooftops. Close it with Escape or the Close button. Use the pause button to stop the animation in either view.

- `src/scene/patan.ts` builds the temples, stepped stone galleries and surrounding streets as a single indexed mesh. The [Patan Palace Restoration Project](https://www.kvptnepal.org/project/patan-palace-restoration-project) provided a visual reference for the palace wings and the lane through the square. Building positions and scale are approximate.
- `src/scene/controller.ts` measures sections when layout changes and sends camera positions, theme and pointer updates to a dedicated worker. `src/scene/renderer.worker.ts` draws to an OffscreenCanvas so scene setup and rendering can run independently of page interactions.
- `src/scene/lalitpur.ts` animates the camera and renders the city, lanterns and floating dust. It renders two depth maps for sunlight and ambient shading at startup and after WebGL context restoration. The renderer adjusts resolution when frames run slowly. With software rendering or sustained slow frames, it caches the buildings and pedestrians, then pans across that view during the tour. The pigeons and lanterns keep animating in 3D. In this mode the renderer pauses during scroll and the home page fades to a still below the introduction.
- `src/scene/views.ts` sets the camera position and lighting for each `data-view` element. On the dev server, try `lalitpur([x, y, z, lookX, lookY, lookZ, dusk, fieldOfView])` in the console and use `lalitpur(null)` to resume.
- `src/scene/shaders.ts` shades the roofs, carved windows, sky and lanterns.
- `src/scene/pigeons.ts` models two flocks of pigeons and animates their flight and wingbeats in a single draw call.
- `src/pages/Contact.tsx` sends the name, email and message to the existing endpoint. The stamp is drawn in `src/components/PatanStamp.tsx`.
- `src/components/WhatsApp.tsx` defines the chat number for the intro, footer and contact page.
- `src/components/Music.tsx` shares a player between the header and the city tour. It loads **Californication** by Red Hot Chili Peppers from `public/audio/californication.mp3` on the first play request and loops across route and theme changes. Each fresh visit starts with music off.

### Still images

`src/scene/Backdrop.tsx` shows a still while WebGL loads and keeps it for reduced motion or unavailable WebGL 2, OffscreenCanvas or worker support. To refresh the stills, start the Vite dev server and open `/art/lalitpur/poster.html?sunset` for the opening, `?night` for the closing and archive, and `?dusk` for the contact page. Render each view once in landscape and once in portrait. Use `?sunset&day` for `day`, `?sunset&night` for `moon` and `?dusk&day` for `morning`. Save WebP images in `public/lalitpur`, adding `-tall` for portrait (e.g. `day.webp` and `day-tall.webp`).

The site serves Inter, IBM Plex Mono and Anek locally through Fontsource under the SIL Open Font License.

The decorative word प्रारम्भ uses a subset of Anek in `src/fonts/anek-prarambha.woff2`. If the word changes, regenerate the subset with FontTools from the installed Anek Devanagari variable font. Keep the full shaping features and the license in `public/fonts`.

The retired valley assets are archived in `art/khumbu/baked`. The original elevation data in `art/khumbu/elevation.png` came from [Terrain Tiles](https://registry.opendata.aws/terrain-tiles/), using SRTM data courtesy of the U.S. Geological Survey.

## Previous design

`art/previous-design` is a copy of the earlier light design with the retro computer. It isn't part of the build. To go back, copy its `src` and `index.html` over the ones here, copy `public/computer` into `public`, copy its `package.json` over this one and run `npm install`. Delete the folder once you no longer want it.
