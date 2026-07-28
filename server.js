const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs/promises');
const crypto = require('crypto');

const app = express();
const PORT = process.env.PORT || 3000;

const DATA_FILE = path.join(__dirname, 'data', 'pins.json');
const IMAGES_DIR = path.join(__dirname, 'images');

app.use(cors());
app.use(express.json({ limit: '2mb' }));
app.use(express.static(path.join(__dirname, 'public')));
app.use('/images', express.static(IMAGES_DIR));
app.use('/bookmarklet', express.static(path.join(__dirname, 'bookmarklet')));

async function readPins() {
  try {
    const raw = await fs.readFile(DATA_FILE, 'utf-8');
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

async function writePins(pins) {
  await fs.writeFile(DATA_FILE, JSON.stringify(pins, null, 2));
}

const EXT_BY_CONTENT_TYPE = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/gif': '.gif',
  'image/webp': '.webp',
  'image/svg+xml': '.svg',
  'image/avif': '.avif',
};

function slugify(text) {
  return (
    text
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '')
      .slice(0, 60) || 'pin'
  );
}

app.get('/api/pins', async (req, res) => {
  const pins = await readPins();
  res.json(pins.sort((a, b) => b.createdAt - a.createdAt));
});

app.post('/api/pin', async (req, res) => {
  const { src, title, description, link } = req.body || {};
  if (!src || typeof src !== 'string') {
    return res.status(400).json({ error: 'Missing image src' });
  }

  let parsedUrl;
  try {
    parsedUrl = new URL(src);
  } catch {
    return res.status(400).json({ error: 'Invalid image URL' });
  }
  if (!['http:', 'https:'].includes(parsedUrl.protocol)) {
    return res.status(400).json({ error: 'Only http(s) image URLs are supported' });
  }

  try {
    const response = await fetch(parsedUrl, {
      headers: { 'User-Agent': 'Mozilla/5.0 MoodyPins/1.0' },
    });
    if (!response.ok) throw new Error(`Fetch failed: ${response.status}`);
    const contentType = (response.headers.get('content-type') || 'image/jpeg').split(';')[0].trim();
    if (!contentType.startsWith('image/')) throw new Error('URL did not point to an image');
    const buffer = Buffer.from(await response.arrayBuffer());

    const ext = EXT_BY_CONTENT_TYPE[contentType] || '.jpg';
    const id = crypto.randomUUID();
    const filename = `${slugify(title || 'pin')}-${id.slice(0, 8)}${ext}`;
    await fs.mkdir(IMAGES_DIR, { recursive: true });
    await fs.writeFile(path.join(IMAGES_DIR, filename), buffer);

    const pins = await readPins();
    const pin = {
      id,
      filename,
      title: title || '',
      description: description || '',
      link: link || src,
      createdAt: Date.now(),
    };
    pins.push(pin);
    await fs.mkdir(path.dirname(DATA_FILE), { recursive: true });
    await writePins(pins);

    res.status(201).json(pin);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/pin/:id', async (req, res) => {
  const pins = await readPins();
  const idx = pins.findIndex((p) => p.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Not found' });
  const [pin] = pins.splice(idx, 1);
  await writePins(pins);
  fs.unlink(path.join(IMAGES_DIR, pin.filename)).catch(() => {});
  res.json({ ok: true });
});

app.listen(PORT, () => {
  console.log(`MoodyPins running at http://localhost:${PORT}`);
});
