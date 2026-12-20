const CACHE_NAME = "asistente-cambio-v1";

const ARCHIVOS_CACHE = [
  "./",
  "./index.html",
  "./style.css",
  "./script.js",
  "./manifest.json",
  "./icon-192.png",
  "./icon-512.png"
];

/* Instalar y guardar archivos esenciales en caché */
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(ARCHIVOS_CACHE);
    })
  );
  self.skipWaiting();
});

/* Limpiar cachés viejas al actualizar versión */
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      );
    })
  );
  self.clients.claim();
});

/* Responder desde caché primero y caer a red si hace falta */
self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") {
    return;
  }

  event.respondWith(
    caches.match(event.request).then((respuestaCache) => {
      if (respuestaCache) {
        return respuestaCache;
      }

      return fetch(event.request).then((respuestaRed) => {
        if (
          !respuestaRed ||
          respuestaRed.status !== 200 ||
          respuestaRed.type !== "basic"
        ) {
          return respuestaRed;
        }

        const copia = respuestaRed.clone();
        caches.open(CACHE_NAME).then((cache) => {
          cache.put(event.request, copia);
        });

        return respuestaRed;
      });
    })
  );
});