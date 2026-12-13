# Accounts

Status: client side is ready, backend doesn't exist yet. Players start as a local guest; progress lives on the device.

## Client (`src/lib/auth/index.ts`, `app/settings.tsx`)
- `PROVIDERS`: apple, google, instagram.
- `availability(p)` says whether a provider can work on this device and build (env vars set, platform supported).
- `signIn(p)` runs the provider flow and stores a linked account in `state.accounts`.
- Apple: `expo-apple-authentication`, iOS only. Linked locally until the backend exists.
- Google / Instagram: `expo-auth-session` authorization-code flow; the code goes to the backend.
- `deleteRemoteAccount()` calls the backend, then Settings wipes local data.

## Backend contract (to build)
- `POST /auth/{provider}` body `{ code?, idToken?, redirectUri, codeVerifier? }` -> `{ id, email?, name? }` plus a session token.
- `GET /progress`, `PUT /progress` for syncing the saved state (merge rule: higher XP / union of completed nodes).
- `DELETE /account` deletes the user and all data (required by both stores).

## Store requirements
- Apple 4.8: any third-party login (Google, Instagram) requires offering Sign in with Apple on iOS. `ios.usesAppleSignIn` is set in app.json.
- Apple 5.1.1(v) and Google Play: in-app account deletion. Settings has "Delete account and data".
- Privacy policy and terms URLs are required before submission (placeholders in Settings).
- Google recommends a native sign-in library in a development build instead of the browser flow.
- Instagram login only works for business/creator accounts and needs Meta App Review. Facebook Login may be the better fit.
