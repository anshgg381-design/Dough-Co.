import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { FALLBACK_INSTAGRAM_POSTS } from './js/data/instagram-data.js';
import { siteConfig } from './js/data/site-config.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = __dirname;
const PORT = Number.parseInt(process.env.PORT || '3000', 10);

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.pdf': 'application/pdf',
  '.jpeg': 'image/jpeg',
  '.jpg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8',
};

const CACHE_TTL_MS = 1000 * 60 * 60 * 12;
let cachedPlace = null;

function sendJson(res, status, payload, extraHeaders = {}) {
  const body = JSON.stringify(payload);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    ...extraHeaders,
  });
  res.end(body);
}

function formatRelativeTime(isoString) {
  if (!isoString) return 'recently';
  const past = new Date(isoString).getTime();
  if (Number.isNaN(past)) return 'recently';
  const diffDays = Math.floor((Date.now() - past) / (1000 * 60 * 60 * 24));
  if (diffDays <= 0) return 'today';
  if (diffDays === 1) return '1d ago';
  if (diffDays < 7) return `${diffDays}d ago`;
  const diffWeeks = Math.floor(diffDays / 7);
  if (diffWeeks < 5) return `${diffWeeks}w ago`;
  return `${Math.floor(diffDays / 30)}mo ago`;
}

async function handleInstagramApi(res) {
  const token = process.env.INSTAGRAM_ACCESS_TOKEN;
  if (!token) {
    return sendJson(res, 200, {
      success: true,
      source: 'curated',
      username: siteConfig.instagram.handle,
      profileUrl: siteConfig.links.instagram,
      posts: FALLBACK_INSTAGRAM_POSTS,
      updatedAt: new Date().toISOString(),
    });
  }

  try {
    const apiRes = await fetch(
      `https://graph.instagram.com/me/media?fields=id,caption,media_type,media_url,permalink,thumbnail_url,timestamp&limit=6&access_token=${encodeURIComponent(token)}`
    );
    if (!apiRes.ok) throw new Error(`HTTP ${apiRes.status}`);
    const json = await apiRes.json();
    const items = Array.isArray(json.data) ? json.data : [];
    if (items.length === 0) throw new Error('Empty Instagram feed');

    const posts = items.map((item) => ({
      id: item.id,
      caption: item.caption || '',
      mediaUrl:
        item.media_type === 'VIDEO'
          ? item.thumbnail_url || item.media_url || ''
          : item.media_url || '',
      permalink: item.permalink || siteConfig.links.instagram,
      timestamp: item.timestamp || new Date().toISOString(),
      mediaType: item.media_type || 'IMAGE',
      location: 'Model Town, Panipat',
      shortDate: formatRelativeTime(item.timestamp),
    }));

    return sendJson(res, 200, {
      success: true,
      source: 'live',
      username: siteConfig.instagram.handle,
      profileUrl: siteConfig.links.instagram,
      posts,
      updatedAt: new Date().toISOString(),
    });
  } catch {
    return sendJson(res, 200, {
      success: true,
      source: 'fallback',
      username: siteConfig.instagram.handle,
      profileUrl: siteConfig.links.instagram,
      posts: FALLBACK_INSTAGRAM_POSTS,
      updatedAt: new Date().toISOString(),
    });
  }
}

async function handleLocationApi(res) {
  const mapsApiKey =
    process.env.GOOGLE_MAPS_API_KEY?.trim() ||
    process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY?.trim() ||
    '';

  if (!mapsApiKey) {
    return sendJson(res, 200, {
      mapsApiKey: '',
      place: null,
      quotaExceeded: false,
    });
  }

  if (cachedPlace && Date.now() - cachedPlace.fetchedAt < CACHE_TTL_MS) {
    return sendJson(res, 200, {
      mapsApiKey,
      place: cachedPlace.data,
      quotaExceeded: false,
    });
  }

  try {
    const placesRes = await fetch(
      'https://places.googleapis.com/v1/places:searchText',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Goog-Api-Key': mapsApiKey,
          'X-Goog-FieldMask':
            'places.id,places.displayName,places.formattedAddress,places.location,places.googleMapsUri',
        },
        body: JSON.stringify({
          textQuery: `${siteConfig.name} ${siteConfig.address.full}`,
          regionCode: 'IN',
          languageCode: 'en',
          pageSize: 1,
        }),
      }
    );

    const placesJson = await placesRes.json().catch(() => null);
    if (
      placesRes.status === 429 ||
      placesJson?.error?.status === 'RESOURCE_EXHAUSTED'
    ) {
      return sendJson(res, 200, {
        mapsApiKey,
        place: null,
        quotaExceeded: true,
      });
    }

    const first = placesJson?.places?.[0];
    const lat = first?.location?.latitude;
    const lng = first?.location?.longitude;
    if (typeof lat === 'number' && typeof lng === 'number') {
      const resolved = {
        placeId: first.id ?? null,
        displayName: first.displayName?.text ?? siteConfig.name,
        formattedAddress: first.formattedAddress ?? siteConfig.address.full,
        lat,
        lng,
        googleMapsUri: first.googleMapsUri ?? siteConfig.links.maps,
      };
      cachedPlace = { data: resolved, fetchedAt: Date.now() };
      return sendJson(res, 200, {
        mapsApiKey,
        place: resolved,
        quotaExceeded: false,
      });
    }
  } catch {
    // Fall through cleanly
  }

  return sendJson(res, 200, {
    mapsApiKey,
    place: null,
    quotaExceeded: false,
  });
}

function serveFile(res, filePath, statusCode = 200) {
  const ext = path.extname(filePath).toLowerCase();
  const contentType = MIME_TYPES[ext] || 'application/octet-stream';
  const cacheControl =
    ext === '.html' ? 'no-cache' : 'public, max-age=3600';

  fs.readFile(filePath, (err, content) => {
    if (err) {
      res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Internal server error');
      return;
    }
    res.writeHead(statusCode, {
      'Content-Type': contentType,
      'Cache-Control': cacheControl,
      'X-Content-Type-Options': 'nosniff',
    });
    res.end(content);
  });
}

const server = http.createServer(async (req, res) => {
  const reqUrl = new URL(req.url || '/', `http://localhost:${PORT}`);
  const pathname = decodeURIComponent(reqUrl.pathname);

  if (pathname === '/api/instagram') {
    await handleInstagramApi(res);
    return;
  }

  if (pathname === '/api/location') {
    await handleLocationApi(res);
    return;
  }

  let relativePath = pathname;
  if (relativePath === '/' || relativePath === '') {
    relativePath = '/index.html';
  } else if (relativePath === '/menu' || relativePath === '/menu/') {
    relativePath = '/menu.html';
  }

  const normalized = path.normalize(relativePath).replace(/^(\.\.(\/|\\|$))+/, '');
  const safePath = path.join(ROOT_DIR, normalized);

  // Prevent directory traversal outside ROOT_DIR
  if (!safePath.startsWith(ROOT_DIR)) {
    res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Forbidden');
    return;
  }

  // Block hidden dotfiles and server/script internals from public serving
  const firstSegment = normalized.replace(/^[/\\]+/, '').split(/[/\\]/)[0];
  if (
    firstSegment.startsWith('.') ||
    firstSegment === 'scripts' ||
    firstSegment === 'tests' ||
    firstSegment === 'server.mjs' ||
    firstSegment === 'package.json'
  ) {
    serveFile(res, path.join(ROOT_DIR, '404.html'), 404);
    return;
  }

  if (fs.existsSync(safePath) && fs.statSync(safePath).isFile()) {
    serveFile(res, safePath, 200);
    return;
  }

  serveFile(res, path.join(ROOT_DIR, '404.html'), 404);
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`Dough & Co. static site listening on http://localhost:${PORT}`);
});
