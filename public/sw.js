// Permet de jouer sans réseau. La page vient du réseau en priorité, pour toujours avoir la dernière
// version ; les fichiers dont le nom contient une empreinte ne changent jamais et viennent du cache.
const CACHE = 'touch-1';

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()));

async function keep(request, response) {
  if (response.ok) await (await caches.open(CACHE)).put(request, response.clone());
  return response;
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin) return;

  const hashed = url.pathname.startsWith('/_expo/') || url.pathname.startsWith('/assets/');
  event.respondWith(
    hashed
      ? caches.match(request).then((hit) => hit ?? fetch(request).then((response) => keep(request, response)))
      : fetch(request)
          .then((response) => keep(request, response))
          .catch(async () => (await caches.match(request)) ?? Response.error()),
  );
});
