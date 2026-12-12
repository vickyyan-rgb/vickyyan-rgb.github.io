# Vicky Yan portfolio — V2

Snapshot of the current local portfolio, saved on December 11, 2026.
The Flip case study was added on December 12, 2026, in the gallery slot that held Dance to Music.

This site is published to vickytongyan.com from `main` by
`.github/workflows/deploy-pages.yml`, which uploads these static files to GitHub Pages
as they are (no build step). `v2` holds the same content. The previous Next.js version
of the site remains in the history of `main`.

## Preview locally

With Node.js installed, run:

```sh
node server.mjs
```

Open http://127.0.0.1:3000/ in a browser to see the intro animation, or
http://127.0.0.1:3000/?instant=1 to skip it. Set `PORT` to use another port. On Windows,
double-click `start-preview.bat`, which serves the site on port 3001. This is the static HTML/CSS/JavaScript version of the portfolio;
no dependency installation or build step is required.

## Contents

- Current homepage and horizontal Design gallery interactions.
- Play V1, Play V2, About, resume, and project case studies, including NMDP, HyperSquare, and Flip.
- Local image, font, and video assets, plus retained interaction experiment pages.
- `snapshot-manifest.json`: SHA-256 checksums for every copied website file and
  the existing external media references.

Project images and videos that were previously linked from vickytongyan.com or
GitHub Releases are now bundled in `media/` as compressed copies (images at most
2000 px, videos 720p H.264 with fast start), so the preview works offline. The
original URLs remain recorded in the manifest. This snapshot does not
change those services. Debug screenshots, server logs, and extracted research
text files are omitted. Earlier application source remains in the `main` branch
and parent history; the previously archived animation remains on its archive branch.
