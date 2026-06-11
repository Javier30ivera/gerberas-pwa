const CACHE_NAME ='gerberas-cache-v1';

const FILES_TO_CACHE = [
    './',
    './index',
    './css/styles.css',
    './js/flor.js',
    './js/jardin.js',
    './js/app.js',
    './data/notes.json',
    './manifest.json'
];

self.addEventListener('install', event=>{
    event.waitUntil(
        caches.open(CACHE_NAME).then(cache =>{
            return cache.addAll(FILES_TO_CACHE);
        })
    );
});

self.addEventListener('activate', event=>{
    event.waitUntil(
        caches.keys().then(keys =>{
            return Promise.all(
                keys.filter(key => key !== CACHE_NAME)
                .map(key => caches.delete(key))
            )
        })
    )
});

self.addEventListener('fetch', event =>{
    event.respondWidth(
        caches.match(event.request).thenn(cachedResponse =>{
            return cachedResponse || fetch(event.request);
        })
    );
});