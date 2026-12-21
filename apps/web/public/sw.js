/*
 * Service worker do Personal Life Planner.
 *
 * O que é: um pequeno programa que o navegador mantém ligado para o app abrir mesmo sem rede.
 * A ideia veio do app do grupo (V3, public/sw.js). A regra aqui é diferente da de lá:
 *
 * - Páginas: primeiro tenta a rede. Se não houver rede, usa a última cópia guardada.
 *   (Na V3 era "primeiro a cópia guardada", o que mostrava versão antiga depois de atualizar.)
 * - Arquivos do build (/_next/static/): têm nome único por versão, então a cópia guardada vale sempre.
 *
 * Só é registrado em produção (ver ServiceWorkerRegister.tsx). Em desenvolvimento não roda.
 */
const CACHE = "planner-v1";

self.addEventListener("install", () => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key))),
      )
      .then(() => self.clients.claim()),
  );
});

async function networkFirst(request) {
  const cache = await caches.open(CACHE);
  try {
    const response = await fetch(request);
    if (response.ok) cache.put(request, response.clone());
    return response;
  } catch (error) {
    const cached = await cache.match(request);
    if (cached) return cached;
    throw error;
  }
}

async function cacheFirst(request) {
  const cache = await caches.open(CACHE);
  const cached = await cache.match(request);
  if (cached) return cached;
  const response = await fetch(request);
  if (response.ok) cache.put(request, response.clone());
  return response;
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (url.pathname.startsWith("/_next/static/")) {
    event.respondWith(cacheFirst(request));
    return;
  }
  event.respondWith(networkFirst(request));
});
