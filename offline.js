// Keeps the whole game on the device. The build fills in the version and the list of files.
const PREFIX = "fantasy-rpg-";
const CACHE = PREFIX + "84571faf9bcb";
const FILES = ["index.html","manifest.webmanifest","icon-180.png","assets/index-DlYvLiut.js","assets/baseTexture.polynomial.pure-CsJjp1Hl.js","assets/basisTextureLoader-DyogiAZg.js","assets/cubemapToSphericalPolynomial-DaWVwo3m.js","assets/dds.pure-B-k5V4_j.js","assets/ddsTextureLoader-bqMayXKC.js","assets/default.fragment-4VViucG8.js","assets/default.fragment-7sdHwIet.js","assets/default.vertex-7MfhXxxx.js","assets/default.vertex-D8CklkcL.js","assets/envTextureLoader-gG_F4xHM.js","assets/exrTextureLoader-Db_jlLjm.js","assets/hdrTextureLoader-xqkMJJhu.js","assets/helperFunctions-CMsNKS7o.js","assets/helperFunctions-r1iXtLYY.js","assets/iesTextureLoader-DLyNEFUs.js","assets/ktxTextureLoader-zlE2eL5T.js","assets/logDepthDeclaration-C1_Cz8VL.js","assets/logDepthDeclaration-Cu926cL1.js","assets/mesh.vertexData.functions-CD4JOR2q.js","assets/postprocess.vertex-C5-rTmEx.js","assets/postprocess.vertex-wxBAvh0z.js","assets/rgbdDecode.fragment-BexxnR5Y.js","assets/rgbdDecode.fragment-KtXtsj0U.js","assets/tgaTextureLoader-hv36-7G8.js","assets/index-CUfLqBCm.css"];
/** With a very bad connection, the stored game opens after this time. */
const PATIENCE_MS = 4000;

self.addEventListener("install", (event) => {
  // "reload" goes past the browser's own memory, which could still hold an old page.
  const requests = FILES.map((file) => new Request(file, { cache: "reload" }));
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(requests)));
});

// A new version waits until the old game is closed, so that no running game loses its files.
self.addEventListener("activate", (event) => {
  const removeOld = async () => {
    const names = await caches.keys();
    await Promise.all(names.filter((name) => name.startsWith(PREFIX) && name !== CACHE).map((name) => caches.delete(name)));
    await self.clients.claim();
  };
  event.waitUntil(removeOld());
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== "GET" || !url.href.startsWith(self.registration.scope)) return;
  event.respondWith(request.mode === "navigate" ? openPage(request) : loadFile(request));
});

/** The page comes from the internet whenever possible, so that updates arrive at once. */
async function openPage(request) {
  const cache = await caches.open(CACHE);
  try {
    const response = await fetch(request, { signal: AbortSignal.timeout(PATIENCE_MS) });
    if (response.ok) return response;
  } catch {
    // Offline or too slow.
  }
  return (await cache.match("index.html", { ignoreVary: true })) ?? Response.error();
}

/** File names change with their contents, so a stored file is never out of date. */
async function loadFile(request) {
  const cache = await caches.open(CACHE);
  return (await cache.match(request, { ignoreVary: true })) ?? fetch(request);
}
