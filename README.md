# moodypins

A tiny, self-hosted Pinterest-style moodboard. Browse any site, click "Pin"
on an image you like, and it gets downloaded into your own `images/` folder
with a title, description, and a link back to the source — all shown in a
Masonry layout on your own gallery page.

## How it works

- **`server.js`** — a small Express server that serves your gallery, saves
  pinned images to `images/`, and stores their metadata in `data/pins.json`.
- **`public/`** — the gallery page (`index.html` + `gallery.js`), rendered
  with [Masonry](https://masonry.desandro.com/).
- **`bookmarklet/pin.js`** — the script that runs on *any* webpage you visit.
  It overlays a "📌 Pin" button on every sufficiently large image; clicking
  one prompts for a title and description, then sends the image URL to your
  server to be downloaded and saved.

## Setup

```bash
npm install
npm start
```

The site runs at `http://localhost:3000`.

## Pinning images from any site

1. Open `http://localhost:3000` in your browser.
2. Drag the **"📌 Pin It"** button in the header to your bookmarks bar.
3. Go to any webpage with images you like.
4. Click the bookmarklet — pin buttons appear over eligible images.
5. Click "📌 Pin" on an image, enter a title and (optional) description.
6. The image is downloaded server-side into `images/`, recorded with its
   title, description, and the page URL you pinned it from, and it appears
   on your gallery immediately.

Click "Remove" on a card in the gallery to delete a pin and its file.

## Notes

- Images are fetched server-side, so pinning works even on pages that block
  direct client-side image downloads. Some sites with strict hotlink
  protection may still fail to fetch.
- All data lives locally in `images/` and `data/pins.json` — no database,
  no build step.
