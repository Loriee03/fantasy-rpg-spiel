// Keeps the whole game on the device. The build fills in the version and the list of files.
const PREFIX = "fantasy-rpg-";
const CACHE = PREFIX + "ae36124688e5";
const FILES = ["index.html","manifest.webmanifest","icon-180.png","assets/index-CRQXclBW.js","assets/baseTexture.polynomial.pure-CLbYlBAJ.js","assets/basisTextureLoader-DMoIoxlt.js","assets/cubemapToSphericalPolynomial-VTcTMYJr.js","assets/dds.pure-D2bSLj12.js","assets/ddsTextureLoader-BSVFf7y_.js","assets/default.fragment-D04ibrZg.js","assets/default.fragment-DQ6OpzrS.js","assets/default.vertex-R55GPzog.js","assets/default.vertex-ijjHketQ.js","assets/envTextureLoader-CsX2P1jl.js","assets/exrTextureLoader-MrPpC4KZ.js","assets/hdrTextureLoader-xqkMJJhu.js","assets/helperFunctions-Bs5j56Vr.js","assets/helperFunctions-BuDo1n_W.js","assets/iesTextureLoader-B52ILqE_.js","assets/ktxTextureLoader-BfuzKKxM.js","assets/logDepthDeclaration-BK3v3nsY.js","assets/logDepthDeclaration-Cybozhdn.js","assets/mesh.vertexData.functions-CD4JOR2q.js","assets/postprocess.vertex-DnSdQ0K8.js","assets/postprocess.vertex-Dr_3X426.js","assets/rgbdDecode.fragment-D3lUnyEa.js","assets/rgbdDecode.fragment-Dm2bQr2Q.js","assets/tgaTextureLoader-54FIFRA5.js","assets/index-DJ77JT8Q.css"];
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
