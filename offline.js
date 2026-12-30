// Keeps the whole game on the device. The build fills in the version and the list of files.
const PREFIX = "fantasy-rpg-";
const CACHE = PREFIX + "4f4b4cf7d4cc";
const FILES = ["index.html","manifest.webmanifest","icon-180.png","assets/index-BBIfnGNd.js","assets/baseTexture.polynomial.pure-Bca99S8V.js","assets/basisTextureLoader-y2KbanrG.js","assets/cubemapToSphericalPolynomial-TTTFJZ6v.js","assets/dds.pure-BounRa4w.js","assets/ddsTextureLoader-Bg-WwB3X.js","assets/default.fragment-CaUlvpBh.js","assets/default.fragment-gSeaHFV5.js","assets/default.vertex-BnRiclWq.js","assets/default.vertex-CjgcEZwZ.js","assets/envTextureLoader-BXpgRhrK.js","assets/exrTextureLoader-BvY4UQp-.js","assets/hdrTextureLoader-xqkMJJhu.js","assets/helperFunctions-Bnwth7Pg.js","assets/helperFunctions-D7u4KHcH.js","assets/iesTextureLoader-D8TAST4W.js","assets/ktxTextureLoader-DNvoGyZu.js","assets/logDepthDeclaration-C8mLNeCv.js","assets/logDepthDeclaration-DIKBwbD6.js","assets/mesh.vertexData.functions-CD4JOR2q.js","assets/postprocess.vertex-BjZJFODx.js","assets/postprocess.vertex-uPSMeGHz.js","assets/rgbdDecode.fragment-CvTtWti7.js","assets/rgbdDecode.fragment-DKA2oy5K.js","assets/tgaTextureLoader-yCMfLACj.js","assets/index-DUQkLT80.css"];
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
