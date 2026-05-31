const http = require("http");

const PORT = parseInt(process.env.PORT || "7860", 10);

// ─── CATALOG ───────────────────────────────────
const CATALOG = [
  {
    id: "sc:film1",
    type: "movie",
    name: "Il Mio Film",
    year: 2024,
    poster: "https://via.placeholder.com/300x450?text=Il+Mio+Film",
    description: "Descrizione del film.",
    genres: ["Azione"],
  },
];

// ─── STREAMS ───────────────────────────────────
const STREAMS = {
  "sc:film1": {
    url: "https://streamingcommunityz.company/INSERISCI_QUI_IL_LINK_DIRETTO",
    title: "StreamingCommunity · HD",
  },
};

// ─── MANIFEST ──────────────────────────────────
const MANIFEST = {
  id: "community.stremio.sc-private",
  version: "1.0.0",
  name: "SC Private Addon",
  description: "Addon privato StreamingCommunity",
  resources: ["catalog", "meta", "stream"],
  types: ["movie"],
  catalogs: [{ type: "movie", id: "sc_catalog", name: "SC – I Miei Film" }],
  behaviorHints: { configurable: false },
};

// ─── CORS HEADERS ──────────────────────────────
function setCors(res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Headers", "*");
  res.setHeader("Content-Type", "application/json");
}

// ─── SERVER ────────────────────────────────────
const server = http.createServer((req, res) => {
  const url = req.url.split("?")[0];
  console.log(">>", req.method, url);

  if (req.method === "OPTIONS") {
    setCors(res);
    res.writeHead(204);
    res.end();
    return;
  }

  setCors(res);

  // Health check
  if (url === "/" || url === "") {
    res.setHeader("Content-Type", "text/html");
    res.writeHead(200);
    res.end("<h1>SC Private Addon OK</h1><a href='/manifest.json'>manifest.json</a>");
    return;
  }

  // Manifest
  if (url === "/manifest.json") {
    res.writeHead(200);
    res.end(JSON.stringify(MANIFEST));
    return;
  }

  // Catalog: /catalog/movie/sc_catalog.json
  if (url.startsWith("/catalog/")) {
    res.writeHead(200);
    res.end(JSON.stringify({ metas: CATALOG }));
    return;
  }

  // Meta: /meta/movie/sc:film1.json
  if (url.startsWith("/meta/")) {
    const parts = url.split("/");
    const rawId = parts[3] ? parts[3].replace(".json", "") : "";
    const meta = CATALOG.find((m) => m.id === decodeURIComponent(rawId)) || null;
    res.writeHead(200);
    res.end(JSON.stringify({ meta }));
    return;
  }

  // Stream: /stream/movie/sc:film1.json
  if (url.startsWith("/stream/")) {
    const parts = url.split("/");
    const rawId = parts[3] ? parts[3].replace(".json", "") : "";
    const id = decodeURIComponent(rawId);
    const entry = STREAMS[id];
    const streams = entry ? [{ url: entry.url, title: entry.title }] : [];
    res.writeHead(200);
    res.end(JSON.stringify({ streams }));
    return;
  }

  // 404
  res.writeHead(404);
  res.end(JSON.stringify({ error: "not found" }));
});

server.listen(PORT, "0.0.0.0", () => {
  console.log(`✅ SC Private Addon avviato su http://0.0.0.0:${PORT}`);
  console.log(`📋 Manifest: http://0.0.0.0:${PORT}/manifest.json`);
});

server.on("error", (err) => {
  console.error("❌ Errore:", err);
  process.exit(1);
});
