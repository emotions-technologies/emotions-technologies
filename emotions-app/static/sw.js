// Emotions PWA service worker: offline app shell; API and videos are never cached here.
const CACHE = 'emotions-shell-v1';
const SHELL = ['/static/icons/icon-192.png', '/static/icons/icon-512.png', '/static/icons/apple-touch-icon.png', '/manifest.webmanifest'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  if (url.pathname.startsWith('/api/') || url.pathname.startsWith('/jobs/')) return; // always network
  if (e.request.mode === 'navigate') {
    // network first; when offline show the last app shell so the owner sees saved state
    e.respondWith(fetch(e.request).then(r => { if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put('/', copy)); } return r; })
      .catch(() => caches.match('/').then(r => r || new Response('<meta charset=utf-8><body style="background:#04030b;color:#fff;font:17px -apple-system;padding:40px">Нет соединения. Обработка видео продолжается на сервере — откройте приложение позже.', {headers: {'Content-Type': 'text/html'}}))));
    return;
  }
  if (url.pathname.startsWith('/static/') || url.pathname === '/manifest.webmanifest')
    e.respondWith(caches.match(e.request).then(r => r || fetch(e.request).then(resp => { const copy = resp.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); return resp; })));
});
