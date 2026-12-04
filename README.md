# Hasmonean Coins — Ruler Identifier

Upload a photo of a Hasmonean coin. The app detects the paleo-Hebrew letters of its
inscription and predicts which ruler issued it: John Hyrcanus I, Judah Aristobulus I
or Alexander Jannaeus.

Vite, React 19, TypeScript and Tailwind CSS v4. Responsive for phone and desktop, with camera capture on mobile.

## How it works

1. **Letter detection.** The image is downscaled to 1280 px and sent to `/api/detect`,
   a small server proxy to the Roboflow model `hasmonean_coins_letter_detection/15`.
   The proxy keeps the API key off the client.
2. **Refinement.** Letters are sorted into Hebrew reading order. The user can exclude
   letters or raise the confidence filter.
3. **Ruler classification.** The original XGBoost model was exported to
   `src/data/ruler-model.json` and is evaluated **in the browser** (`src/lib/classifier.ts`).
   No Python is needed. `npm test` checks that the TypeScript port matches the Python model.

The three sample coins use cached detector output, so they work without an API key.

## Develop

```bash
npm install
cp .env.example .env   # add ROBOFLOW_API_KEY
npm run dev
```

`npm run dev` and `npm run preview` serve `/api/detect` through a Vite plugin (`server/vite-plugin.ts`).

## Deploy

- **Vercel:** works as is. `api/detect.ts` is the serverless function. Set `ROBOFLOW_API_KEY` in the project env.
- **Elsewhere:** serve `dist/` statically and route `POST /api/detect` to
  `handleDetect(request, apiKey)` from `server/detect.ts` (a standard Fetch API handler).

## Layout

```
src/lib/        detection client, Hebrew sorting, feature extraction, classifier
src/components/ UI (upload, coin viewer, result, letters, details)
src/data/       exported model + cached demo detections
server/         Roboflow proxy + Vite dev plugin
api/            Vercel function
```
