// Keeps the whole game on the device. The build fills in the version and the list of files.
const PREFIX = "fantasy-rpg-";
const CACHE = PREFIX + "66b1aeb2bb8c";
const FILES = ["index.html","manifest.webmanifest","icon-180.png","assets/index-B2iKRB51.js","assets/baseTexture.polynomial.pure-DAQvu3BC.js","assets/basisTextureLoader-BXjar8t1.js","assets/cubemapToSphericalPolynomial-CHTISLAj.js","assets/dds.pure-BcTcOQTb.js","assets/ddsTextureLoader-CgZewBjI.js","assets/default.fragment-CiGwyROq.js","assets/default.fragment-CkGEdMQ4.js","assets/default.vertex-Bxap9h2r.js","assets/default.vertex-DUleNXg3.js","assets/envTextureLoader-CzX3HeQr.js","assets/exrTextureLoader-Bnj1k_h1.js","assets/hdrTextureLoader-xqkMJJhu.js","assets/helperFunctions-Bh9tBPvZ.js","assets/helperFunctions-D3bCNjcy.js","assets/iesTextureLoader-_5B65T7n.js","assets/ktxTextureLoader-CxIRcIl9.js","assets/logDepthDeclaration-8o1w65Q8.js","assets/logDepthDeclaration-COeIe_b1.js","assets/mesh.vertexData.functions-CD4JOR2q.js","assets/postprocess.vertex-8K4fVQR1.js","assets/postprocess.vertex-D0Zbz9jV.js","assets/rgbdDecode.fragment-BcSRcVtg.js","assets/rgbdDecode.fragment-CJl_d2bZ.js","assets/tgaTextureLoader-JoCfVcvP.js","assets/index-DUQkLT80.css"];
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
