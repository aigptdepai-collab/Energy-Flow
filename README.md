# Energy Flow

An offline-first neon pipe-connection puzzle for Android and the web.

## Current milestone: playable prototype foundation

- Responsive dark-stone / neon game interface
- 7×6 puzzle board and rotatable conduits
- Live route tracing from source to goal
- Move counter, countdown timer, reset and hint affordance
- Service-worker caching foundation for offline web use
- Capacitor Android configuration
- GitHub Actions workflow for a debug APK artifact

## Development

Requirements: Node.js 20+

```bash
npm install
npm run dev
```

Open the local Vite URL shown in the terminal.

## Tests and production build

```bash
npm test
npm run build
```

## Android

The workflow creates the Android wrapper during CI:

```bash
npm run build
npx cap add android
npx cap sync android
cd android && ./gradlew assembleDebug
```

## Cloudflare Pages

- Build command: `npm run build`
- Build output directory: `dist`
- Framework preset: Vite

The installed game bundles its runtime assets locally. Internet is not required for gameplay after installation.


## Deploy to Cloudflare Pages

1. In Cloudflare, open **Workers & Pages → Create → Pages → Connect to Git**.
2. Select the `aigptdepai-collab/Energy-Flow` repository and the `main` branch.
3. Set the build command to `npm run build`.
4. Set the build output directory to `dist`.
5. Deploy. The included `wrangler.toml` records the Pages output directory for Wrangler-based workflows.

The Pages site is for browser preview and testing. The Android app bundles the built assets locally and does not require the Pages site or an internet connection to play.
