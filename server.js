// Relay ConciertosFlix — servidor Node sin dependencias (para Koyeb u otro
// hosting de red propia: la instancia Invidious devuelve 403 a las IPs de
// Cloudflare Workers y de AWS/Vercel, y los proxies públicos gratuitos
// están limitados o caídos; comprobado el 29/11/2026).
//
// Recibe  GET /api/v1/videos/<ytId>?local=true   (misma ruta que la API
// de Invidious) y devuelve TAL CUAL el JSON de yt.chocolatemoo53.com.
// Sin claves ni datos personales: solo reenvía el ID público del vídeo.

const http = require("http");

const INSTANCE = "https://yt.chocolatemoo53.com";

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, "http://localhost");

  if (url.pathname === "/" || url.pathname === "") {
    res.writeHead(200, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Relay ConciertosFlix activo. Uso: /api/v1/videos/<id>?local=true");
    return;
  }

  const m = url.pathname.match(/^\/api\/v1\/videos\/([\w-]{6,})$/);
  if (!m) {
    res.writeHead(404, { "Content-Type": "text/plain" });
    res.end("Not found");
    return;
  }

  const ytId = m[1];
  try {
    const r = await fetch(
      `${INSTANCE}/api/v1/videos/${ytId}?local=true&fields=formatStreams,dashUrl`,
      { headers: { "User-Agent": "ConciertosFlix-Relay/1.0" } }
    );
    const body = await r.text();
    res.writeHead(r.status, {
      "Content-Type": "application/json; charset=utf-8",
      "Access-Control-Allow-Origin": "*",
      "Cache-Control": "public, max-age=300",
    });
    res.end(body);
  } catch (e) {
    res.writeHead(502, { "Content-Type": "application/json; charset=utf-8" });
    res.end(JSON.stringify({ error: String(e) }));
  }
});

server.listen(process.env.PORT || 8000, () => {
  console.log("Relay ConciertosFlix escuchando");
});
