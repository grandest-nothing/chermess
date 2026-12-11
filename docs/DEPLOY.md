# Deploying to Vercel

The web build is a static single-page export.

## One-time local setup
1. Use Node 22.13 or newer on the 22 line (or 24.3+). Expo SDK 58 tooling requires it.
2. Run `npm install`, then `npx expo install --fix` so every Expo package matches the SDK, then `npx expo-doctor@latest`.
3. Commit package.json and package-lock.json.
4. Run `npm run build:web` and confirm dist/ is created.

## Vercel project
- Import the GitHub repo. Framework preset: Other.
- Build command: `npx expo export -p web` (already in vercel.json).
- Output directory: `dist` (already in vercel.json).
- Node.js version: 22.x (also set in package.json engines).
- Every push to main creates a production deploy and every other branch creates a preview.

## Notes
- app.json sets web output to single, which gives a static SPA. SDK 58 defaults Expo Router to server output when it is not set, so keep this setting.
- vercel.json rewrites every route to index.html so deep links such as /play work after a refresh.
- .npmrc sets legacy-peer-deps to avoid peer dependency conflicts during install.
- Reanimated animations and SVG pieces run on web. Haptics will be skipped there.
