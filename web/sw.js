// Service Worker - Registro de Asistencia CR
// Estrategia: network-first para el HTML (para recibir actualizaciones),
// cache-first para íconos/estáticos. Firebase maneja sus propias peticiones.
const CACHE = "asistencia-cr-__RELEASE_CACHE__";
const CORE = [
  "./",
  "./index.html",
  "./assets/alameda57.css",
  "./assets/calendario58.css",
  "./assets/calendario58.js",
  "./assets/environment.js",
  "./assets/release-info.js",
  "./assets/release-display.js",
  "./assets/xlsx57.js",
  "./participante.html",
  "./manifest.json",
  "./assets/logo-alameda.svg",
  "./assets/logo-celebremos.svg",
  "./assets/lumina-digital-lab.png",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/apple-touch-icon.png"
];

self.addEventListener("install", (e) => {
  e.waitUntil(
    caches.open(CACHE).then((c) => c.addAll(CORE)).catch(() => {})
  );
  self.skipWaiting();
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k.startsWith("asistencia-cr-") && k !== CACHE).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  const url = new URL(req.url);

  // Nunca interceptar peticiones de datos, autenticación o terceros.
  if (req.method !== "GET" || url.origin !== self.location.origin) return;

  // No interceptar peticiones a Firebase / Google (datos y auth en tiempo real)
  if (
    url.hostname.includes("firebaseio.com") ||
    url.hostname.includes("googleapis.com") ||
    url.hostname.includes("gstatic.com") ||
    url.hostname.includes("google.com")
  ) {
    return; // deja pasar a la red directamente
  }

  // HTML: network-first (con respaldo a caché si no hay red)
  if (req.mode === "navigate" || (req.headers.get("accept") || "").includes("text/html")) {
    e.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {});
          return res;
        })
        .catch(() => caches.match(req).then((r) => r || caches.match("./index.html")))
    );
    return;
  }

  // Resto: cache-first
  e.respondWith(
    caches.match(req).then((cached) => cached || fetch(req).then((res) => {
      const copy = res.clone();
      caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {});
      return res;
    }).catch(() => cached))
  );
});
