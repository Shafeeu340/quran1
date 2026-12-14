const CACHE = 'little-ayah-quran1-v3';
const SHELL = ['./', './manifest.webmanifest', './icon-192.png', './icon-512.png', './icon-maskable-512.png'];
self.addEventListener('message', (event) => {
  if (event.data === 'SKIP_WAITING') self.skipWaiting();
});
self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (event) => {
  event.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const requestUrl = new URL(event.request.url);
  const sameOrigin = requestUrl.origin === self.location.origin;
  const quranSource = ['api.quran.com', 'audio.qurancdn.com'].includes(requestUrl.hostname);
  if (!sameOrigin && !quranSource) return;
  if (event.request.headers.has('range')) return;
  event.respondWith((async () => {
    const cached = await caches.match(event.request);
    if (cached) return cached;
    try {
      const response = await fetch(event.request);
      const shouldCache = response.ok && (
        sameOrigin ? event.request.destination !== 'audio' :
          requestUrl.hostname === 'api.quran.com' || requestUrl.pathname.startsWith('/wbw/')
      );
      if (shouldCache) {
        const cache = await caches.open(CACHE);
        await cache.put(event.request, response.clone());
        if (requestUrl.pathname.startsWith('/wbw/')) {
          const audioKeys = (await cache.keys()).filter((key) => new URL(key.url).pathname.startsWith('/wbw/'));
          for (const key of audioKeys.slice(0, Math.max(0, audioKeys.length - 48))) await cache.delete(key);
        }
      }
      return response;
    } catch {
      if (sameOrigin) return (await caches.match('./')) || Response.error();
      return Response.error();
    }
  })());
});


// Fast offline download with retries
self.addEventListener('message', async (event) => {
  if (event.data && event.data.type === 'DOWNLOAD_ALL') {
    const port = event.ports[0];
    const report = (progress, status, extra = {}) => {
      if (port) port.postMessage({ progress, status, ...extra });
    };
    try {
      const cache = await caches.open(CACHE);
      report(2, 'Preparing...');

      // Chapters
      const chaptersUrl = 'https://api.quran.com/api/v4/chapters?language=en';
      await cache.add(new Request(chaptersUrl, { cache: 'reload' })).catch(() => {});
      report(8, 'Chapters loaded');

      // Parallel batches of surahs for speed
      const surahs = Array.from({length: 114}, (_, i) => i + 1);
      const batchSize = 6;
      let done = 0;
      for (let i = 0; i < surahs.length; i += batchSize) {
        const batch = surahs.slice(i, i + batchSize);
        await Promise.all(batch.map(async (num) => {
          const url = `https://api.quran.com/api/v4/verses/by_chapter/${num}?language=en&words=true&word_fields=text_uthmani,audio_url`;
          try {
            const res = await fetch(url);
            if (res.ok) await cache.put(url, res.clone());
          } catch (e) {
            // retry once
            try {
              const res2 = await fetch(url);
              if (res2.ok) await cache.put(url, res2.clone());
            } catch {}
          }
        }));
        done += batch.length;
        report(8 + Math.round((done / 114) * 90), `Surahs ${done}/114`);
      }
      report(100, 'All text ready for offline', { success: true });
    } catch (err) {
      report(0, 'Error', { error: String(err) });
    }
  }
});
