# mario-website-26

Minimal personal site — plain HTML/CSS, no framework.

## Local dev

```bash
npm install
npm run dev
```

Open the URL Vite prints (usually http://localhost:5173).

## Deploy

**GitHub Pages** — push the repo and enable Pages from the `main` branch root, or run `npm run build` and publish the `dist/` folder.

**Vercel** — import the repo; no config needed. Output directory is `dist` if you use the build step, or point Vercel at the repo root for zero-build static hosting.
