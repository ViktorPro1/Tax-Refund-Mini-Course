const cacheName = 'pit-course-auto-cache';
const assetsToCache = [
    '/',
    '/index.html',
    '/styles.css',
    '/manifest.json',
    '/icons/icon-192x192.png',
    '/icons/icon-512x512.png',
    // інші файли
];

self.addEventListener('install', event => {
    event.waitUntil(
        caches.open(cacheName).then(cache => cache.addAll(assetsToCache))
    );
    self.skipWaiting();
});

self.addEventListener('activate', event => {
    event.waitUntil(self.clients.claim());
});

self.addEventListener('fetch', event => {
    const request = event.request;

    // Пропускаємо кешування для зовнішніх доменів, наприклад google-analytics
    if (!request.url.startsWith(self.location.origin)) {
        // Віддаємо запит напряму без кешування
        event.respondWith(fetch(request).catch(() => caches.match(request)));
        return;
    }

    event.respondWith(
        fetch(request).then(networkResponse => {
            // Клонуємо відповідь для кешу і для повернення клієнту
            const responseClone = networkResponse.clone();
            caches.open(cacheName).then(cache => {
                cache.put(request, responseClone);
            });
            return networkResponse;
        }).catch(() => caches.match(request))
    );
});

