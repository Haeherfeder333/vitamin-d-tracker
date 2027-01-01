const VERSION = "v1.1.0";
const CACHE_NAME = `vitamin-d-tracker-${VERSION}`;

const APP_STATIC_RESOURCES = [
    "./",
    "./index.html",
    "./style.css",
    "./app.js",
    "./vitamin-d-tracker-manifest.json"
    //"./icons/circle.ico"
]

self.addEventListener("install", (e) => {
    e.waitUntil( // waitUntil instructs the browser to wait for the service worker to finish before terminating it.
        (async () => {
            const cache = await caches.open(CACHE_NAME);
            cache.addAll(APP_STATIC_RESOURCES);
        })(),
    );
});

self.addEventListener("activate", (e) => {
    e.waitUntil(
        (async () => {
            const cacheNames = await caches.keys();
            await Promise.all(
                cacheNames.map((name) => {
                    if (name !== CACHE_NAME) {
                        return caches.delete(name);
                    }
                    return undefined;
                }),
            );
            await clients.claim();
        })(),
    );
})

self.addEventListener("fetch", (event) => {
    // when seeking an HTML page
    if (event.request.mode === "navigate") {
        // Return to the index.html page
        event.respondWith(caches.match("./index.html"));
        return;
    }

    // For every other request type
    event.respondWith(
        (async () => {
            const cache = await caches.open(CACHE_NAME);
            const cachedResponse = await cache.match(event.request.url);
            if (cachedResponse) {
                // Return the cached response if it's available.
                return cachedResponse;
            }
            // Respond with an HTTP 404 response status.
            return new Response(null, { status: 404 });
        })(),
    );
});