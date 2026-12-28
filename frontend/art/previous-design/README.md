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

## Projects and artwork

Edit `src/projects.ts` for project details. Set `preview.onHome` to include a project in Selected work. The thumbnails are in `public/work`. The MotoCore dashboard and mobile previews come from [MotoCore](https://www.motocoreerp.com/).

The browser uses the finished assets in `public/computer`. To rebuild the model, its animations and the baked lighting with Blender 4.5, run the following in `frontend`. A full build uses every CPU core for a few minutes.

```sh
blender --background --factory-startup --python-exit-code 1 --python art/computer.py
```

Add `-- --draft --out some/folder` for a rough build in about ten seconds that leaves the site's assets alone. The Microsoft Store version of Blender is started with `blender-launcher` instead of `blender`, and prints nothing while it works.

The script writes three files. `computer.glb` holds the parts and two animation clips, `Insert` for the floppy and `Open` for taking the computer apart. `studio.webp` lights the case and `inside.webp` lights the hardware in it.

`src/components/computerScene.ts` draws everything on one canvas pinned behind the home page.

- `STACK` and `WORK` set the camera for each stop. They pair up in order with the `data-stop` elements in `src/pages/Home.tsx`.
- The start-up sequence is in `runBoot`, and the CRT shader is in `crt`.
- With reduced motion, or without WebGL 2, the page drops the scroll sequence and shows the projects as cards.

If you change the model or the hero pose, refresh the transparent `poster.webp`. Turn on reduced motion and capture the canvas, cropped to the `.computer` element. The poster appears while the scene loads and on devices without WebGL 2.
