# AI Resume Parser (PWA)

## Run
    npm install && npm run build && npm start

Open http://localhost:3000. Ollama must be running (`ollama serve`) with the model set in `.env`.

## Installing as an app
- Chrome / Edge (desktop + Android): click **Install App** in the header, or the install icon in the address bar.
- iPhone / iPad: Safari -> Share -> Add to Home Screen.

## Important
- PWA install requires HTTPS (or localhost). To install from other devices, serve the app over HTTPS
  (deploy it, or use a dev tunnel / reverse proxy with a TLS certificate).
- The service worker only registers in production (build + start), not `npm run dev`.
- /api/* is never cached; parsing still needs the server and Ollama to be online.
- After changing static assets, bump CACHE_VERSION in public/sw.js.

## PWA files
app/manifest.ts, public/sw.js, public/offline.html, public/icons/*,
components/PwaRegister.tsx, components/InstallButton.tsx
(plus small edits in app/layout.tsx, app/page.tsx, next.config.mjs).
